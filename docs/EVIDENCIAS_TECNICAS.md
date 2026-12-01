# Evidencias técnicas — Proyecto Escala

**Cómo Laravel invoca al análisis en Python, cómo se persiste el resultado y cómo se protege el acceso a las imágenes**

|                    |                                                                                                             |
| ------------------ | ----------------------------------------------------------------------------------------------------------- |
| Proyecto           | Proyecto Escala — equipo 12, Taller Full Stack (ITTepic)                                                    |
| Versión del código | rama `dev`, commit `7645d53`                                                                                |
| Fecha de captura   | 30 de noviembre de 2026, 17:43–17:51 h (hora local, UTC−7)                                                  |
| Entorno            | Windows 11 · PHP 8.4.21 (Laravel Herd) · Laravel 13.36.0 · Python 3.13.7 · OpenCV 4.14.0 · SQLite 3         |
| Servidor usado     | `php artisan serve --port=8001 --host=127.0.0.1`                                                            |
| Cuentas usadas     | `laboratorista@escala.test`, `jefe@escala.test`, `productor@escala.test` (contraseñas omitidas a propósito) |

Todas las salidas de este documento son **reales**: se obtuvieron ejecutando los comandos que se indican en cada figura, contra la base de datos y el almacén de imágenes del proyecto. No hay salidas de ejemplo ni recortadas, salvo el contenido en base64 de las imágenes, que se resume por longitud.

