<?php

namespace App\Http\Controllers;

use App\Exceptions\FotoNoValida;
use App\Http\Requests\AnalizarTalloRequest;
use App\Models\Escaneo;
use App\Models\Tratamiento;
use App\Models\User;
use App\Services\AnalizadorTallo;
use App\Services\HistorialEscaneos;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use RuntimeException;
use Symfony\Component\HttpFoundation\StreamedResponse;

class EscaneoController extends Controller
{
    /**
     * Pantalla para tomar o importar la foto del tallo.
     * Con ?tratamiento={id} se agrega el escaneo a ese tratamiento.
     */
    public function create(Request $request): Response
    {
        /** @var User $usuario */
        $usuario = $request->user();
        $puedeGuardar = $usuario->can('create', Tratamiento::class);

        $tratamientos = $puedeGuardar
            ? Tratamiento::visiblesPara($usuario)
                ->where('estado', Tratamiento::ABIERTO)
                ->addSelect([
                    'ultimo_numero_cana' => Escaneo::query()
                        ->select('numero_cana')
                        ->whereColumn('escaneos.tratamiento_id', 'tratamientos.id')
                        ->whereNotNull('numero_cana')
                        ->where('numero_cana', '<>', '')
                        ->latest('id')
                        ->limit(1),
                ])
                ->withCount('escaneos')
                ->latest()
                ->get()
                ->map(fn (Tratamiento $t) => [
                    'id' => $t->id,
                    'nombre' => $t->nombre,
                    'variedad' => $t->variedad,
                    'lote' => $t->lote,
                    'escaneos' => $t->escaneos_count,
                    'ultimo_numero_cana' => $t->getAttribute('ultimo_numero_cana'),
                ])
            : collect();

        $inicial = $request->integer('tratamiento');

        return Inertia::render('escanear', [
            'maxKb' => config('escala.max_kb'),
            'niveles' => config('escala.niveles'),
            'puedeGuardar' => $puedeGuardar,
            'tratamientos' => $tratamientos,
            'tratamientoInicial' => $tratamientos->contains('id', $inicial) ? $inicial : null,
            // Condiciones de incubación (config/escala.php): la temperatura sale de una
            // lista fija y las fechas se eligen en el calendario, con la de término
            // propuesta a 'dias_por_defecto' días del inicio.
            'condiciones' => [
                'temperaturas' => config('escala.temperaturas'),
                'temperatura' => config('escala.temperatura_por_defecto'),
                'fecha_inicio' => today()->toDateString(),
                'fecha_fin' => today()->addDays(Config::integer('escala.dias_por_defecto'))->toDateString(),
            ],
        ]);
    }

    /**
     * Analiza la foto y la guarda como escaneo de un tratamiento: el primero de uno nuevo
     * o uno más de un tratamiento abierto. El análisis del productor no se guarda.
     */
    public function analizar(AnalizarTalloRequest $request, AnalizadorTallo $analizador, HistorialEscaneos $historial): JsonResponse
    {
        /** @var User $usuario */
        $usuario = $request->user();
        $foto = $request->file('imagen');
        $tratamiento = null;

        if ($request->guardaEscaneo() && $request->filled('tratamiento_id')) {
            $tratamiento = Tratamiento::findOrFail($request->integer('tratamiento_id'));
            Gate::authorize('view', $tratamiento);

            if (! $tratamiento->estaAbierto()) {
                throw ValidationException::withMessages([
                    'tratamiento_id' => 'El tratamiento está cerrado; ya no admite escaneos.',
                ]);
            }
        }

        // getRealPath() devuelve false si el archivo temporal ya no está en disco; ahí
        // no hay máscara que aplicar, así que se mide como si no se hubiera enviado.
        $rutaMascara = $request->file('mascara')?->getRealPath() ?: null;

        try {
            if ($request->boolean('revisar')) {
                return response()->json($analizador->mapaDeRevision($foto->getRealPath()));
            }

            $resultado = $analizador->analizar($foto->getRealPath(), $rutaMascara);
        } catch (FotoNoValida $e) {
            // Sirve para calibrar los umbrales de analizar_tallo.py con fotos reales
            Log::info('Foto rechazada por el análisis', [
                'motivo' => $e->getMessage(),
                'archivo' => $foto->getClientOriginalName(),
                'kb' => round($foto->getSize() / 1024),
            ]);

            throw ValidationException::withMessages(['imagen' => $e->getMessage()]);
        } catch (RuntimeException) {
            abort(503, 'No se pudo analizar la imagen. Intenta de nuevo.');
        }

        if (! $request->guardaEscaneo()) {
            return response()->json([...$resultado, 'tratamiento' => null]);
        }

        // El tratamiento nuevo solo se crea si el análisis salió bien
        [$escaneo, $tratamiento] = DB::transaction(function () use ($request, $usuario, $foto, $resultado, $historial, $tratamiento) {
            $tratamiento ??= Tratamiento::create([
                ...$request->safe()->only(['nombre', 'temperatura', 'fecha_fin', 'productor_id']),
                'usuario_id' => $usuario->id,
                // Si no se eligió fecha de inicio en el calendario, el tratamiento empieza hoy
                'fecha_inicio' => $request->validated('fecha_inicio') ?? today(),
                'estado' => Tratamiento::ABIERTO,
            ]);

            $numeroCana = (string) $request->validated('numero_cana');

            return [$historial->guardar($foto, $resultado, $usuario, $tratamiento, $numeroCana), $tratamiento];
        });

        return response()->json([
            ...$resultado,
            'escaneo_id' => $escaneo->id,
            'tratamiento' => [
                'id' => $tratamiento->id,
                'nombre' => $tratamiento->nombre,
                'escaneos' => $tratamiento->escaneos()->count(),
            ],
        ]);
    }

    /**
     * Borra un escaneo que no sirve (foto mal tomada, tallo repetido) con sus imágenes.
     * El tratamiento y los demás escaneos se quedan como están.
     */
    public function destroy(Escaneo $escaneo, HistorialEscaneos $historial): RedirectResponse
    {
        Gate::authorize('delete', $escaneo);

        $tratamiento = $escaneo->tratamiento;

        $historial->eliminarEscaneo($escaneo);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Escaneo eliminado.']);

        return $tratamiento === null
            ? to_route('laboratorio.tratamientos.index')
            : to_route('laboratorio.tratamientos.show', $tratamiento);
    }

    /**
     * Sirve una imagen del escaneo desde el disco privado.
     */
    public function imagen(Escaneo $escaneo, string $tipo): StreamedResponse
    {
        Gate::authorize('view', $escaneo);

        $ruta = $tipo === 'original' ? $escaneo->imagen_original : $escaneo->imagen_resaltada;
        $disco = Storage::disk(HistorialEscaneos::DISCO);

        abort_unless($disco->exists($ruta), 404);

        return $disco->response($ruta, headers: ['Cache-Control' => 'private, max-age=86400']);
    }
}
