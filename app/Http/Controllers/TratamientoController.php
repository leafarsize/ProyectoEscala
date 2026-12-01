<?php

namespace App\Http\Controllers;

use App\Enums\Rol;
use App\Http\Requests\ActualizarTratamientoRequest;
use App\Models\Escaneo;
use App\Models\Tratamiento;
use App\Models\User;
use App\Services\AnalizadorTallo;
use App\Services\HistorialEscaneos;
use App\Services\ResumenDano;
use App\Support\RangoFechas;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use RuntimeException;
use Symfony\Component\HttpFoundation\StreamedResponse;

class TratamientoController extends Controller
{
    /**
     * Tratamientos por página en el historial.
     */
    private const POR_PAGINA = 12;

    /**
     * Historial: los tratamientos que el usuario puede ver, el más reciente primero.
     * Permite filtrar por nombre de tratamiento, nombre de laboratorista y rango
     * de fechas de inicio.
     */
    public function index(Request $request): Response
    {
        /** @var User $usuario */
        $usuario = $request->user();

        $buscar = $request->string('buscar')->trim()->value();
        // Solo el Jefe de laboratorio ve el trabajo de otras personas, así que es el
        // único que necesita filtrar por laboratorista. Al laboratorista se le ignora.
        $esJefe = $usuario->tieneRol(Rol::JefeLaboratorio);
        $laboratorista = $esJefe ? $request->string('laboratorista')->trim()->value() : '';
        // Rango por fecha de inicio del tratamiento, igual que en la comparación
        $rango = RangoFechas::deRequest($request);

        $query = Tratamiento::visiblesPara($usuario)
            ->with(['usuario:id,name', 'ultimoEscaneo.usuario:id,name'])
            ->withCount('escaneos');

        if ($buscar !== '') {
            $query->where('nombre', 'like', "%{$buscar}%");
        }

        if ($laboratorista !== '') {
            $query->whereHas('usuario', fn ($q) => $q->where('name', 'like', "%{$laboratorista}%"));
        }

        RangoFechas::aplicar($query, $rango);

        $ordenada = $query->latest()->latest('id');

        // Con "paginar=0" se ven todos de corrido: una sola página con todo lo que
        // haya, en vez de tener que ir avanzando de 10 en 10.
        $paginar = $request->boolean('paginar', true);
        $porPagina = $paginar
            ? self::POR_PAGINA
            : max($ordenada->clone()->count(), 1);

        $pagina = $ordenada->paginate($porPagina)->withQueryString();

        // Los resúmenes de la página en una sola consulta, no uno por tarjeta
        $resumenes = ResumenDano::porTratamiento(
            collect($pagina->items())->pluck('id')->all()
        );

        $tratamientos = $pagina->through(function (Tratamiento $t) use ($resumenes): array {
            $resumen = $resumenes[$t->id] ?? ResumenDano::vacio();

            return [
                ...$this->datos($t),
                'escaneos' => $t->escaneos_count,
                'promedio' => $resumen->promedio,
                'desviacion' => $resumen->desviacion,
                'ultimo' => $t->ultimoEscaneo?->paraVista(),
            ];
        });

        // Lista de laboratoristas para sugerir en el filtro, solo para el Jefe
        $laboratoristas = $esJefe
            ? User::whereIn('rol', [Rol::Laboratorista, Rol::JefeLaboratorio])
                ->where('activo', true)
                ->orderBy('name')
                ->pluck('name')
            : collect();

        return Inertia::render('laboratorio/tratamientos/index', [
            'tratamientos' => $tratamientos,
            'ultimoNivel' => $this->ultimoNivel(),
            'filtros' => [
                'buscar' => $buscar,
                'laboratorista' => $laboratorista,
                ...$rango,
            ],
            'laboratoristas' => $laboratoristas,
            'puedeFiltrarPorLaboratorista' => $esJefe,
            'paginar' => $paginar,
            'porPagina' => self::POR_PAGINA,
        ]);
    }