> **Capturas de pantalla.** Las 15 imágenes de evidencia se listan en la sección [Capturas de pantalla](#capturas-de-pantalla), al final. Para tomarlas, sigue `docs/evidencias/GUIA_CAPTURAS.md`: indica qué abrir, qué comando correr y con qué nombre guardar cada archivo. Guardadas en `docs/evidencias/` con ese nombre, aparecen solas en este documento.

---

## Figura 3 — Invocación del análisis

> **Pie de figura:** los fragmentos muestran cómo Laravel invoca a Python y cómo el script devuelve el resultado.

### 3.a El lado de Laravel: `Process::run()` con el nombre del script

**Archivo:** `app/Services/AnalizadorTallo.php`, **líneas 28–36**

```php
$comando = [config('escala.python'), config('escala.script'), $rutaImagen];
if ($revisar) {
    $comando[] = '--revisar';
} elseif ($rutaMascara !== null) {
    array_push($comando, '--mascara', $rutaMascara);
}

$proceso = Process::timeout(config('escala.timeout'))
    ->run($comando);
```

Los tres elementos del comando se resuelven desde `config/escala.php`:

| Elemento      | Clave de configuración | Valor en este entorno                                 |
| ------------- | ---------------------- | ----------------------------------------------------- |
| Intérprete    | `escala.python`        | `python/.venv/Scripts/python.exe` (o `ESCALA_PYTHON`) |
| **Script**    | `escala.script`        | `base_path('python/analizar_tallo.py')`               |
| Imagen        | argumento              | ruta temporal del archivo subido                      |
| Tiempo máximo | `escala.timeout`       | 60 s (`ESCALA_TIMEOUT`)                               |

Interpretación del resultado, en la misma clase (**líneas 38–51**):

```php
$salida = json_decode($proceso->output(), true);

if ($proceso->exitCode() === self::FOTO_NO_VALIDA && isset($salida['error'])) {
    throw new FotoNoValida($salida['error']);
}

if (! $proceso->successful() || ! isset($salida[$revisar ? 'mapa_revision' : 'porcentaje'])) {
    Log::error('Falló el análisis del tallo', [
        'codigo' => $proceso->exitCode(),
        'error' => $proceso->errorOutput(),
    ]);

    throw new RuntimeException('No se pudo analizar la imagen.');
}
```

`self::FOTO_NO_VALIDA` está declarada como **`2`** en la línea 16 de esa misma clase.

### 3.b El lado de Python: dónde se escribe el JSON

**Archivo:** `python/analizar_tallo.py`, **líneas 264–280** (función `main`)

```python
def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("imagen")
    opciones = parser.add_mutually_exclusive_group()
    opciones.add_argument("--revisar", action="store_true")
    opciones.add_argument("--mascara")
    args = parser.parse_args()

    try:
        resultado = analizar(args.imagen, args.revisar, args.mascara)
    except FotoNoValida as e:
        # ensure_ascii (por defecto) escapa los acentos; así no dependen de la codificación de la consola
        print(json.dumps({"error": str(e)}))
        return 2

    print(json.dumps(resultado))
    return 0
```

El valor que devuelve `main()` se convierte en el código de salida del proceso en la **línea 284**:

```python
if __name__ == "__main__":
    sys.exit(main())
```

### 3.c Códigos de salida observados

Tres ejecuciones reales del script desde la línea de comandos, sin pasar por la aplicación:

```
> python\.venv\Scripts\python.exe python\analizar_tallo.py `
    storage\app\private\escaneos\2026\11\8d82142b-33a5-4240-9686-14a4dc19776d.png
```

| #     | Imagen de entrada                                         | Código de salida observado | Salida por `stdout`                                                                                                                                   |
| ----- | --------------------------------------------------------- | -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| **A** | Foto válida de un entrenudo (PNG del material de Natalia) | **0**                      | `{"porcentaje": 3.09, "area_tallo_px": 342807, "area_lesion_px": 10597, "imagen_resaltada": "data:image/jpeg;base64,…"}` — 45 553 caracteres en total |
| **B** | Imagen de fondo liso, sin tallo (800×600, gris claro)     | **2**                      | `{"error": "No se detectó el tallo, toma la foto de nuevo."}`                                                                                         |
| **C** | La misma foto del caso A, desenfocada (Gauss σ = 3)       | **2**                      | `{"error": "La foto está desenfocada. Mantén el celular quieto y tómala de nuevo."}`                                                                  |

Los casos B y C se generaron con OpenCV a partir de la imagen del caso A, para provocar de forma reproducible las dos ramas de validación de calidad.

### 3.d Registro de la ejecución en el log de Laravel

Al subir la **misma imagen desenfocada del caso C** por la aplicación, el servidor responde **HTTP 422** con el mensaje para el usuario:

```
> curl -b <sesion-laboratorista> -H "X-XSRF-TOKEN: <token>" -H "Accept: application/json" \
    -F "imagen=@desenfocada.jpg;type=image/jpeg" \
    --form-string "numero_cana=EVIDENCIA-2" --form-string "tratamiento_id=12" \
    http://127.0.0.1:8001/escanear

{"message":"La foto está desenfocada. Mantén el celular quieto y tómala de nuevo.",
 "errors":{"imagen":["La foto está desenfocada. Mantén el celular quieto y tómala de nuevo."]}}
--- HTTP 422 ---
```

Y deja esta entrada en `storage/logs/laravel.log`:

```
[2026-12-01 00:51:12] local.INFO: Foto rechazada por el análisis
{"motivo":"La foto está desenfocada. Mantén el celular quieto y tómala de nuevo.",
 "archivo":"desenfocada.jpg","kb":54.0}
```

**Ejemplo real del tercer caso (código distinto de 0 y 2 = error interno).** El log conserva 74 ocurrencias en las que el proceso terminó con **código 1** porque faltaba la dependencia de OpenCV en el entorno que lo ejecutó:

```
[2026-11-30 06:33:52] testing.ERROR: Falló el análisis del tallo
{"codigo":1,"error":"ModuleNotFoundError: No module named cv2 …
```

Resumen de lo que el log ha registrado hasta la fecha de captura:

| Entrada del log                      | Nivel | Qué significa                                                | Ocurrencias |
| ------------------------------------ | ----- | ------------------------------------------------------------ | ----------- |
| `Imagen rechazada por la validación` | INFO  | La petición no pasó `AnalizarTalloRequest` (formato, tamaño) | 382         |
| `Foto rechazada por el análisis`     | INFO  | El script devolvió **código 2**: la foto no sirve            | 125         |
| `Falló el análisis del tallo`        | ERROR | El script devolvió **otro código** (aquí, 1) → HTTP 503      | 66          |

**Correspondencia completa entre el código de salida y la respuesta HTTP:**

| Código de salida del script | Qué hace `AnalizadorTallo`                                      | Respuesta al navegador                                     |
| --------------------------- | --------------------------------------------------------------- | ---------------------------------------------------------- |
| `0`                         | Devuelve la medición y la clasifica en la escala 0–5            | **200** con el JSON del resultado                          |
| `2`                         | Lanza `FotoNoValida` con el mensaje del script                  | **422** con el mensaje visible al usuario                  |
| cualquier otro              | `Log::error` con el código y `stderr`, lanza `RuntimeException` | **503** "No se pudo analizar la imagen. Intenta de nuevo." |

---

## Figura 4 — Persistencia

> **Pie de figura:** la fila y los archivos corresponden al mismo escaneo. Se distingue qué guarda la base de datos y qué guarda el disco.

### 4.a El escaneo que se creó para esta evidencia

Petición autenticada como `laboratorista@escala.test`, sobre el tratamiento 12 (**"A"**), que le pertenece:

```
> curl -b <sesion-laboratorista> -H "X-XSRF-TOKEN: <token>" -H "Accept: application/json" \
    -F "imagen=@8d82142b-33a5-4240-9686-14a4dc19776d.png;type=image/png" \
    --form-string "numero_cana=EVIDENCIA-1" --form-string "tratamiento_id=12" \
    http://127.0.0.1:8001/escanear
```

Respuesta **HTTP 200** en **0.618 s**:

```
porcentaje:        3.09
nivel:             0
etiqueta:          Sano
area_tallo_px:     342807
area_lesion_px:    10597
imagen_resaltada:  data:image/jpeg;base64,<45 459 bytes>
escaneo_id:        40
tratamiento:       {"id":12,"nombre":"A","escaneos":2}
```

### 4.b La fila recién creada en la tabla `escaneos` de SQLite

```
> php -r '$d=new PDO("sqlite:database/database.sqlite");
         print_r($d->query("select * from escaneos where id=40")->fetch(PDO::FETCH_ASSOC));'
```

| Columna                | Valor                                                                     |
| ---------------------- | ------------------------------------------------------------------------- |
| `id`                   | **40**                                                                    |
| `usuario_id`           | 2 _(laboratorista@escala.test)_                                           |
| `tratamiento_id`       | 12 _(tratamiento "A")_                                                    |
| `numero_cana`          | `EVIDENCIA-1`                                                             |
| **`imagen_original`**  | **`escaneos/2026/12/d2c2984a-d528-416a-8f0d-1a0cc1b62ec3.png`**           |
| **`imagen_resaltada`** | **`escaneos/2026/12/d2c2984a-d528-416a-8f0d-1a0cc1b62ec3-resaltada.jpg`** |
| `porcentaje`           | 3.09                                                                      |
| `nivel`                | 0                                                                         |
| `etiqueta`             | `Sano`                                                                    |
| `area_tallo_px`        | 342807                                                                    |
| `area_lesion_px`       | 10597                                                                     |
| `created_at`           | 2026-12-01 00:48:53                                                       |
| `updated_at`           | 2026-12-01 00:48:53                                                       |

Los valores de `porcentaje`, `nivel`, `etiqueta` y las dos áreas **coinciden exactamente** con la respuesta JSON de §4.a: la fila es el resultado de esa misma ejecución.

### 4.c El dato que vincula la fila con los dos archivos del disco

**El vínculo es el UUID** que comparten las dos rutas guardadas en las columnas `imagen_original` e `imagen_resaltada`. La base de datos **no guarda las imágenes**: guarda su ruta relativa dentro del disco privado `storage/app/private`.

```
> ls -l storage/app/private/escaneos/2026/12/

-rw-r--r-- 1 rafae 197609  34075 2026-11-30 17:48:53 d2c2984a-d528-416a-8f0d-1a0cc1b62ec3-resaltada.jpg
-rw-r--r-- 1 rafae 197609 738307 2026-11-30 17:48:53 d2c2984a-d528-416a-8f0d-1a0cc1b62ec3.png
-rw-r--r-- 1 rafae 197609  24921 2026-11-30 17:43:18 48b05b4f-ee1e-49b6-9e89-8409aa7102e9-resaltada.jpg
-rw-r--r-- 1 rafae 197609 645401 2026-11-30 17:43:18 48b05b4f-ee1e-49b6-9e89-8409aa7102e9.png
```

Comprobación de la correspondencia:

```
UUID en la BD:             d2c2984a-d528-416a-8f0d-1a0cc1b62ec3
original existe en disco:  SI
resaltada existe en disco: SI
carpeta AAAA/MM derivada:  escaneos/2026/12
```

(Las dos últimas líneas del listado son otro escaneo, creado cinco minutos antes; se incluyen sin recortar para no alterar la salida.)

### 4.d Qué guarda la base de datos y qué guarda el disco

|                            | Base de datos (`escaneos`)                                                                                                                       | Disco (`storage/app/private/escaneos/AAAA/MM/`)                                                                   |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| **Contenido**              | El **resultado numérico** y la **referencia** a los archivos                                                                                     | Los **bytes de las dos imágenes**                                                                                 |
| **Campos / archivos**      | `porcentaje`, `nivel`, `etiqueta`, `area_tallo_px`, `area_lesion_px`, `numero_cana`, `usuario_id`, `tratamiento_id`, fechas, y las dos **rutas** | `<uuid>.png` (la foto tal como se subió) y `<uuid>-resaltada.jpg` (lesiones en rojo, contorno del tallo en verde) |
| **Tamaño de este escaneo** | una fila                                                                                                                                         | 738 307 + 34 075 = **772 382 bytes**                                                                              |
| **Nombre**                 | `id` autoincremental (40)                                                                                                                        | **UUID**, generado con `Str::uuid()`: evita colisiones y no revela nada del contenido                             |
| **Carpeta**                | —                                                                                                                                                | `AAAA/MM` según `now()`, para que una carpeta no acumule miles de archivos                                        |
| **Visibilidad**            | interna                                                                                                                                          | **Sin URL pública.** Se sirven solo por `EscaneoController::imagen()` (Figura 5)                                  |

El código que produce esta división es `HistorialEscaneos::guardar()` (`app/Services/HistorialEscaneos.php`, líneas 30–65): primero escribe los dos archivos, después inserta la fila y, **si la inserción falla, borra las dos imágenes** para no dejar archivos huérfanos. El controlador envuelve todo en `DB::transaction`, de modo que un tratamiento nuevo solo se crea si el análisis salió bien.

### 4.e Observación: la carpeta quedó en `2026/12` y la fecha local era el 30 de noviembre

Este detalle apareció al capturar la evidencia y **confirma un pendiente ya documentado** en el manual técnico (§6.3.10):

```
reloj del sistema:  2026-11-30 17:49:25 (hora local, UTC−7)
now() de Laravel:   2026-12-01 00:49:25 UTC
```

El archivo se escribió a las **17:48 del 30 de noviembre** en hora local, pero se archivó en `escaneos/2026/12/` y `created_at` quedó en **2026-12-01**, porque `config/app.php` tiene `'timezone' => 'UTC'`. No afecta la integridad del vínculo entre la fila y los archivos, pero sí desplaza la fecha que ve el usuario y los filtros por rango de fechas. Corregir la zona horaria a la del laboratorio es la tarea de prioridad alta n.º 2 del plan de mantenimiento.

---

## Figura 5 — Acceso a imágenes

> **Pie de figura:** la comprobación de autorización y la respuesta que recibe cada cuenta al pedir la misma imagen.

### 5.a La comprobación de autorización

**Archivo:** `app/Http/Controllers/EscaneoController.php`, **líneas 174–187**

```php
/**
 * Sirve una imagen del escaneo desde el disco privado.
 */
public function imagen(Escaneo $escaneo, string $tipo): StreamedResponse
{
    Gate::authorize('view', $escaneo);          // ← comprobación de autorización

    $ruta = $tipo === 'original' ? $escaneo->imagen_original : $escaneo->imagen_resaltada;
    $disco = Storage::disk(HistorialEscaneos::DISCO);

    abort_unless($disco->exists($ruta), 404);

    return $disco->response($ruta, headers: ['Cache-Control' => 'private, max-age=86400']);
}
```

`Gate::authorize('view', $escaneo)` delega en **`EscaneoPolicy::view()`** (`app/Policies/EscaneoPolicy.php`, líneas 12–23), que a su vez pregunta por el tratamiento al que pertenece el escaneo:

```php
public function view(User $usuario, Escaneo $escaneo): bool
{
    if ($escaneo->tratamiento !== null) {
        return $usuario->can('view', $escaneo->tratamiento);
    }
    …
}
```

Y `TratamientoPolicy::view()` resuelve la regla de negocio:

```php
return match ($usuario->rol) {
    Rol::JefeLaboratorio => true,                                   // ve todos
    Rol::Laboratorista   => $tratamiento->usuario_id === $usuario->id
                            || $tratamiento->tieneAccesoVigente($usuario),
    Rol::Productor       => false,
};
```

**Hay dos barreras, no una.** Antes de llegar al controlador, la ruta pasa por el middleware de rol declarado en `routes/web.php`:

```php
Route::middleware('rol:laboratorista,jefe_laboratorio')->prefix('laboratorio')->name('laboratorio.')->group(function () {
    Route::get('escaneos/{escaneo}/imagen/{tipo}', [EscaneoController::class, 'imagen'])
        ->whereIn('tipo', ['original', 'resaltada'])
        ->name('escaneos.imagen');
    …
});
```

Así que un **productor** se detiene en el middleware (nunca se evalúa la política) y un **laboratorista ajeno** entra a la sección pero lo detiene la política.

### 5.b Las dos imágenes solicitadas y de quién son

```
escaneo #40 -> tratamiento 12 ("A"),               dueño = usuario 2 (laboratorista@escala.test, laboratorista)
escaneo #14 -> tratamiento 7 ("levadura fresca"),  dueño = usuario 6 (nat@gmail.com, laboratorista)
```

La pareja es deliberada: **las dos imágenes pertenecen a laboratoristas distintos**, de modo que la diferencia de respuesta no se explica por el rol, sino por la propiedad del tratamiento.

### 5.c Respuesta real de cada cuenta a la misma URL

Peticiones a `GET /laboratorio/escaneos/{id}/imagen/original`, cada una con su propia sesión:

| Cuenta                      | Rol              | Escaneo                         | **HTTP** | Cuerpo recibido                                                             | Quién decidió                         |
| --------------------------- | ---------------- | ------------------------------- | -------- | --------------------------------------------------------------------------- | ------------------------------------- |
| `laboratorista@escala.test` | laboratorista    | **#40** (suyo)                  | **200**  | `image/png`, 738 307 bytes                                                  | la política **permite**               |
| `laboratorista@escala.test` | laboratorista    | **#14** (de otra laboratorista) | **403**  | `text/html`, 6 610 bytes — página «Prohibido»                               | la **política deniega**               |
| `jefe@escala.test`          | jefe_laboratorio | **#40**                         | **200**  | `image/png`, 738 307 bytes                                                  | la política permite (el jefe ve todo) |
| `jefe@escala.test`          | jefe_laboratorio | **#14**                         | **200**  | `image/png`, 955 161 bytes                                                  | la política permite (el jefe ve todo) |
| `productor@escala.test`     | productor        | **#40**                         | **403**  | `text/html`, 6 624 bytes — «No tienes permiso para acceder a esta sección.» | el **middleware de rol** deniega      |
| `productor@escala.test`     | productor        | **#14**                         | **403**  | `text/html`, 6 624 bytes — «No tienes permiso para acceder a esta sección.» | el **middleware de rol** deniega      |

Los dos **403** no son iguales: el del productor trae el mensaje de `VerificarRol` («No tienes permiso para acceder a esta sección.»), y el del laboratorista ajeno es el 403 genérico de la política, que no revela si el escaneo existe.

Comprobación adicional de que las sesiones eran correctas:

```
login laboratorista@escala.test -> HTTP 200    GET /dashboard      -> 200    GET /jefe/usuarios -> 403
login jefe@escala.test          -> HTTP 200    GET /jefe/usuarios  -> 200
login productor@escala.test     -> HTTP 200
```

### 5.d La misma decisión, evaluada directamente sobre la política

Para descartar que el resultado dependiera del cliente HTTP, se evaluó `EscaneoPolicy::view()` con **todas** las cuentas del sistema:

```
> php <script que arranca la aplicación y llama a Gate::forUser($u)->allows('view', $escaneo)>

  CUENTA                         ROL                ESCANEO      RESULTADO
  jefe@escala.test               jefe_laboratorio   #40          PERMITE
  jefe@escala.test               jefe_laboratorio   #14          PERMITE
  laboratorista@escala.test      laboratorista      #40          PERMITE
  laboratorista@escala.test      laboratorista      #14          DENIEGA
  productor@escala.test          productor          #40          DENIEGA
  productor@escala.test          productor          #14          DENIEGA
  rafa@gmail.com                 jefe_laboratorio   #40          PERMITE
  rafa@gmail.com                 jefe_laboratorio   #14          PERMITE
  nat@gmail.com                  laboratorista      #40          DENIEGA
  nat@gmail.com                  laboratorista      #14          PERMITE
  nalitapiahe@ittepic.edu.mx     laboratorista      #40          DENIEGA
  nalitapiahe@ittepic.edu.mx     laboratorista      #14          DENIEGA
```

El resultado coincide con las respuestas HTTP de §5.c y muestra el caso **simétrico**, que es el más concluyente: `nat@gmail.com` —dueña del tratamiento 7— **puede** ver el escaneo #14 y **no puede** ver el #40, exactamente al revés que `laboratorista@escala.test`. Los dos son laboratoristas: lo que decide es de quién es el tratamiento.

---

## Capturas de pantalla

Las imágenes se guardan en `docs/evidencias/`. Mientras falte alguna, su hueco aparece vacío; en cuanto se guarda con el nombre indicado, se muestra aquí. Instrucciones de captura: `docs/evidencias/GUIA_CAPTURAS.md`.

### La petición POST del escaneo

**E01 — Encabezados de la petición.** `POST /escanear` con `Status Code: 200 OK`, `Content-Type: multipart/form-data` y la cabecera `X-XSRF-TOKEN`.

![Encabezados de la petición POST /escanear](evidencias/E01-post-headers.png)

**E02 — Cuerpo de la petición.** Los campos enviados: `imagen`, `numero_cana` y `tratamiento_id`.

![Cuerpo multipart de la petición](evidencias/E02-post-payload.png)

**E03 — Respuesta JSON.** `porcentaje`, `nivel`, `etiqueta`, las dos áreas en píxeles, `escaneo_id` y el tratamiento al que quedó asociado.

![Respuesta JSON del análisis](evidencias/E03-post-response.png)

**E04 — El resultado en la aplicación.** El mismo 200 convertido en pantalla: medidor de porcentaje, nivel de severidad e imagen con las lesiones resaltadas.

![Pantalla de resultado del escaneo](evidencias/E04-resultado-ui.png)

### Figura 3 · Invocación del análisis

**E05 — Lado de Laravel.** `AnalizadorTallo.php` líneas 28–51: el comando con el nombre del script, `Process::run()` y la interpretación del código de salida.

![Invocación del script desde Laravel](evidencias/E05-codigo-laravel.png)

**E06 — Lado de Python.** `analizar_tallo.py` líneas 264–284: dónde se escribe el JSON y qué código devuelve cada rama.

![Escritura del JSON en el script de Python](evidencias/E06-codigo-python.png)

**E07 — Códigos de salida observados.** Foto válida → 0; imagen sin tallo → 2; foto desenfocada → 2.

![Códigos de salida de las tres ejecuciones](evidencias/E07-codigos-salida.png)

**E08 — Registro en el log.** Entradas `Foto rechazada por el análisis` (código 2) y `Falló el análisis del tallo` con su `"codigo"`.

![Entradas del log de Laravel](evidencias/E08-log.png)

### Figura 4 · Persistencia

**E09 — La fila en la tabla `escaneos`.** El resultado numérico y las dos rutas que comparten UUID.

![Fila del escaneo en SQLite](evidencias/E09-fila-bd.png)

**E10 — Los dos archivos en el disco privado.** Tamaños y carpeta `AAAA/MM`.

![Los dos archivos del escaneo en disco](evidencias/E10-archivos-disco.png)

**E11 — La carpeta vista en el explorador.** El `.png` original y el `-resaltada.jpg` con el mismo nombre base.

![Carpeta del escaneo en el explorador de archivos](evidencias/E11-explorador.png)

### Figura 5 · Acceso a imágenes

**E12 — La misma URL, denegada.** Sesión de `laboratorista@escala.test` pidiendo una imagen que no es de su tratamiento: **403 Prohibido**.

![Respuesta 403 para el laboratorista ajeno](evidencias/E12-imagen-denegada.png)

**E13 — La misma URL, permitida.** Sesión de `jefe@escala.test` sobre **la misma dirección**: la imagen se entrega.

![La misma URL servida al jefe de laboratorio](evidencias/E13-imagen-permitida.png)

**E14 — La comprobación en el código.** `EscaneoController::imagen()` líneas 174–187: `Gate::authorize('view', $escaneo)` antes de leer el archivo.

![Comprobación de autorización en el controlador](evidencias/E14-codigo-autorizacion.png)

**E15 — La política evaluada con todas las cuentas.** Los dos laboratoristas tienen el mismo rol y el resultado se invierte según de quién sea el tratamiento.

![Matriz de la política de acceso por cuenta](evidencias/E15-matriz-politica.png)

---

## Cómo reproducir estas evidencias

```bash
# 0. Requisitos: entorno de Python creado (python/.venv con OpenCV) y base de datos migrada
php artisan serve --port=8001 --host=127.0.0.1

# Figura 3.c — códigos de salida del script
python/.venv/Scripts/python python/analizar_tallo.py <foto-de-tallo.png>   # espera código 0
python/.venv/Scripts/python python/analizar_tallo.py <imagen-sin-tallo>    # espera código 2
echo $?        # en PowerShell: $LASTEXITCODE

# Figura 3.d — entrada del log
php artisan pail --filter="tallo"      # dejar abierto mientras se sube una foto desenfocada

# Figura 4.b — la fila
php -r '$d=new PDO("sqlite:database/database.sqlite");
        print_r($d->query("select * from escaneos order by id desc limit 1")->fetch(PDO::FETCH_ASSOC));'

# Figura 4.c — los archivos
ls -l storage/app/private/escaneos/AAAA/MM/

# Figura 5.c — las respuestas por cuenta
# 1) GET /login guardando cookies, 2) tomar la cookie XSRF-TOKEN y enviarla como X-XSRF-TOKEN,
# 3) POST /login con email y password, 4) GET de la misma URL de imagen con cada sesión
```

## Notas de la captura

1. **La contraseña de `jefe@escala.test` ya no es la del seeder.** Se cambió desde la aplicación (su nombre aparece como «Jefe de laboratoriod»), así que el Anexo A del manual técnico no sirve para esa cuenta. Para restablecer las cuatro cuentas de prueba a la contraseña de `SEED_PASSWORD`: `php artisan db:seed --class=UsuariosSeeder` (es idempotente, pero **sobrescribe nombre, contraseña, rol y estado** de las cuentas `@escala.test`).
2. **Esta captura dejó datos en la base de datos:** el escaneo **#40** (`numero_cana = EVIDENCIA-1`) en el tratamiento 12 y sus dos imágenes en `storage/app/private/escaneos/2026/12/`. Se pueden eliminar desde el detalle del tratamiento cuando ya no hagan falta.
3. **El segundo intento (foto desenfocada) no dejó nada guardado**, que es el comportamiento correcto: el análisis se rechaza antes de escribir en disco o en la base de datos.
4. Las contraseñas no se transcriben en este documento.

---

_Evidencias capturadas el 30 de noviembre de 2026 · Proyecto Escala, commit `7645d53`._
