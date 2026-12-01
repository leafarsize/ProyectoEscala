<?php

namespace App\Services;

use App\Exceptions\FotoNoValida;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Process;
use RuntimeException;

class AnalizadorTallo
{
    /**
     * Código de salida de analizar_tallo.py cuando la foto no sirve (sin tallo, oscura, etc.).
     */
    private const FOTO_NO_VALIDA = 2;

    /**
     * Mide el daño de un tallo de caña con python/analizar_tallo.py.
     *
     * Con $rutaMascara se mide sobre la máscara que el usuario corrigió a mano
     * en vez de la que detectó el script.
     *
     * @return array{porcentaje: float, nivel: int, etiqueta: string, area_tallo_px: int, area_lesion_px: int, imagen_resaltada: string}
     *
     * @throws FotoNoValida si el usuario debe tomar la foto de nuevo
     * @throws RuntimeException si el análisis falla por otra razón
     */
    public function analizar(string $rutaImagen, ?string $rutaMascara = null): array
    {
        $comando = [config('escala.python'), config('escala.script'), $rutaImagen];

        if ($rutaMascara !== null) {
            array_push($comando, '--mascara', $rutaMascara);
        }

        $salida = $this->ejecutar($comando, 'porcentaje');

        $porcentaje = (float) $salida['porcentaje'];

        return [
            'porcentaje' => $porcentaje,
            ...$this->clasificar($porcentaje),
            'area_tallo_px' => (int) $salida['area_tallo_px'],
            'area_lesion_px' => (int) $salida['area_lesion_px'],
            'imagen_resaltada' => (string) $salida['imagen_resaltada'],
        ];
    }

    /**
     * Imágenes para que el usuario revise y corrija la máscara, sin medir todavía.
     *
     * Va aparte de analizar() porque devuelve otra cosa: el mapa de revisión, no
     * una medición. Cuando era un parámetro booleano del mismo método, el tipo de
     * retorno tenía que ser la unión de ambos y quien lo llamaba no sabía cuál
     * recibía.
     *
     * @return array<string, mixed>
     *
     * @throws FotoNoValida si el usuario debe tomar la foto de nuevo
     * @throws RuntimeException si el análisis falla por otra razón
     */
    public function mapaDeRevision(string $rutaImagen): array
    {
        return $this->ejecutar(
            [config('escala.python'), config('escala.script'), $rutaImagen, '--revisar'],
            'mapa_revision',
        );
    }

    /**
     * Corre el script y devuelve su JSON ya validado.
     *
     * @param  list<string>  $comando
     * @param  string  $claveEsperada  Clave que el JSON debe traer para darse por bueno
     * @return array<string, mixed>
     *
     * @throws FotoNoValida si el usuario debe tomar la foto de nuevo
     * @throws RuntimeException si el análisis falla por otra razón
     */
    private function ejecutar(array $comando, string $claveEsperada): array
    {
        $proceso = Process::timeout(config('escala.timeout'))
            ->run($comando);

        $salida = json_decode($proceso->output(), true);

        if ($proceso->exitCode() === self::FOTO_NO_VALIDA && is_array($salida) && isset($salida['error'])) {
            throw new FotoNoValida((string) $salida['error']);
        }

        if (! $proceso->successful() || ! is_array($salida) || ! isset($salida[$claveEsperada])) {
            Log::error('Falló el análisis del tallo', [
                'codigo' => $proceso->exitCode(),
                'error' => $proceso->errorOutput(),
            ]);

            throw new RuntimeException('No se pudo analizar la imagen.');
        }

        return $salida;
    }

    /**
     * Nivel de severidad (0 a 5) según los rangos de config/escala.php.
     *
     * @return array{nivel: int, etiqueta: string}
     */
    public function clasificar(float $porcentaje): array
    {
        foreach (config('escala.niveles') as $nivel) {
            if ($nivel['hasta'] === null || $porcentaje < $nivel['hasta']) {
                return ['nivel' => $nivel['nivel'], 'etiqueta' => $nivel['etiqueta']];
            }
        }

        throw new RuntimeException('config/escala.php: el último nivel debe tener "hasta" => null.');
    }

    /**
     * Nivel más alto de la escala (config/escala.php), para mostrar "Nivel N de 5".
     */
    public function ultimoNivel(): int
    {
        $niveles = array_map(intval(...), array_column(Config::array('escala.niveles'), 'nivel'));

        return $niveles === [] ? 0 : max($niveles);
    }
}