    /**
     * Exporta los reportes de tratamientos a Excel (formato CSV con UTF-8 BOM compatible con MS Excel).
     */
    public function exportar(Request $request): StreamedResponse
    {
        /** @var User $usuario */
        $usuario = $request->user();

        $buscar = $request->string('buscar')->trim()->value();
        // Igual que en el historial: el laboratorista no filtra por laboratorista
        $laboratorista = $usuario->tieneRol(Rol::JefeLaboratorio)
            ? $request->string('laboratorista')->trim()->value()
            : '';

        $rango = RangoFechas::deRequest($request);

        $query = Tratamiento::visiblesPara($usuario)
            ->with(['usuario:id,name', 'productor:id,name'])
            ->withCount('escaneos');

        if ($buscar !== '') {
            $query->where('nombre', 'like', "%{$buscar}%");
        }

        if ($laboratorista !== '') {
            $query->whereHas('usuario', fn ($q) => $q->where('name', 'like', "%{$laboratorista}%"));
        }

        RangoFechas::aplicar($query, $rango);

        $tratamientos = $query->latest()->get();
        $resumenes = ResumenDano::porTratamiento($tratamientos->modelKeys());
        $analizador = new AnalizadorTallo;

        $nombreArchivo = 'reporte_tratamientos_'.now()->format('Y-m-d_His').'.csv';

        return response()->streamDownload(function () use ($tratamientos, $resumenes, $analizador) {
            $salida = fopen('php://output', 'w');

            if ($salida === false) {
                throw new RuntimeException('No se pudo abrir la salida para escribir el CSV.');
            }

            // BOM UTF-8 para que Microsoft Excel abra acentos y caracteres especiales automáticamente
            fprintf($salida, chr(0xEF).chr(0xBB).chr(0xBF));

            fputcsv($salida, [
                'ID',
                'Tratamiento',
                'Temperatura',
                'Fecha Inicio',
                'Fecha Término',
                'Duración (días)',
                'Estado',
                'Responsable (Laboratorista)',
                'Productor',
                'Total Tallos',
                'Daño Promedio (%)',
                'Desviación Estándar',
                'Nivel Severidad',
            ], escape: '\\');

            foreach ($tratamientos as $t) {
                $resumen = $resumenes[$t->id] ?? ResumenDano::vacio();

                fputcsv($salida, [
                    $t->id,
                    $t->nombre,
                    $t->temperatura ?? 'N/A',
                    $t->fecha_inicio->format('d/m/Y'),
                    $t->fecha_fin?->format('d/m/Y') ?? 'N/A',
                    $t->duracionDias() ?? 'N/A',
                    ucfirst($t->estado),
                    $t->usuario->name,
                    $t->productor->name ?? 'N/A',
                    $resumen->tallos,
                    $resumen->promedio !== null ? number_format($resumen->promedio, 2, '.', '').'%' : 'N/A',
                    // Con un solo tallo no hay desviación definida
                    $resumen->desviacion !== null ? number_format($resumen->desviacion, 2, '.', '') : 'N/A',
                    // El nivel describe el promedio del tratamiento, no su último tallo
                    $resumen->promedio !== null
                        ? sprintf('Nivel %d (%s)', ...array_values($analizador->clasificar($resumen->promedio)))
                        : 'N/A',
                ], escape: '\\');
            }

            fclose($salida);
        }, $nombreArchivo, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    /**
     * Exporta el desglose detallado de todos los tallos de un tratamiento específico a Excel (CSV).
     */
    public function exportarDetalle(Tratamiento $tratamiento): StreamedResponse
    {
        Gate::authorize('view', $tratamiento);

        $tratamiento->load(['usuario:id,name', 'productor:id,name', 'escaneos.usuario:id,name']);
        $escaneos = $tratamiento->escaneos()->oldest()->get();

        $nombreArchivo = 'reporte_'.Str::slug($tratamiento->nombre).'_'.now()->format('Y-m-d').'.csv';

        return response()->streamDownload(function () use ($tratamiento, $escaneos) {
            $salida = fopen('php://output', 'w');

            if ($salida === false) {
                throw new RuntimeException('No se pudo abrir la salida para escribir el CSV.');
            }

            // BOM UTF-8
            fprintf($salida, chr(0xEF).chr(0xBB).chr(0xBF));

            // Ficha del tratamiento
            fputcsv($salida, ['REPORTE DE TRATAMIENTO - PROYECTO ESCALA'], escape: '\\');
            fputcsv($salida, ['Tratamiento', $tratamiento->nombre], escape: '\\');
            fputcsv($salida, ['Temperatura', $tratamiento->temperatura ?? 'N/A'], escape: '\\');
            fputcsv($salida, ['Responsable', $tratamiento->usuario->name], escape: '\\');
            fputcsv($salida, ['Productor', $tratamiento->productor->name ?? 'N/A'], escape: '\\');
            fputcsv($salida, ['Fecha Inicio', $tratamiento->fecha_inicio->format('d/m/Y')], escape: '\\');
            fputcsv($salida, ['Fecha Término', $tratamiento->fecha_fin?->format('d/m/Y') ?? 'N/A'], escape: '\\');
            fputcsv($salida, ['Duración (días)', $tratamiento->duracionDias() ?? 'N/A'], escape: '\\');
            fputcsv($salida, ['Estado', ucfirst($tratamiento->estado)], escape: '\\');
            fputcsv($salida, [], escape: '\\');

            // Tabla de escaneos/tallos
            fputcsv($salida, [
                'No.',
                'Tallo / No. Caña',
                'Fecha',
                'Hora',
                'Porcentaje de Daño (%)',
                'Nivel de Severidad',
                'Área Tallo (px)',
                'Área Lesión (px)',
                'Laboratorista',
            ], escape: '\\');

            foreach ($escaneos as $idx => $e) {
                fputcsv($salida, [
                    $idx + 1,
                    $e->numero_cana ?? 'Tallo #'.($idx + 1),
                    $e->created_at?->format('d/m/Y') ?? 'N/A',
                    $e->created_at?->format('H:i') ?? 'N/A',
                    number_format($e->porcentaje, 2, '.', '').'%',
                    $e->nivel,
                    $e->area_tallo_px,
                    $e->area_lesion_px,
                    $e->usuario->name,
                ], escape: '\\');
            }

            fclose($salida);
        }, $nombreArchivo, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    /**
     * Detalle: todos los escaneos del tratamiento en orden (el primero es el inicio).
     */
    public function show(Request $request, Tratamiento $tratamiento): Response
    {
        Gate::authorize('view', $tratamiento);

        /** @var User $usuario */
        $usuario = $request->user();

        $tratamiento->load(['usuario:id,name', 'productor:id,name']);

        $deTratamiento = $tratamiento->escaneos()
            ->with('usuario:id,name')
            ->oldest()
            ->oldest('id')
            ->get();

        // El promedio sale de los escaneos ya cargados: no hace falta otra consulta
        $resumen = ResumenDano::de($deTratamiento->pluck('porcentaje')->all());

        $escaneos = $deTratamiento
            ->map(function (Escaneo $e) use ($tratamiento, $usuario) {
                // El tratamiento ya está cargado: se lo pasamos para que la política no
                // vuelva a consultarlo una vez por escaneo
                $e->setRelation('tratamiento', $tratamiento);

                return [
                    ...$e->paraVista(),
                    'puede_eliminar' => $usuario->can('delete', $e),
                ];
            });

        $puedeEditar = $usuario->can('update', $tratamiento);

        return Inertia::render('laboratorio/tratamientos/show', [
            'tratamiento' => [
                ...$this->datos($tratamiento),
                'productor' => $tratamiento->productor?->name,
                'notas' => $tratamiento->notas,
                'promedio' => $resumen->promedio,
                'desviacion' => $resumen->desviacion,
                'puede_agregar' => $usuario->can('agregarEscaneo', $tratamiento),
                'puede_editar' => $puedeEditar,
                'puede_eliminar' => $usuario->can('delete', $tratamiento),
            ],
            'escaneos' => $escaneos,
            'ultimoNivel' => $this->ultimoNivel(),
            // Opciones del formulario de edición, solo para quien puede editar
            'temperaturas' => $puedeEditar ? Config::array('escala.temperaturas') : [],
        ]);
    }

    /**
     * Corrige la ficha del tratamiento: nombre, condiciones, fechas, productor, notas
     * y si sigue abierto a escaneos nuevos. Los escaneos ya guardados no se tocan.
     */
    public function update(ActualizarTratamientoRequest $request, Tratamiento $tratamiento): RedirectResponse
    {
        Gate::authorize('update', $tratamiento);

        $datos = $request->validated();

        // cerrado_at guarda cuándo se cerró; al reabrirlo vuelve a quedar vacío
        if ($datos['estado'] !== $tratamiento->estado) {
            $datos['cerrado_at'] = $datos['estado'] === Tratamiento::CERRADO ? now() : null;
        }

        $tratamiento->forceFill($datos)->save();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Tratamiento actualizado.']);

        return to_route('laboratorio.tratamientos.show', $tratamiento);
    }

    /**
     * Elimina el tratamiento con todos sus escaneos e imágenes. No se puede deshacer.
     */
    public function destroy(Tratamiento $tratamiento, HistorialEscaneos $historial): RedirectResponse
    {
        Gate::authorize('delete', $tratamiento);

        $historial->eliminarTratamiento($tratamiento);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Tratamiento eliminado.']);

        return to_route('laboratorio.tratamientos.index');
    }

    /**
     * @return array{id: int, nombre: string, temperatura: string|null, variedad: string|null, lote: string|null, fecha_inicio: string, fecha_fin: string|null, duracion_dias: int|null, estado: string, responsable: string}
     */
    private function datos(Tratamiento $t): array
    {
        return [
            'id' => $t->id,
            'nombre' => $t->nombre,
            'temperatura' => $t->temperatura,
            'variedad' => $t->variedad,
            'lote' => $t->lote,
            'fecha_inicio' => $t->fecha_inicio->toDateString(),
            'fecha_fin' => $t->fecha_fin?->toDateString(),
            'duracion_dias' => $t->duracionDias(),
            'estado' => $t->estado,
            'responsable' => $t->usuario->name,
        ];
    }

    /**
     * Nivel más alto de la escala (config/escala.php), para mostrar "Nivel N de 5".
     */
    private function ultimoNivel(): int
    {
        return (new AnalizadorTallo)->ultimoNivel();
    }
}
