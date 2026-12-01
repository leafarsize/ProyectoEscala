<?php

use Carbon\CarbonImmutable;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Corrige las marcas de tiempo que se guardaron mientras la aplicación corría en UTC.
 *
 * Hasta que config/app.php pasó a America/Mazatlan, Eloquent escribía now() en UTC:
 * un escaneo hecho a las 6 de la tarde en Tepic quedaba guardado como la 1 de la
 * mañana del día siguiente, y así salía en los CSV de la tesis. Las filas nuevas ya
 * se guardan en hora local, así que solo hay que recorrer 7 horas atrás las viejas.
 *
 * CORRER UNA SOLA VEZ, Y PRONTO: recorre todas las filas de las columnas de abajo,
 * sin filtrar por fecha, y es a propósito. Una fila escrita después del cambio tiene
 * un valor numéricamente MENOR que las de antes (va 7 horas atrás), así que ningún
 * corte por created_at puede separar unas de otras sin equivocarse. En la base de
 * este repositorio se comprobó que no había ninguna fila posterior al cambio.
 *
 * Reversible: down() vuelve a sumar las 7 horas.
 *
 * NO se tocan tratamientos.fecha_inicio ni fecha_fin: son fechas de calendario (cast
 * 'date'), no instantes. Restarles 7 horas las movería al día anterior.
 *
 * Tampoco se tocan cache, jobs ni sessions: son transitorias, y sessions guarda un
 * entero de época, que no depende de la zona horaria.
 */
return new class extends Migration
{
    /**
     * Horas que el Pacífico mexicano va detrás de UTC. Es fijo: México dejó el horario
     * de verano en 2022, así que no cambia según la fecha de cada fila.
     */
    private const HORAS = 7;

    /**
     * Columnas de instante por tabla.
     *
     * @var array<string, list<string>>
     */
    private const COLUMNAS = [
        'usuarios' => ['created_at', 'updated_at', 'email_verified_at', 'two_factor_confirmed_at'],
        'tratamientos' => ['created_at', 'updated_at', 'cerrado_at'],
        'escaneos' => ['created_at', 'updated_at'],
        'accesos_tratamiento' => ['created_at', 'updated_at', 'expira_at'],
        'avances' => ['created_at', 'updated_at', 'editado_at'],
        'passkeys' => ['created_at', 'updated_at', 'last_used_at'],
    ];

    public function up(): void
    {
        $this->desplazar(-self::HORAS);
    }

    public function down(): void
    {
        $this->desplazar(self::HORAS);
    }

    /**
     * Suma $horas a cada valor no nulo de las columnas de arriba.
     *
     * La aritmética se hace en PHP y no con SQL crudo a propósito: así no hay que
     * escribir una variante por dialecto (SQLite hoy, PostgreSQL si se despliega) ni
     * meter nombres de columna dentro de una cadena de SQL. Son unas decenas de filas
     * por tabla y corre una sola vez, así que el costo no importa.
     */
    private function desplazar(int $horas): void
    {
        foreach (self::COLUMNAS as $tabla => $columnas) {
            if (! Schema::hasTable($tabla)) {
                continue;
            }

            $presentes = array_values(array_filter(
                $columnas,
                fn (string $columna): bool => Schema::hasColumn($tabla, $columna),
            ));

            if ($presentes === []) {
                continue;
            }

            DB::table($tabla)
                ->orderBy('id')
                ->chunkById(500, function (Collection $filas) use ($tabla, $presentes, $horas): void {
                    foreach ($filas as $fila) {
                        $cambios = [];

                        foreach ($presentes as $columna) {
                            $valor = $fila->{$columna} ?? null;

                            if (blank($valor)) {
                                continue;
                            }

                            // Se interpreta y se vuelve a escribir en UTC para que esto sea
                            // aritmética de reloj de pared: nada de saltos por horario de verano.
                            $cambios[$columna] = CarbonImmutable::parse($valor, 'UTC')
                                ->addHours($horas)
                                ->format('Y-m-d H:i:s');
                        }

                        if ($cambios !== []) {
                            DB::table($tabla)->where('id', $fila->id)->update($cambios);
                        }
                    }
                });
        }
    }
};
