# Manual Técnico — Proyecto Escala

**Sistema de cuantificación automática de daño en tallos de caña de azúcar**

|                                   |                                                                                                                                                               |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Nombre del sistema**            | Proyecto Escala (`APP_NAME`, por defecto "Escala")                                                                                                            |
| **Repositorio**                   | `leafarsize/laravel-login` — rama por defecto: `dev`                                                                                                          |
| **Cliente / destinatario**        | Laboratorio de fitopatología — Instituto Tecnológico de Tepic (ITTepic). Protocolo y escala diagramática tomados de la tesis de Natalia Tapia (ITTepic, 2026) |
| **Autor / responsable técnico**   | Ángel Rafael Herrera Carvajal (GitHub `@leafarsize`, único _code owner_ del repositorio)                                                                      |
| **Fecha de esta entrega**         | 29 de noviembre de 2026                                                                                                                                       |
| **Versión del documento**         | 1.0                                                                                                                                                           |
| **Versión del software descrita** | commit `7645d53` ("guia de usuario automatica"), rama `dev`                                                                                                   |
| **Licencia**                      | El esqueleto Laravel es MIT. La licencia de entrega del software al cliente está **[por confirmar]** (ver Anexo C)                                            |

> Los datos marcados **[por confirmar]** son los que el equipo debe completar antes de la entrega formal: no se inventaron en este documento.

---

## Control de versiones del documento

| Versión | Fecha      | Autor                         | Descripción de la modificación                                                                                               |
| ------- | ---------- | ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| 1.0     | 29/11/2026 | Ángel Rafael Herrera Carvajal | Primera versión. Documenta arquitectura, instalación, código, base de datos, endpoints y mantenimiento del commit `7645d53`. |

Reglas de actualización de este manual:

1. Cada versión del manual corresponde a un commit concreto de `dev` o `main`; el hash se anota en la portada.
2. Cualquier cambio en `database/migrations/`, `routes/` o `config/escala.php` obliga a revisar las secciones 4, 5 y 3.4 respectivamente.
3. El manual vive en el repositorio (`docs/MANUAL_TECNICO.md`) para que comparta historial con el código.

---

## Resumen ejecutivo y ficha técnica

### Qué hace el sistema

El laboratorio evalúa el avance de la podredumbre en tallos de caña: corta entrenudos longitudinalmente, los incuba y mide **qué porcentaje de la superficie del corte está dañado**. Hacerlo a ojo es lento y poco reproducible entre personas.

Proyecto Escala sustituye esa estimación visual. El usuario toma una foto del corte con el celular o la computadora; el sistema **segmenta el tallo, detecta el tejido lesionado y devuelve el porcentaje de área dañada** junto con un nivel de severidad de 0 a 5 (la escala diagramática de la tesis). Cada medición queda guardada dentro de un **tratamiento** (un ensayo sobre un lote), de modo que el laboratorio puede seguir la evolución de un ensayo, comparar el daño promedio entre tratamientos y exportar los resultados a Excel.

### Alcance funcional por rol

| Rol                                          | Puede                                                                                                                                       |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| **Jefe de laboratorio** (`jefe_laboratorio`) | Todo lo del laboratorista, sobre **todos** los tratamientos del sistema, más el alta/baja/edición de usuarios y el filtro por laboratorista |
| **Laboratorista** (`laboratorista`)          | Escanear tallos, iniciar y editar sus tratamientos, ver su historial, comparar tratamientos, exportar CSV, borrar escaneos propios          |
| **Productor** (`productor`)                  | Escanear un tallo y ver el resultado **sin que se guarde**; pantalla "Mis resultados" (hoy es un marcador de posición, ver §3.4.8)          |

### Ficha técnica — stack con versiones exactas

Versiones verificadas en el entorno de desarrollo el 29/11/2026 (`php -v`, `php artisan --version`, `composer.lock`, `node_modules`, `python/.venv`). **No usar "última versión"**: el proyecto está fijado a estas.

#### Backend

| Componente                | Versión exacta                           | Notas                                                                                    |
| ------------------------- | ---------------------------------------- | ---------------------------------------------------------------------------------------- |
| PHP                       | **8.4.21** (NTS, Visual C++ 2022 x64)    | `composer.json` exige `^8.4`. Entorno local: Laravel Herd                                |
| Laravel Framework         | **13.36.0**                              |                                                                                          |
| Inertia.js (lado Laravel) | **v3.5.1** (`inertiajs/inertia-laravel`) | Protocolo entre Laravel y React                                                          |
| Laravel Fortify           | **v1.37.2**                              | Login, 2FA, passkeys, confirmación de contraseña                                         |
| Laravel Wayfinder         | **v0.1.21**                              | Genera los _helpers_ TypeScript de rutas (`resources/js/routes`, `resources/js/actions`) |
| Laravel Chisel            | **v0.1.0**                               | Andamiaje del _starter kit_; deja marcas `@chisel-*` en el código                        |
| Laravel Tinker            | **v3.0.2**                               | REPL (`php artisan tinker`)                                                              |
| Carbon                    | **3.14.2**                               | Fechas; configurado como `CarbonImmutable`                                               |
| Composer                  | 2.x                                      |                                                                                          |

#### Frontend

| Componente            | Versión exacta                                   |
| --------------------- | ------------------------------------------------ |
| Node.js               | **24.15.0** (CI usa **22**)                      |
| npm                   | **11.12.1**                                      |
| React / React DOM     | **19.3.0**                                       |
| `@inertiajs/react`    | **3.9.1**                                        |
| TypeScript            | **5.9.3**                                        |
| Vite                  | **8.3.4** (orquestado por `vite-plus` **0.3.0**) |
| Tailwind CSS          | **4.3.3**                                        |
| Radix UI + shadcn/ui  | ver `package.json` y `components.json`           |
| lucide-react (iconos) | **0.475.0**                                      |
| sonner (toasts)       | **2.x**                                          |

#### Motor de análisis de imagen

| Componente | Versión exacta                                 |
| ---------- | ---------------------------------------------- |
| Python     | **3.13.7** (entorno virtual en `python/.venv`) |
| OpenCV     | **4.14.0** (`opencv-python-headless`)          |
| NumPy      | **2.5.4**                                      |

#### Datos, calidad y CI

| Componente                               | Versión / valor                                                                      |
| ---------------------------------------- | ------------------------------------------------------------------------------------ |
| Base de datos (desarrollo y demo en LAN) | **SQLite 3** — `database/database.sqlite`                                            |
| Base de datos (producción prevista)      | **PostgreSQL 16+** vía Supabase (_Session Pooler_) — **no desplegado aún**, ver §2.5 |
| PHPUnit                                  | **12.5.39**                                                                          |
| Laravel Pint (formato)                   | **v1.32.1**, preset `laravel`                                                        |
| Larastan / PHPStan                       | **v3.13.0**, `level: 7`                                                              |
| CI                                       | GitHub Actions — `.github/workflows/tests.yml` (PHP 8.4, Node 22, Python 3.13)       |

---

# 1. Arquitectura del sistema

## 1.1 Visión general y diagrama de arquitectura

Proyecto Escala es un **monolito Laravel** que sirve una interfaz React mediante Inertia.js y delega el análisis de imagen a un **script de Python ejecutado como proceso hijo**. No hay microservicios, no se usa cola de trabajos y no hay servicios de pago de terceros.

```
┌──────────────────────────────────────────────────────────────────────────┐
│  NAVEGADOR (celular o PC del laboratorio)                                │
│                                                                          │
│  React 19 + TypeScript + Tailwind 4 + shadcn/ui                          │
│  ├─ Páginas Inertia .............. resources/js/pages/**                 │
│  ├─ Cámara (getUserMedia) ........ components/visor-camara.tsx           │
│  ├─ Reducción de imagen (canvas) . lib/reducir-imagen.ts                 │
│  └─ Editor de máscara ............ components/editor-mascara.tsx         │
└───────────────┬──────────────────────────────────────────────────────────┘
                │  HTTP/HTTPS
                │  (1) Navegación Inertia: HTML en la 1.ª visita,
                │      JSON con cabecera X-Inertia en las siguientes
                │  (2) POST /escanear: multipart/form-data → respuesta JSON
                ▼
┌──────────────────────────────────────────────────────────────────────────┐
│  SERVIDOR WEB + PHP 8.4  (php artisan serve  |  Nginx + PHP-FPM)         │
│                                                                          │
│  LARAVEL 13 — monolito modular                                           │
│                                                                          │
│   Middleware  web → HandleAppearance → HandleInertiaRequests             │
│               → AddLinkHeaders → VerificarCuentaActiva                   │
│               alias 'rol' → VerificarRol  |  throttle:20,1 en escanear   │
│       │                                                                  │
│   Controllers ─ Escaneo │ Tratamiento │ Comparacion │ Usuarios │ Profile  │
│       │                                                                  │
│   FormRequests (validación)      Policies (autorización por registro)    │
│       │                                                                  │
│   Services ─ AnalizadorTallo · HistorialEscaneos · ResumenDano           │
│       │                                                                  │
│   Models (Eloquent) ─ User · Tratamiento · Escaneo · AccesoTratamiento   │
└───┬──────────────────────┬───────────────────────────┬───────────────────┘
    │                      │                           │
    │ Process::run()       │ PDO                       │ Storage (disco "local")
    ▼                      ▼                           ▼
┌─────────────────┐  ┌──────────────────────┐  ┌──────────────────────────┐
│ PYTHON 3.13     │  │ BASE DE DATOS        │  │ ALMACÉN DE IMÁGENES      │
│ python/         │  │                      │  │                          │
│ analizar_       │  │ SQLite (dev/LAN)     │  │ storage/app/private/     │
│ tallo.py        │  │   database/          │  │   escaneos/AAAA/MM/      │
│                 │  │   database.sqlite    │  │     <uuid>.jpg           │
│ OpenCV 4.14     │  │                      │  │     <uuid>-resaltada.jpg │
│ NumPy 2.5       │  │ PostgreSQL/Supabase  │  │                          │
│                 │  │   (previsto, §2.5)   │  │ PRIVADO: se sirve solo   │
│ stdout = JSON   │  │                      │  │ por EscaneoController::  │
│ exit 0 / 2 / !0 │  │ Tablas: usuarios,    │  │ imagen() tras Gate       │
└─────────────────┘  │ tratamientos,        │  └──────────────────────────┘
                     │ escaneos, accesos_   │
                     │ tratamiento, avances,│
                     │ sessions, cache,     │
                     │ jobs, passkeys       │
                     └──────────────────────┘
```

### Flujo completo de un escaneo (camino crítico del sistema)

```
 1. El usuario toma o importa la foto         resources/js/pages/escanear.tsx
 2. El navegador la reduce antes de subirla   lib/reducir-imagen.ts
 3. POST /escanear  (multipart, CSRF, throttle 20/min)
 4. Validación                                AnalizarTalloRequest
 5. Autorización del tratamiento destino      Gate::authorize('view', $tratamiento)
 6. Análisis                                  AnalizadorTallo::analizar()
       └─> Process::run([python, analizar_tallo.py, <ruta temporal>])
             ├─ exit 0 → JSON con porcentaje, áreas e imagen resaltada (base64)
             ├─ exit 2 → JSON {"error": "..."} → HTTP 422 con mensaje para el usuario
             └─ otro   → Log::error + HTTP 503 "No se pudo analizar la imagen"
 7. Clasificación en la escala 0–5            config/escala.php → niveles
 8. Persistencia atómica (DB::transaction)    HistorialEscaneos::guardar()
       ├─ guarda foto original y resaltada en el disco privado
       ├─ crea el Escaneo (y el Tratamiento, si es el primero)
       └─ si la BD falla, borra las imágenes para no dejar huérfanos
 9. Respuesta JSON al navegador, que muestra el porcentaje y el nivel
```

## 1.2 Patrón arquitectónico y separación de responsabilidades

**Patrón: monolito modular con interfaz SPA acoplada por Inertia** (_server-driven SPA_). No es una API REST con cliente desacoplado: el servidor decide qué componente React renderizar y le entrega sus `props`. Se eligió a propósito —sistema de uso interno, con un único cliente— porque evita mantener esquema de API, tokens y versionado para un solo consumidor.

Capas y responsabilidad de cada una:

| Capa          | Carpeta                                         | Responsabilidad                                                         | Qué **no** hace                                |
| ------------- | ----------------------------------------------- | ----------------------------------------------------------------------- | ---------------------------------------------- |
| Presentación  | `resources/js/pages`, `resources/js/components` | Render, cámara, validación de forma, retroalimentación                  | No decide permisos (solo oculta opciones)      |
| Rutas         | `routes/web.php`, `routes/settings.php`         | Declarar URL, nombre, middleware y rol exigido                          | No contiene lógica                             |
| Middleware    | `app/Http/Middleware`                           | Sesión viva, cuenta activa, rol por sección, props compartidas          | No autoriza registros concretos                |
| Validación    | `app/Http/Requests`                             | Forma y tipo de los datos de entrada, mensajes en español               | No consulta permisos de registro               |
| Autorización  | `app/Policies`                                  | ¿Este usuario puede tocar **este** tratamiento o escaneo?               | No valida datos                                |
| Controladores | `app/Http/Controllers`                          | Orquestar: validar → autorizar → llamar servicios → responder           | No contiene reglas de negocio ni SQL complejo  |
| Servicios     | `app/Services`                                  | Reglas de negocio: análisis, persistencia de imágenes, estadística      | No conoce HTTP ni `Request`                    |
| Modelos       | `app/Models`                                    | Esquema, relaciones, _scopes_ de visibilidad, _casts_                   | No formatea para la vista, salvo `paraVista()` |
| Soporte       | `app/Support`, `app/Enums`, `app/Concerns`      | Utilidades transversales (rangos de fecha, roles, reglas reutilizables) | —                                              |
| Análisis      | `python/`                                       | Visión por computadora pura, sin estado                                 | No toca la base de datos ni la sesión          |

Dos consecuencias prácticas del diseño:

- **La seguridad no depende del frontend.** `use-menu-principal.ts` oculta opciones del menú por comodidad, pero cada ruta lleva su `middleware('rol:...')` y cada registro pasa por una Policy. Quien escriba la URL a mano recibe 403.
- **El análisis es reemplazable.** `AnalizadorTallo` es la única clase PHP que sabe que existe Python. Cambiar el algoritmo (o moverlo a un servicio aparte) solo afecta a esa clase y a `config/escala.php`.

## 1.3 Flujo de autenticación, autorización y seguridad

### Autenticación

- **Mecanismo:** sesiones de servidor con cookie (`laravel_session`), **no JWT**. Driver de sesión `database` (tabla `sessions`), con `SESSION_ENCRYPT=true` y `SESSION_LIFETIME=120` minutos.
- **Paquete:** Laravel Fortify v1.37.2; las vistas las renderiza Inertia (`FortifyServiceProvider::configureViews`).
- **Contraseñas:** hash **bcrypt** con `BCRYPT_ROUNDS=13` (4 en pruebas, por velocidad). Re-hash automático al iniciar sesión si cambian los _rounds_ (`Hash::needsRehash`).
- **Lógica propia de login** (`FortifyServiceProvider::configurarAutenticacion`):
    1. Busca el usuario por correo y compara la contraseña con `Hash::check`.
    2. Si falla, devuelve `null` y Fortify responde el mensaje genérico de credenciales inválidas (no revela si el correo existe).
    3. **Solo después** revisa `activo`; si la cuenta está desactivada lanza un error de validación con `VerificarCuentaActiva::MENSAJE`. El orden es deliberado: evita enumerar correos registrados.
- **Registro público: deshabilitado.** Las cuentas las crea el Jefe de laboratorio (§5.3, módulo Usuarios). Prueba: `tests/Feature/Auth/RegistroDeshabilitadoTest.php`.
- **Recuperación por correo: deshabilitada** (decisión del 13/11/2026, comentada en `config/fortify.php`). El Jefe asigna una contraseña nueva desde el CRUD; las pruebas de _reset_ se saltan solas (`skipUnlessFortifyHas`).
- **Factores adicionales habilitados:**
    - **2FA TOTP** (`Features::twoFactorAuthentication` con `confirm` y `confirmPassword`): códigos de recuperación y QR; pantalla `auth/two-factor-challenge`.
    - **Passkeys / WebAuthn** (`Features::passkeys` con `confirmPassword`): tabla `passkeys`, inicio de sesión sin contraseña.

### Autorización (RBAC + Policies)

Tres niveles, de lo general a lo particular:

| Nivel                | Mecanismo                                                | Ejemplo                                                                                |
| -------------------- | -------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| 1. Sesión y cuenta   | Middleware `auth`, `verified`, `VerificarCuentaActiva`   | Un usuario desactivado en caliente pierde la sesión en su siguiente petición           |
| 2. Rol por sección   | Alias `rol` → `VerificarRol`                             | `Route::middleware('rol:laboratorista,jefe_laboratorio')` en el prefijo `laboratorio/` |
| 3. Registro concreto | `TratamientoPolicy`, `EscaneoPolicy` + `Gate::authorize` | Un laboratorista no abre el tratamiento de otro, aunque la sección le corresponda      |

Reglas de visibilidad de datos, implementadas una sola vez en `Tratamiento::scopeVisiblesPara()` y reflejadas en la Policy:

- **Jefe de laboratorio:** todos los tratamientos.
- **Laboratorista:** los propios (`usuario_id`) **más** aquellos con un registro vigente en `accesos_tratamiento` (`expira_at > now()`).
- **Productor:** ninguno (`whereRaw('1 = 0')`); no accede al módulo de laboratorio.

Matriz de permisos sobre un tratamiento:

| Acción          | Jefe                 | Laboratorista dueño  | Laboratorista invitado (acceso vigente) | Productor |
| --------------- | -------------------- | -------------------- | --------------------------------------- | --------- |
| Ver             | Sí                   | Sí                   | Sí                                      | No        |
| Crear           | Sí                   | Sí                   | —                                       | No        |
| Agregar escaneo | Sí (si está abierto) | Sí (si está abierto) | Sí (si está abierto)                    | No        |
| Editar la ficha | Sí                   | Sí                   | **No**                                  | No        |
| Eliminar        | Sí                   | Sí                   | **No**                                  | No        |

### Otras medidas de seguridad presentes en el código

| Medida                                         | Dónde                                 | Detalle                                                                                                                                                           |
| ---------------------------------------------- | ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| CSRF                                           | Middleware `web`                      | Token en toda petición con estado; un token vencido da **419**                                                                                                    |
| Cookies cifradas                               | `bootstrap/app.php`                   | Excepto `appearance` y `sidebar_state` (preferencias de interfaz)                                                                                                 |
| Límite de intentos de login                    | `FortifyServiceProvider`              | 5 por minuto por `correo                                                                                                                                          | IP` |
| Límite de 2FA                                  | ídem                                  | 5 por minuto por sesión de login                                                                                                                                  |
| Límite de passkeys                             | ídem                                  | 10 por minuto                                                                                                                                                     |
| Límite de análisis                             | `routes/web.php`                      | `throttle:20,1` — 20 análisis por minuto; cada uno lanza un proceso Python                                                                                        |
| Imágenes privadas                              | disco `local` → `storage/app/private` | **Sin** URL pública: se sirven por `EscaneoController::imagen()` tras `Gate::authorize('view', $escaneo)`, con `Cache-Control: private, max-age=86400`            |
| Validación del contenido real del archivo      | `AnalizarTalloRequest`                | `mimes:jpg,jpeg,png,webp` inspecciona el archivo, no la extensión; máximo 10 MB (`escala.max_kb`)                                                                 |
| Datos mínimos al cliente                       | `HandleInertiaRequests::share`        | Solo `id`, `name`, `email`, `rol` y su etiqueta; nunca hashes ni secretos 2FA (`#[Hidden]` en el modelo)                                                          |
| Comandos destructivos bloqueados en producción | `AppServiceProvider`                  | `DB::prohibitDestructiveCommands(app()->isProduction())`: `migrate:fresh` no corre en producción                                                                  |
| Política de contraseñas en producción          | `AppServiceProvider`                  | Mínimo 12 caracteres, mayúsculas y minúsculas, números, símbolos y contraste contra filtraciones (`uncompromised()`). En local no se exige, para agilizar pruebas |
| Integridad del historial                       | Migraciones                           | `escaneos.usuario_id` y `tratamientos.usuario_id` son `RESTRICT`: un usuario con historial no se puede borrar, se desactiva                                       |

## 1.4 Integración con servicios y APIs de terceros

**El sistema no consume ninguna API de terceros por red.** No hay pasarelas de pago, almacenamiento en la nube, mapas ni analítica externa. Es intencional: el requisito del cliente es costo de operación cero.

Las únicas integraciones son:

| Integración               | Tipo                       | Cómo se invoca                                                                                                                                                      | Falla si…                                                                               |
| ------------------------- | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| **Python + OpenCV**       | Proceso local, no red      | `Process::timeout(60)->run([intérprete, script, imagen])`; contrato por **stdout en JSON** y **código de salida** (0 éxito, 2 foto no válida, otro = error interno) | No existe `python/.venv`, falta OpenCV, o el proceso excede `ESCALA_TIMEOUT` → HTTP 503 |
| **Correo**                | SMTP                       | `MAIL_MAILER=log`: **no se envía correo**. Al no haber recuperación de contraseña, no hay dependencia real                                                          | —                                                                                       |
| **Supabase (PostgreSQL)** | Base de datos administrada | PDO `pgsql` por _Session Pooler_. **Configurado pero comentado en `.env`**; el entorno vigente usa SQLite                                                           | Falta la extensión `pdo_pgsql` en el PHP que ejecuta la app (§6.3)                      |
| **Render**                | Hosting                    | **Previsto, no implementado** (§2.5)                                                                                                                                | —                                                                                       |
| **GitHub Actions**        | CI                         | `.github/workflows/tests.yml`; corre en _pull request_ y en _push_ a `main`                                                                                         | —                                                                                       |

Las fuentes tipográficas (Figtree) se sirven desde el propio _build_ de Vite, no desde Google Fonts: la aplicación funciona **sin internet** en la red local del laboratorio.

---

# 2. Requisitos e instalación (despliegue)

## 2.1 Prerrequisitos de hardware y software base

### Hardware

| Recurso | Mínimo                                              | Recomendado para producción         | Por qué                                                                                                        |
| ------- | --------------------------------------------------- | ----------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| CPU     | 2 núcleos                                           | 4 núcleos                           | Cada escaneo lanza un proceso Python con OpenCV; el límite es `throttle:20,1` por minuto                       |
| RAM     | 2 GB                                                | 4 GB o más                          | OpenCV carga la imagen reducida a 1280 px de lado mayor; varios análisis simultáneos suman                     |
| Disco   | 3 GB (código + `vendor` + `node_modules` + `.venv`) | 10 GB o más                         | Cada escaneo guarda **dos** imágenes (original y resaltada). Estimar de 0.3 a 3 MB por escaneo según la cámara |
| Red     | —                                                   | LAN del laboratorio o HTTPS público | Para la cámara del navegador, los navegadores exigen `localhost` o **HTTPS** (§6.3)                            |

### Software base

| Software                     | Versión exigida                                                                                                                                  | Verificación       |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------ |
| PHP (CLI y del servidor web) | **8.4.x**                                                                                                                                        | `php -v`           |
| Extensiones PHP              | `pdo_sqlite`, `mbstring`, `openssl`, `fileinfo`, `ctype`, `json`, `tokenizer`, `curl`, `zip`. **`pdo_pgsql` solo si se usa Supabase/PostgreSQL** | `php -m`           |
| Composer                     | 2.x                                                                                                                                              | `composer -V`      |
| Node.js                      | **22 LTS o superior** (dev usa 24.15.0, CI usa 22)                                                                                               | `node -v`          |
| npm                          | 10 o superior (dev usa 11.12.1)                                                                                                                  | `npm -v`           |
| Python                       | **3.11 – 3.13** (dev y CI usan 3.13)                                                                                                             | `python --version` |
| Git                          | 2.40 o superior                                                                                                                                  | `git --version`    |
| Sistemas operativos probados | Windows 11 (Laravel Herd), Ubuntu 22.04/24.04 (CI)                                                                                               | —                  |

> **Nota de entorno en Windows (importante).** En este proyecto conviven dos instalaciones de PHP: la de **Laravel Herd** (la que debe usarse, incluye `pdo_pgsql`) y una _Herd Lite_ que suele quedar primero en el `PATH` de Git Bash y **no** trae `pdo_pgsql`. Ejecutar los comandos de Artisan y Composer desde **PowerShell** (o verificar con `php -m`) evita errores de conexión a PostgreSQL. Ver §6.3.

## 2.2 Clonación del repositorio y estructura de ramas (Git)

```bash
git clone https://github.com/leafarsize/laravel-login.git
cd laravel-login
git checkout dev
```

### Estructura de ramas

| Rama                   | Propósito                                                                      | Reglas                                                                                       |
| ---------------------- | ------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| `main`                 | Versión estable, la que se entrega o despliega                                 | Solo recibe _merge_ desde `dev` mediante _pull request_. La CI corre en cada _push_          |
| `dev`                  | **Rama por defecto** (`origin/HEAD → dev`). Integración del trabajo del equipo | Destino de todos los _pull request_ de funcionalidad                                         |
| `feature/<nombre>`     | Funcionalidad nueva                                                            | Ej. `feature/CRUD-Usuarios`, `feature/graficas-promedio-desviacion`, `feature/analizartallo` |
| `improvement/<nombre>` | Mejora de algo existente                                                       | Ej. `improvement/editar-eliminar-tratamiento`                                                |
| `fix/<nombre>`         | Corrección                                                                     | Ej. `fix/ci`                                                                                 |
| `revert/<nombre>`      | Reversión de un cambio                                                         | Ej. `revert/rediseno-moviles`                                                                |
| `dependabot/**`        | Actualizaciones automáticas de GitHub Actions                                  | Configuradas en `.github/dependabot.yml`, semanales                                          |

Revisión de código: `.github/CODEOWNERS` asigna a `@leafarsize` como revisor de todo el repositorio, así que todo _pull request_ pide su revisión.

Flujo de trabajo esperado:

```bash
git checkout dev && git pull
git checkout -b feature/mi-funcionalidad
# ...trabajo, commits...
git push -u origin feature/mi-funcionalidad
# Abrir pull request hacia dev; esperar que pase la CI (composer ci:check)
```

## 2.3 Configuración de variables de entorno (.env)

Copiar la plantilla y generar la llave de aplicación:

```bash
cp .env.example .env          # Windows PowerShell: Copy-Item .env.example .env
php artisan key:generate
```

**Nunca** se versiona `.env` ni se escriben credenciales reales en este manual. Los valores de abajo son ejemplos.

### Aplicación

| Variable              | Descripción                                                                                    | Valor de ejemplo        |
| --------------------- | ---------------------------------------------------------------------------------------------- | ----------------------- |
| `APP_NAME`            | Nombre que se muestra en la interfaz y en el título del navegador                              | `"Proyecto Escala"`     |
| `APP_ENV`             | Entorno. `production` activa la política de contraseñas fuerte y bloquea comandos destructivos | `local` / `production`  |
| `APP_KEY`             | Llave de cifrado (sesiones y cookies). La genera `key:generate`                                | `base64:xxxxxxxx...`    |
| `APP_DEBUG`           | Pantalla de errores detallada. **`false` en producción**                                       | `true` / `false`        |
| `APP_URL`             | URL base; la usan Vite y las rutas absolutas                                                   | `http://localhost:8000` |
| `APP_LOCALE`          | Idioma de los mensajes de Laravel                                                              | `es`                    |
| `APP_FALLBACK_LOCALE` | Idioma de respaldo                                                                             | `en`                    |
| `BCRYPT_ROUNDS`       | Costo del hash de contraseña                                                                   | `13`                    |

### Base de datos

| Variable        | Descripción                                                                               | Valor de ejemplo                      |
| --------------- | ----------------------------------------------------------------------------------------- | ------------------------------------- |
| `DB_CONNECTION` | Motor. `sqlite` (vigente) o `pgsql` (Supabase)                                            | `sqlite`                              |
| `DB_HOST`       | Solo con `pgsql`. Host del _Session Pooler_ de Supabase                                   | `aws-0-us-east-1.pooler.supabase.com` |
| `DB_PORT`       | Solo con `pgsql`                                                                          | `5432`                                |
| `DB_DATABASE`   | Con `sqlite` se omite y usa `database/database.sqlite`; con `pgsql`, el nombre de la base | `postgres`                            |
| `DB_USERNAME`   | Solo con `pgsql`                                                                          | `postgres.<referencia-del-proyecto>`  |
| `DB_PASSWORD`   | Solo con `pgsql`. **Secreto**                                                             | `••••••••`                            |

### Sesión, caché y colas

| Variable                | Descripción                                                           | Valor de ejemplo |
| ----------------------- | --------------------------------------------------------------------- | ---------------- |
| `SESSION_DRIVER`        | Dónde se guardan las sesiones                                         | `database`       |
| `SESSION_LIFETIME`      | Minutos de inactividad antes de cerrar sesión                         | `120`            |
| `SESSION_ENCRYPT`       | Cifrar el contenido de la sesión                                      | `true`           |
| `SESSION_SECURE_COOKIE` | Cookie solo por HTTPS. Activar en producción                          | `true`           |
| `SESSION_SAME_SITE`     | Política SameSite                                                     | `lax`            |
| `CACHE_STORE`           | Almacén de caché (también lo usa el _rate limiter_)                   | `database`       |
| `QUEUE_CONNECTION`      | Conexión de colas (hoy no hay trabajos en cola)                       | `database`       |
| `FILESYSTEM_DISK`       | Disco por defecto. Las imágenes usan siempre el disco privado `local` | `local`          |

### Registro (logs)

| Variable      | Descripción                                                              | Valor de ejemplo |
| ------------- | ------------------------------------------------------------------------ | ---------------- |
| `LOG_CHANNEL` | Canal principal                                                          | `stack`          |
| `LOG_STACK`   | Canal dentro del _stack_: `single` escribe en `storage/logs/laravel.log` | `single`         |
| `LOG_LEVEL`   | Nivel mínimo. En producción conviene `warning` o `error`                 | `debug`          |

### Análisis de imagen (específicas del proyecto)

| Variable         | Descripción                                                                                            | Valor de ejemplo                                                  |
| ---------------- | ------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| `ESCALA_PYTHON`  | Ruta del intérprete de Python. Si se omite, usa `python/.venv` y, si no existe, el `python` del `PATH` | `C:\proyeto-escala\laravel-login\python\.venv\Scripts\python.exe` |
| `ESCALA_TIMEOUT` | Segundos máximos por análisis antes de abortar                                                         | `60`                                                              |

### Datos de prueba y frontend

| Variable        | Descripción                                                                                                                                 | Valor de ejemplo     |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- |
| `SEED_PASSWORD` | Contraseña que `UsuariosSeeder` asigna a las cuentas de prueba. **Obligatoria, mínimo 12 caracteres**; sin ella el seeder falla a propósito | `ContraseñaDemo2026` |
| `VITE_APP_NAME` | Nombre expuesto al frontend                                                                                                                 | `"${APP_NAME}"`      |
| `MAIL_MAILER`   | Transporte de correo; `log` no envía nada                                                                                                   | `log`                |

### Valores que deben cambiar al pasar a producción

| Variable                | Local                   | Producción                                |
| ----------------------- | ----------------------- | ----------------------------------------- |
| `APP_ENV`               | `local`                 | `production`                              |
| `APP_DEBUG`             | `true`                  | **`false`**                               |
| `APP_URL`               | `http://localhost:8000` | URL pública con HTTPS                     |
| `SESSION_SECURE_COOKIE` | (vacío)                 | `true`                                    |
| `LOG_LEVEL`             | `debug`                 | `warning`                                 |
| `SEED_PASSWORD`         | definida                | **vacía** (no sembrar usuarios de prueba) |

## 2.4 Instalación de dependencias y compilación (build)

Los pasos están pensados para una máquina limpia con los prerrequisitos de §2.1 ya instalados.

### Instalación completa, paso a paso

```bash
# 1. Dependencias de PHP
composer install

# 2. Entorno y llave
cp .env.example .env
php artisan key:generate

# 3. Entorno virtual de Python y dependencias de visión por computadora
python -m venv python/.venv
# Windows:
python\.venv\Scripts\pip install -r python/requirements.txt
# Linux / macOS:
python/.venv/bin/pip install -r python/requirements.txt

# 4. Base de datos (SQLite): crear el archivo y migrar
#    Windows PowerShell:
if (-not (Test-Path database\database.sqlite)) { New-Item -ItemType File database\database.sqlite }
#    Linux / macOS:
touch database/database.sqlite
php artisan migrate

# 5. Usuarios de prueba (requiere SEED_PASSWORD en .env). Omitir en producción
php artisan db:seed

# 6. Dependencias del frontend y compilación
npm install
npm run build
```

### Atajo: el script `composer setup`

`composer.json` define un script que agrupa los pasos 1, 2, 4 y 6 (**no** crea el entorno de Python ni siembra usuarios):

```bash
composer setup
# = composer install
#   copiar .env.example si no existe
#   php artisan key:generate
#   php artisan migrate --force
#   npm install
#   npm run build
```

### Ejecución

| Objetivo                            | Comando                                        | Qué hace                                                                                       |
| ----------------------------------- | ---------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Desarrollo (todo junto)             | `composer run dev`                             | `php artisan dev`: levanta el servidor PHP, el _dev server_ de Vite con HMR y el visor de logs |
| Solo servidor PHP                   | `php artisan serve`                            | Sirve en `http://127.0.0.1:8000`                                                               |
| Acceso desde la LAN del laboratorio | `php artisan serve --host=0.0.0.0 --port=8000` | Permite entrar desde celulares de la misma red mediante `http://<IP-del-equipo>:8000`          |
| Producción (assets)                 | `npm run build`                                | Genera `public/build`. **Obligatorio**: sin esto la interfaz no carga                          |
| Optimización en producción          | `php artisan optimize`                         | Cachea configuración, rutas y vistas. Revertir con `php artisan optimize:clear`                |

> En Windows, `composer run dev` debe correrse desde PowerShell con el PHP de Herd (§2.1).

### Comandos de calidad

| Comando                               | Qué hace                                                                                |
| ------------------------------------- | --------------------------------------------------------------------------------------- |
| `composer lint`                       | Formatea el código PHP con Pint (preset `laravel`)                                      |
| `composer lint:check`                 | Verifica el formato sin modificar (lo que corre la CI)                                  |
| `composer types:check`                | Análisis estático con PHPStan/Larastan, `level: 7`                                      |
| `npm run check` / `npm run check:fix` | Linter y formato del frontend (`vite-plus`)                                             |
| `npm run types:check`                 | `tsc --noEmit`: tipos de TypeScript                                                     |
| `composer test`                       | Limpia config, revisa formato, tipos y corre PHPUnit                                    |
| `composer ci:check`                   | Lo que ejecuta GitHub Actions: `npm run check`, `npm run types:check` y `composer test` |

## 2.5 Despliegue mediante contenedores (Docker) — estado real

**No implementado.** El repositorio **no contiene** `Dockerfile`, `docker-compose.yml`, `render.yaml` ni `Procfile`, y el sistema **no está desplegado** en ningún servidor público a la fecha de este manual. Las formas de ejecución verificadas son:

| Modo                                           | Estado                 | Cómo                                                                                                                                                                                                                                                                   |
| ---------------------------------------------- | ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Local, un equipo                               | **Funcionando**        | §2.4, `composer run dev`                                                                                                                                                                                                                                               |
| LAN / VLAN del laboratorio con SQLite          | **Probado**            | `php artisan serve --host=0.0.0.0`; los celulares entran por la IP del equipo. Requiere abrir el puerto en el _firewall_ de Windows                                                                                                                                    |
| Render (plan gratuito) + Supabase (PostgreSQL) | **Planeado, no hecho** | Pendiente: `Dockerfile` (PHP 8.4 + Nginx + build de Vite + Python con OpenCV), _Web Service_ en Render, `DB_CONNECTION=pgsql` apuntando al _Session Pooler_, `php artisan migrate --force` en el despliegue y un _keep-alive_ para el adormecimiento del plan gratuito |

Restricciones conocidas de ese despliegue previsto, que deben resolverse antes de intentarlo:

1. **La imagen necesita Python y OpenCV**, no solo PHP: el análisis es un proceso hijo. Una imagen base de PHP "a secas" no sirve.
2. **El disco de Render es efímero** en el plan gratuito: las imágenes de `storage/app/private` se perderían en cada redespliegue. Habría que montar un disco persistente o mover las imágenes a almacenamiento de objetos (hay un disco `s3` ya configurado en `config/filesystems.php`, sin usar).
3. **La cámara del navegador exige HTTPS**; Render lo provee, la LAN por IP no (§6.3).

Mientras eso no exista, la demostración al cliente se hace en la LAN del laboratorio con SQLite.

## 2.6 Pruebas de verificación y salud del sistema (health check)

### Endpoint de salud

| Endpoint | Método | Respuesta esperada                                                                                                                                                                         |
| -------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/up`    | `GET`  | **200** con la página de estado de Laravel. Es el _health check_ configurado en `bootstrap/app.php` (`health: '/up'`). Devuelve 200 solo si la aplicación arranca y la configuración carga |

```bash
curl -i http://localhost:8000/up
```

### Suite automatizada

```bash
php artisan test
```

**Resultado real del 29/11/2026** (ejecución completa, 94 s):

| Métrica         | Valor                                                                                |
| --------------- | ------------------------------------------------------------------------------------ |
| Pruebas totales | **115**                                                                              |
| Aprobadas       | **108**                                                                              |
| Aserciones      | 502                                                                                  |
| Falladas        | **2**                                                                                |
| Omitidas        | 5 (pruebas de recuperación de contraseña: la función está deshabilitada a propósito) |

Las **2 pruebas que fallan son pruebas desactualizadas, no defectos de la aplicación** —quedaron escritas contra una versión anterior de la interfaz—:

| Prueba                                                                    | Por qué falla                                                                                                                                             | Corrección propuesta                                                          |
| ------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `TratamientosTest::test_el_historial_lista_tratamientos_con_su_evolucion` | Espera la prop `porcentaje_inicial`, que el historial ya no envía: ahora manda `promedio` y `desviacion`                                                  | Actualizar la aserción a las props actuales de `TratamientoController::index` |
| `UsuariosTest::test_el_login_ya_no_ofrece_recuperar_la_contrasena`        | Afirma que el HTML del login contiene el texto "Iniciar sesión", pero la pantalla la renderiza React en el cliente: ese texto no viaja en el HTML inicial | Verificar sobre las props de Inertia (`assertInertia`) y no sobre el HTML     |

Dejarlas en rojo mantiene la CI fallando en cada _pull request_, así que conviene arreglarlas antes de la entrega.

### Lista de verificación manual tras una instalación

| #   | Comprobación                                 | Resultado esperado                                                                                 |
| --- | -------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| 1   | `php artisan about`                          | Muestra entorno, versión y conexión de base de datos                                               |
| 2   | `curl http://localhost:8000/up`              | 200                                                                                                |
| 3   | Abrir `/` sin sesión                         | Redirige a `/login`                                                                                |
| 4   | Iniciar sesión con `inactivo@escala.test`    | Rechaza con "Tu cuenta está desactivada…"                                                          |
| 5   | Iniciar sesión como laboratorista            | Llega a `/dashboard` con el menú: Inicio, Escanear tallo, Tratamientos, Comparar                   |
| 6   | Como laboratorista, abrir `/jefe/usuarios`   | **403**                                                                                            |
| 7   | Prueba directa del motor de análisis         | `python/.venv/Scripts/python python/analizar_tallo.py <foto.jpg>` imprime un JSON con `porcentaje` |
| 8   | Escanear una foto de tallo desde `/escanear` | Devuelve porcentaje, nivel 0–5 e imagen con las lesiones marcadas en rojo                          |
| 9   | Exportar desde `/laboratorio/tratamientos`   | Descarga un CSV que Excel abre con los acentos correctos                                           |

---

# 3. Anatomía del código fuente (mantenibilidad)

## 3.1 Árbol de directorios del frontend

```
resources/
├── css/
│   └── app.css ..................... Tailwind 4 + tokens de tema (claro/oscuro)
├── views/
│   └── app.blade.php ............... Única plantilla Blade: raíz de Inertia
└── js/
    ├── app.tsx ..................... Punto de entrada: crea la app de Inertia
    │
    ├── pages/ ...................... UNA CARPETA = UNA PANTALLA. El controlador
    │   │                             elige el archivo con Inertia::render('ruta')
    │   ├── dashboard.tsx ........... Inicio, con accesos por rol
    │   ├── escanear.tsx ............ Cámara/importación + resultado del análisis
    │   ├── auth/
    │   │   ├── login.tsx
    │   │   ├── two-factor-challenge.tsx
    │   │   └── confirm-password.tsx
    │   ├── laboratorio/
    │   │   ├── comparar.tsx ........ Gráfica de comparación entre tratamientos
    │   │   └── tratamientos/
    │   │       ├── index.tsx ....... Historial con filtros y paginación
    │   │       └── show.tsx ........ Detalle: todos los tallos de un tratamiento
    │   ├── jefe/usuarios/
    │   │   ├── index.tsx ........... CRUD de usuarios
    │   │   └── crear.tsx
    │   ├── productor/
    │   │   └── resultados.tsx ...... Marcador de posición (§3.4.8)
    │   └── settings/
    │       ├── profile.tsx ......... Perfil, 2FA y passkeys
    │       └── appearance.tsx ...... Tema claro/oscuro/sistema
    │
    ├── components/ ................. Componentes propios del dominio
    │   ├── visor-camara.tsx ........ Captura con getUserMedia
    │   ├── editor-mascara.tsx ...... Corrección manual de la máscara de daño
    │   ├── escaneo-detalle.tsx ..... Ficha de un escaneo con sus dos imágenes
    │   ├── comparacion-barras.tsx .. Barras con desviación estándar
    │   ├── combobox-tratamiento.tsx  Selector del tratamiento destino
    │   ├── filtro-fechas.tsx ....... Rango desde/hasta (pareja de RangoFechas.php)
    │   ├── asistente-guia.tsx ...... Guía de usuario automática en pantalla
    │   ├── app-sidebar.tsx, app-header.tsx, nav-*.tsx ... Armazón de navegación
    │   └── ui/ ..................... shadcn/ui sobre Radix (button, dialog, select…)
    │                                 NO editar sin necesidad: es código generado
    │
    ├── layouts/ .................... Armazones reutilizables
    │   ├── app-layout.tsx .......... Interfaz con sesión (barra lateral o cabecera)
    │   ├── auth-layout.tsx ......... Pantallas sin sesión
    │   └── settings/layout.tsx
    │
    ├── hooks/ ...................... Lógica de React reutilizable
    │   ├── use-menu-principal.ts ... Opciones del menú según el rol
    │   ├── use-flash-toast.ts ...... Muestra los toasts que manda Inertia::flash
    │   ├── use-appearance.tsx ...... Tema claro/oscuro
    │   └── use-two-factor-auth.ts
    │
    ├── lib/ ........................ Utilidades sin React
    │   ├── reducir-imagen.ts ....... Reduce la foto en el navegador antes de subirla
    │   ├── guia-pasos.ts ........... Guion de la guía automática
    │   ├── sonidos.ts
    │   └── utils.ts ................ cn() para combinar clases de Tailwind
    │
    ├── types/ ...................... Tipos compartidos (auth, navegación, UI)
    │
    ├── routes/     ┐ GENERADOS POR WAYFINDER. No editar a mano:
    ├── actions/    │ se regeneran al compilar a partir de routes/*.php.
    └── wayfinder/  ┘ Dan URLs y tipos con autocompletado en TypeScript
```

**Regla clave:** `resources/js/routes`, `resources/js/actions` y `resources/js/wayfinder` son **código generado** por Laravel Wayfinder. Si se agrega una ruta en PHP, se regeneran al compilar (`npm run dev` o `npm run build`); editarlas a mano se pierde.

## 3.2 Árbol de directorios del backend

```
app/
├── Enums/
│   └── Rol.php ..................... laboratorista | productor | jefe_laboratorio
│                                     + etiqueta() para la interfaz
├── Http/
│   ├── Controllers/
│   │   ├── EscaneoController.php ... Pantalla de escaneo, análisis, borrado,
│   │   │                             y servicio privado de imágenes
│   │   ├── TratamientoController.php Historial, detalle, edición, borrado y
│   │   │                             exportación CSV (global y por tratamiento)
│   │   ├── ComparacionController.php Comparación entre tratamientos + CSV
│   │   ├── UsuariosController.php .. CRUD de usuarios (solo Jefe)
│   │   └── Settings/ProfileController.php
│   ├── Middleware/
│   │   ├── VerificarRol.php ........ Alias 'rol': 403 si el rol no corresponde
│   │   ├── VerificarCuentaActiva.php Cierra la sesión de una cuenta desactivada
│   │   ├── HandleInertiaRequests.php Props compartidas (usuario y rol)
│   │   └── HandleAppearance.php .... Tema desde cookie
│   └── Requests/ ................... Validación + mensajes en español
│       ├── AnalizarTalloRequest.php
│       ├── ActualizarTratamientoRequest.php
│       ├── GuardarUsuarioRequest.php
│       ├── ActualizarUsuarioRequest.php
│       └── Settings/ProfileUpdateRequest.php
├── Models/
│   ├── User.php .................... Tabla 'usuarios'; cast de rol a enum
│   ├── Tratamiento.php ............. Ensayo; scopeVisiblesPara(), duracionDias()
│   ├── Escaneo.php ................. Medición de un tallo; paraVista()
│   └── AccesoTratamiento.php ....... Acceso temporal de un invitado
├── Policies/
│   ├── TratamientoPolicy.php ....... view/create/agregarEscaneo/update/delete
│   └── EscaneoPolicy.php ........... view/delete
├── Services/ ....................... REGLAS DE NEGOCIO (§3.4)
│   ├── AnalizadorTallo.php ......... Ejecuta Python y clasifica en la escala 0–5
│   ├── HistorialEscaneos.php ....... Guarda/borra imágenes y escaneos de forma atómica
│   └── ResumenDano.php ............. Promedio y desviación estándar muestral
├── Support/
│   └── RangoFechas.php ............. Filtro desde/hasta saneado
├── Concerns/ ....................... Traits de reglas de validación reutilizables
├── Actions/Fortify/ResetUserPassword.php
├── Exceptions/FotoNoValida.php ..... Problema de la foto que el usuario puede corregir
├── Providers/
│   ├── AppServiceProvider.php ...... Defaults: CarbonImmutable, política de contraseñas,
│   │                                 bloqueo de comandos destructivos, TEMP en Windows
│   └── FortifyServiceProvider.php .. Login propio, vistas Inertia, límites de intentos
└── Console/Commands/InstallFeaturesCommand.php

bootstrap/app.php ................... Rutas, middleware, alias 'rol', health '/up'
routes/
├── web.php ......................... TODAS las rutas de la aplicación, agrupadas por rol
├── settings.php .................... Perfil y apariencia
└── console.php
config/
├── escala.php ...................... CONFIGURACIÓN DEL DOMINIO (§3.4.3)
├── fortify.php ..................... Funciones de autenticación habilitadas
└── (app, auth, cache, database, filesystems, inertia, logging, mail, queue, session)
database/
├── migrations/ ..................... 16 migraciones (§4.3)
├── seeders/ ........................ DatabaseSeeder → UsuariosSeeder
└── factories/ ...................... UserFactory, TratamientoFactory, EscaneoFactory
python/
├── analizar_tallo.py ............... MOTOR DE ANÁLISIS (§3.4.1)
├── requirements.txt ................ opencv-python-headless, numpy
└── evaluacion/ ..................... Validación del método contra las fotos de la tesis
    ├── evaluar.py
    ├── resumen_natalia.csv
    └── README.md
docs/
├── MANUAL_TECNICO.md ............... Este documento
├── modelo-er.dbml .................. Diagrama ER para dbdiagram.io (§4.1)
├── Diagrama de flujo de usuarios (ISO 9241-210).md
└── lesiones3.py .................... Método descartado (Otsu), se conserva como referencia
tests/
├── Feature/ ........................ Pruebas por función (auth, roles, escaneos…)
└── Unit/
storage/
├── app/private/escaneos/AAAA/MM/ ... IMÁGENES (no públicas) — respaldar (§6.1)
└── logs/laravel.log ................ Registro de la aplicación (§6.2)
```

## 3.3 Convenciones de código, estilo y linter

### Herramientas que imponen el estilo

| Ámbito           | Herramienta                                   | Configuración                                                                                          | Comando                                 |
| ---------------- | --------------------------------------------- | ------------------------------------------------------------------------------------------------------ | --------------------------------------- |
| PHP, formato     | Laravel Pint 1.32.1                           | `pint.json` → `{"preset": "laravel"}`                                                                  | `composer lint` / `composer lint:check` |
| PHP, tipos       | Larastan 3.13 (PHPStan)                       | `phpstan.neon`, **`level: 7`**, analiza `app/`, `bootstrap/app.php`, `config/`, `database/`, `routes/` | `composer types:check`                  |
| TypeScript/React | `vite-plus` (linter y formateador integrados) | `package.json`                                                                                         | `npm run check` / `check:fix`           |
| Tipos de TS      | `tsc --noEmit`                                | `tsconfig.json`                                                                                        | `npm run types:check`                   |
| Archivos         | EditorConfig                                  | `.editorconfig`: UTF-8, LF, 4 espacios, nueva línea final, sin espacios al final                       | automático en el editor                 |

La CI (`composer ci:check`) corre las cuatro: **un _pull request_ con el formato o los tipos mal no pasa**.

### Convenciones de nombres

| Elemento                | Convención                                                                                                          | Ejemplo                                                |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| Clases PHP              | `PascalCase`, una por archivo                                                                                       | `AnalizadorTallo`, `VerificarRol`                      |
| Métodos y variables PHP | `camelCase`                                                                                                         | `duracionDias()`, `$porcentaje`                        |
| Constantes              | `MAYÚSCULAS_CON_GUION_BAJO`                                                                                         | `Tratamiento::ABIERTO`, `HistorialEscaneos::DISCO`     |
| Enums                   | Caso en `PascalCase`, valor en `snake_case`                                                                         | `Rol::JefeLaboratorio` → `'jefe_laboratorio'`          |
| Tablas                  | Plural, **en español**, `snake_case`                                                                                | `usuarios`, `tratamientos`, `accesos_tratamiento`      |
| Columnas                | `snake_case`, en español salvo las de Laravel/Fortify (`name`, `email`, `password`, `remember_token`, `created_at`) | `area_tallo_px`, `debe_cambiar_password`               |
| Nombres de ruta         | `modulo.accion` con prefijo de rol                                                                                  | `laboratorio.tratamientos.show`, `jefe.usuarios.index` |
| Archivos React          | `kebab-case.tsx`                                                                                                    | `visor-camara.tsx`, `editor-mascara.tsx`               |
| Componentes React       | `PascalCase` al exportar                                                                                            | `export default function Resultados()`                 |
| Hooks                   | `use-nombre.ts` + `useNombre()`                                                                                     | `use-menu-principal.ts` → `useMenuPrincipal()`         |
| Props de Inertia        | `camelCase` para banderas, `snake_case` cuando vienen de la BD                                                      | `puedeGuardar`, `fecha_inicio`                         |

### Convenciones propias del proyecto (importantes al contribuir)

1. **Dominio en español, framework en inglés.** Las clases, tablas, rutas y mensajes del negocio van en español (`Tratamiento`, `escaneos`, `VerificarRol`); lo que proviene de Laravel o Fortify conserva su nombre original (`User`, `name`, `password`, `profileRules`). No se renombra lo que el framework espera.
2. **Los comentarios explican el _por qué_, no el _qué_.** Es el estilo consistente en todo el repositorio: cada decisión no obvia está justificada en el código (por qué la desviación se calcula en PHP y no en SQL, por qué no se usa Otsu, por qué `Route::get` en lugar de `Route::redirect`). Mantener esa práctica.
3. **La autorización nunca se duplica en el frontend.** El frontend solo oculta; el servidor decide.
4. **Tipado estricto.** `declare` de tipos en firmas y anotaciones PHPDoc con genéricos (`@return BelongsTo<User, $this>`): PHPStan nivel 7 las exige.
5. **Las rutas de TypeScript no se escriben a mano** (Wayfinder, §3.1).
6. **Los umbrales del dominio viven en configuración, no en el código.** Ver §3.4.3.

## 3.4 Explicación de módulos críticos y lógica de negocio

### 3.4.1 Motor de análisis de imagen — `python/analizar_tallo.py`

Es el corazón del sistema y el módulo más delicado. Recibe la ruta de una imagen y devuelve por `stdout` un JSON con el porcentaje de área dañada.

**Contrato con Laravel:**

| Código de salida | Significado                                  | Contenido de stdout                                                                                                |
| ---------------- | -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `0`              | Éxito                                        | `{"porcentaje": 12.34, "area_tallo_px": N, "area_lesion_px": N, "imagen_resaltada": "data:image/jpeg;base64,..."}` |
| `2`              | Foto no válida (el usuario puede corregirla) | `{"error": "La foto está desenfocada..."}`                                                                         |
| otro             | Error interno                                | detalle en `stderr`                                                                                                |

**Algoritmo, en orden:**

1. **Lectura** (`leer_imagen`). Usa `np.fromfile` para soportar rutas con acentos en Windows. Si el PNG trae canal alfa (así vienen las imágenes de referencia de la tesis), lo aprovecha como máscara del tallo; si no, lee en color aplicando la orientación EXIF del celular.
2. **Reducción** a 1280 px de lado mayor (`LADO_MAXIMO`): acota el tiempo de análisis y hace el resultado reproducible.
3. **Segmentación del tallo** (`segmentar_tallo`). Si no hay alfa, estima el **color del fondo con la mediana de la orilla de la foto** y marca como tallo lo que se aleje más de `DISTANCIA_FONDO = 18` en espacio **LAB**. Así funciona con fondo blanco, negro o de cualquier color liso. Cierra y abre morfológicamente, toma el contorno de mayor área y lo rellena (los huecos internos, como la perforación de la inoculación, cuentan como tallo). Erosiona `MARGEN_TALLO = 2` px para no analizar el borde suavizado.
4. **Validación de calidad** (`validar_calidad`), que produce los errores con código 2:

    | Comprobación                                           | Umbral           | Mensaje al usuario                                                     |
    | ------------------------------------------------------ | ---------------- | ---------------------------------------------------------------------- |
    | Área del tallo < 3 % de la foto                        | `AREA_TALLO_MIN` | "No se detectó el tallo, toma la foto de nuevo."                       |
    | Área del tallo > 97 %                                  | `AREA_TALLO_MAX` | "No se pudo separar el tallo del fondo. Colócalo sobre un fondo liso." |
    | Brillo medio dentro del tallo < 50                     | `BRILLO_MINIMO`  | "La foto está muy oscura…"                                             |
    | Varianza del Laplaciano en la franja del contorno < 30 | `NITIDEZ_MINIMA` | "La foto está desenfocada…"                                            |

    La nitidez se mide **en el contorno** y no en todo el tallo porque el tejido sano es liso: en el interior no se distingue el desenfoque. El umbral se calibró con las 56 imágenes de la tesis (nítidas: 406–13 032; desenfocadas artificialmente con Gauss σ=3: 1.9–8.4).

5. **Segmentación de lesiones** (`segmentar_lesiones`), en LAB con unidades reales (L\* 0–100, a\* y b\* centrados en 0). Tres criterios combinados con OR, todos restringidos al interior del tallo:
    - **Negro casi neutro:** `L ≤ 26` y `hypot(a,b) ≤ 23` (una sombra gris de luminosidad media queda fuera).
    - **Rojo definido:** `a ≥ 26`, `a ≥ 0.90·b`, `b ≥ −6`, `L ≤ 62` (el eje rojo debe predominar sobre el amarillo del tejido sano).
    - **Marrón oscuro:** tono cálido (`b ≥ 6`, `a ≥ 0.30·b`) **y** un límite absoluto de luminosidad (`L ≤ 46` con `a ≥ 7`, o `L ≤ 32` con `a ≥ 4`), para que un beige rodeado de fibras muy claras no cuente como lesión.

    Después aplica apertura morfológica y descarta manchas de menos de `AREA_LESION_MIN = 40` px como ruido.

6. **Resultado:** `porcentaje = 100 × área_lesión / área_tallo`, redondeado a dos decimales, más una **imagen resaltada** (lesiones en rojo al 50 % de mezcla y contorno del tallo en verde) codificada en base64.

**Por qué no se usa Otsu** (el método del prototipo `docs/lesiones3.py`): Otsu siempre divide la muestra en dos grupos, así que un tallo sano sale con mucho "daño" —la imagen 0 de la escala daba 14.86 % y tallos casi sanos llegaban a 85 %—. La comparación completa está en `python/evaluacion/` (script `evaluar.py` y resultados en `resumen_natalia.csv`).

**Modo revisión y corrección manual.** Con `--revisar`, el script devuelve un **mapa PNG sin pérdidas** (0 = fondo, 128 = tallo sano, 255 = daño) y la foto base; el componente `editor-mascara.tsx` permite corregir a mano la máscara y reenviarla con `--mascara`, de modo que el porcentaje se recalcula sobre la máscara corregida. Es la válvula de escape cuando el algoritmo se equivoca con una foto difícil.

### 3.4.2 Puente PHP ↔ Python — `app/Services/AnalizadorTallo.php`

Única clase que conoce la existencia de Python.

- Arma el comando con `config('escala.python')` y `config('escala.script')` y lo ejecuta con `Process::timeout(config('escala.timeout'))`.
- Traduce el contrato de salida: código 2 con `error` → excepción `FotoNoValida` (que el controlador convierte en **422** con el mensaje visible al usuario); cualquier otro fallo → `Log::error` con el código y `stderr`, y `RuntimeException` (el controlador responde **503**).
- `clasificar(float $porcentaje)` recorre `config('escala.niveles')` y devuelve el primer nivel cuyo `hasta` sea mayor que el porcentaje. Si ningún nivel tiene `hasta => null`, lanza una excepción explícita: es un error de configuración, no de datos.

### 3.4.3 Configuración del dominio — `config/escala.php`

Todos los umbrales del negocio están aquí, **fuera del código**, para que el laboratorio pueda ajustarlos sin tocar PHP:

| Clave                     | Valor                            | Para qué                                                                |
| ------------------------- | -------------------------------- | ----------------------------------------------------------------------- |
| `python`                  | `python/.venv` o `ESCALA_PYTHON` | Intérprete del análisis                                                 |
| `script`                  | `python/analizar_tallo.py`       | Script del análisis                                                     |
| `timeout`                 | 60 s (`ESCALA_TIMEOUT`)          | Tope por análisis                                                       |
| `max_kb`                  | 10240 (10 MB)                    | Tamaño máximo de la foto                                                |
| `niveles`                 | escala de 6 niveles (ver abajo)  | Clasificación de severidad                                              |
| `temperaturas`            | `5, 10, 15, 20, 25, 30 °C`       | Lista fija, para que los tratamientos sean comparables                  |
| `temperatura_por_defecto` | `25 °C`                          | Protocolo de la tesis                                                   |
| `dias_por_defecto`        | 14                               | Solo **propone** la fecha de término al abrir el formulario             |
| `seed_password`           | `SEED_PASSWORD`                  | Contraseña de los usuarios de prueba; sin valor por defecto a propósito |

**Escala de severidad** (escala diagramática de la tesis de Natalia Tapia, ITTepic 2026, Fig. 7.1). Un nivel aplica cuando el porcentaje de daño es **menor** que su `hasta`:

| Nivel | Etiqueta      | % de referencia | `hasta` (corte)   | Descripción                                                        |
| ----- | ------------- | --------------- | ----------------- | ------------------------------------------------------------------ |
| 0     | Sano          | 0               | 3.5               | Sin manchas visibles                                               |
| 1     | Leve          | 7               | 9                 | Pequeñas lesiones iniciales de coloración tenue                    |
| 2     | Moderado bajo | 11              | 14.5              | Manchas más extensas, de coloración clara                          |
| 3     | Moderado alto | 18              | 23                | Manchas definidas que afectan una porción mayor                    |
| 4     | Severo        | 28              | 36                | Manchas extensas, oscurecimiento y posible hundimiento de la fibra |
| 5     | Muy severo    | 44              | `null` (sin tope) | Necrosis con lesiones extendidas y fusión de manchas               |

> **Advertencia documentada en el propio código:** la tesis define los porcentajes de referencia, **no los cortes entre niveles**. Los `hasta` actuales son el punto medio entre referencias consecutivas y están marcados como **PENDIENTE de confirmar con Natalia**. Si cambian, hay que actualizar también `CORTES` en `python/evaluacion/evaluar.py` para que la validación siga siendo comparable.

### 3.4.4 Persistencia atómica de escaneos — `app/Services/HistorialEscaneos.php`

El problema que resuelve: un escaneo son **tres cosas** (foto original, imagen resaltada y fila en la base de datos) que deben existir las tres o ninguna.

- `guardar()`: decodifica el base64 de la imagen resaltada; si no es base64 válido, aborta. Guarda ambas imágenes en `escaneos/AAAA/MM/` con nombre **UUID** (evita colisiones y no revela nada del contenido). Si falla alguna escritura, borra lo que alcanzó a escribir. Después crea el `Escaneo` y, **si la inserción falla, borra las dos imágenes** para no dejar huérfanos.
- `eliminarEscaneo()`: borra primero la fila y **después** las imágenes; si el borrado en BD falla, las fotos siguen ahí (es preferible una foto de más que una fila apuntando a un archivo inexistente).
- `eliminarTratamiento()`: recoge las rutas, borra escaneos y tratamiento dentro de una `DB::transaction` y luego las imágenes. Es necesario hacerlo a mano porque `escaneos.tratamiento_id` es `nullOnDelete`: sin esto quedarían escaneos huérfanos y fotos en disco.

El controlador envuelve la creación en `DB::transaction` para que **el tratamiento nuevo solo se cree si el análisis salió bien**.

### 3.4.5 Estadística del daño — `app/Services/ResumenDano.php`

Objeto de solo lectura con `tallos`, `promedio` y `desviacion`.

- **Desviación estándar muestral** (divide entre _n − 1_): los tallos escaneados son una muestra del lote, no el lote completo.
- Con **un solo tallo** devuelve `null`, no `0`: un 0 afirmaría que no hubo variación entre tallos, cuando en realidad no se sabe. La interfaz y los CSV muestran "N/A".
- **El cálculo se hace en PHP, no con `AVG()`/`STDDEV()` de SQL**, a propósito: las pruebas corren en SQLite (que no tiene `stddev`) y la producción prevista en PostgreSQL; un solo camino evita que el número dependa del motor de base de datos.
- `porTratamiento(array $ids)` resume varios tratamientos **en una sola consulta**, para no repetir una consulta por tarjeta del historial (problema N+1).

### 3.4.6 Visibilidad y permisos — `Tratamiento::scopeVisiblesPara()` + Policies

El filtro de visibilidad está escrito **una sola vez** como _scope_ y se aplica en el historial, en la comparación y en las exportaciones. La Policy repite la misma regla para el registro individual. Detalle de rendimiento: `tieneAccesoVigente()` memoriza la respuesta por usuario durante la petición, porque la pantalla de detalle pregunta los permisos de cada escaneo y si no lo hiciera repetiría la consulta una vez por escaneo.

### 3.4.7 Exportación a Excel (CSV) — `TratamientoController` y `ComparacionController`

Tres exportaciones, todas con `response()->streamDownload()` (no acumulan el archivo en memoria) y **BOM UTF-8** al inicio (`EF BB BF`) para que Microsoft Excel abra los acentos sin pedir configuración:

| Exportación               | Ruta                                        | Contenido                                                                                                            |
| ------------------------- | ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Historial completo        | `laboratorio.tratamientos.exportar`         | Una fila por tratamiento, con los mismos filtros de la pantalla                                                      |
| Detalle de un tratamiento | `laboratorio.tratamientos.exportar-detalle` | Ficha del ensayo + una fila por tallo analizado                                                                      |
| Comparación               | `laboratorio.comparar.exportar`             | Una fila por tratamiento comparable; **sin** el tope de 12 barras de la gráfica (en una hoja de cálculo caben todos) |

El nivel de severidad que aparece en el CSV describe el **promedio del tratamiento**, no su último tallo.

### 3.4.8 Funcionalidad incompleta o reservada (importante para quien mantenga el sistema)

Documentado explícitamente para evitar sorpresas:

| Elemento                                                   | Estado                                       | Detalle                                                                                                                                                                                                                        |
| ---------------------------------------------------------- | -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Tabla `avances`                                            | **Creada, sin usar**                         | Existe la migración (notas y fotos de seguimiento de un tratamiento), pero **no hay modelo, controlador, ruta ni pantalla**. Solo se consulta en `UsuariosController::idsConHistorial()` para no borrar usuarios con historial |
| `accesos_tratamiento`                                      | **Modelo y permisos listos, sin interfaz**   | El acceso temporal de un laboratorista invitado funciona en el _scope_ y en la Policy, pero **no existe pantalla ni endpoint para otorgarlo**: hoy solo se podría insertar por consola                                         |
| `tratamientos.condiciones`, `adjuntos`, `variedad`, `lote` | **Columnas sin uso en el formulario actual** | `variedad` y `lote` se siguen mostrando y se pueden editar; `condiciones` y `adjuntos` quedaron de un diseño anterior                                                                                                          |
| `productor/resultados`                                     | **Marcador de posición**                     | La pantalla dice "Próximamente". El rol Productor hoy solo puede escanear sin guardar                                                                                                                                          |
| Recuperación de contraseña por correo                      | **Deshabilitada a propósito**                | Decisión del 13/11/2026; el Jefe asigna la contraseña                                                                                                                                                                          |
| Despliegue                                                 | **No hecho**                                 | Ver §2.5                                                                                                                                                                                                                       |
| 2 pruebas desactualizadas                                  | **En rojo**                                  | Ver §2.6                                                                                                                                                                                                                       |

## 3.5 Guía básica para agregar nuevas funcionalidades

Receta probada en este proyecto, en orden. Ejemplo: "agregar el módulo de **avances** de un tratamiento" (la tabla ya existe, §3.4.8).

1. **Base de datos.** Si falta esquema: `php artisan make:migration ...`, columnas en español, claves foráneas con la política de borrado pensada (`restrictOnDelete` para historial, `cascadeOnDelete` para datos dependientes), índices para lo que se filtre. Luego `php artisan migrate`.
2. **Modelo.** `php artisan make:model Avance`. Atributos `#[Table]` y `#[Fillable]`, `casts()`, relaciones con anotación genérica (`@return BelongsTo<Tratamiento, $this>`) y PHPDoc de propiedades: PHPStan nivel 7 lo exige.
3. **Autorización.** `php artisan make:policy AvancePolicy --model=Avance`. Partir de la regla de visibilidad existente (`$usuario->can('view', $tratamiento)`) en lugar de reescribirla.
4. **Validación.** `php artisan make:request GuardarAvanceRequest`, con `rules()` y `messages()` **en español**, siguiendo el estilo de `ActualizarTratamientoRequest`.
5. **Servicio**, si hay reglas de negocio o manejo de archivos. No poner lógica de archivos en el controlador: reutilizar el patrón de `HistorialEscaneos` (BD y disco consistentes).
6. **Controlador.** `php artisan make:controller AvanceController`. Estructura: validar (FormRequest) → `Gate::authorize(...)` → servicio → `Inertia::render(...)` o `to_route(...)` con `Inertia::flash('toast', ...)`.
7. **Ruta.** En `routes/web.php`, **dentro del grupo de rol que corresponda**, con nombre `modulo.accion`. Si es una ruta con parámetro numérico, agregar `->whereNumber(...)`.
8. **Tipos del frontend.** `npm run dev` (o `npm run build`) regenera `resources/js/routes` y `resources/js/actions` con Wayfinder. **No editarlos a mano.**
9. **Pantalla React.** Archivo `kebab-case.tsx` en `resources/js/pages/<modulo>/`, con `Head`, componentes de `components/ui` y `useForm` de Inertia. Reutilizar `seccion.tsx`, `info-ayuda.tsx` y `alert-error.tsx` para mantener la apariencia.
10. **Menú.** Si necesita entrada propia, agregarla en `resources/js/hooks/use-menu-principal.ts` con su lista `roles` (recordando que eso **no** es seguridad).
11. **Guía automática.** Si la pantalla debe aparecer en el asistente, añadir sus pasos en `resources/js/lib/guia-pasos.ts` y el atributo `data-asistente="..."` en el contenedor.
12. **Pruebas.** Una prueba de función en `tests/Feature/` por cada regla nueva: un caso feliz, un 403 por rol equivocado y un 422 de validación. Es el patrón de `RolesYAccesoTest.php` y `TratamientosTest.php`.
13. **Antes del _pull request_:** `composer ci:check` en verde (formato, tipos PHP, tipos TS y pruebas).
14. **Documentación.** Actualizar este manual (§4.2 si cambia el esquema, §5.3 si cambian los endpoints) y el control de versiones de la portada.

---

# 4. Diseño y diccionario de base de datos

## 4.1 Diagrama entidad-relación (DER)

El diagrama editable está en **`docs/modelo-er.dbml`**: se pega en el editor de [dbdiagram.io](https://dbdiagram.io/d) y genera el DER en imagen para incluir en la entrega impresa.

> El `.dbml` describe el modelo **propuesto** original. Difiere del esquema real vigente en tres puntos, corregidos en el diccionario de §4.2: `tratamientos.variedad` y `lote` ya son **opcionales**; existen además `tratamientos.temperatura` y `tratamientos.fecha_fin`; y ya no existen `levadura` ni `duracion`.

```
                         ┌───────────────────────────────┐
                         │          usuarios             │
                         │───────────────────────────────│
                         │ id              PK            │
                         │ name, email (UNIQUE)          │
                         │ password (bcrypt)             │
                         │ rol  {laboratorista |         │
                         │       productor |             │
                         │       jefe_laboratorio}       │
                         │ activo, debe_cambiar_password │
                         │ creado_por      FK→usuarios   │ ─┐ auto-referencia
                         │ two_factor_* , remember_token │  │ (SET NULL)
                         └───────────────────────────────┘ ←┘
                            ▲         ▲          ▲      ▲
         usuario_id (dueño)  │         │          │      │  user_id
            RESTRICT         │         │          │      │  (sessions, passkeys)
                             │         │ productor_id    │
                             │         │  RESTRICT       │
          ┌──────────────────┴─────────┴────┐            │
          │          tratamientos           │            │
          │─────────────────────────────────│            │
          │ id                 PK           │            │
          │ usuario_id         FK→usuarios  │            │
          │ productor_id       FK→usuarios  │            │
          │ nombre                          │            │
          │ temperatura                     │            │
          │ fecha_inicio / fecha_fin        │            │
          │ variedad, lote, condiciones,    │            │
          │ notas, adjuntos                 │            │
          │ estado {abierto | cerrado}      │            │
          │ cerrado_at                      │            │
          └─────────────────────────────────┘            │
             ▲ 1                 1 ▲        ▲ 1          │
             │                     │        │            │
  tratamiento_id            tratamiento_id  │ tratamiento_id
  (SET NULL)                (CASCADE)       │ (CASCADE)
      N │                       N │         │  N
┌─────────────────────────┐  ┌──────────────────────────┐  ┌───────────────────────┐
│       escaneos          │  │  accesos_tratamiento     │  │  avances              │
│─────────────────────────│  │──────────────────────────│  │  (CREADA, SIN USO)    │
│ id             PK       │  │ id            PK         │  │───────────────────────│
│ usuario_id     FK ──────┼──┤ tratamiento_id FK        │  │ id            PK      │
│ tratamiento_id FK       │  │ usuario_id     FK (invi- │  │ tratamiento_id FK     │
│ numero_cana             │  │                 tado)    │  │ usuario_id     FK     │
│ imagen_original         │  │ otorgado_por   FK        │  │ escaneo_id     FK     │
│ imagen_resaltada        │  │ expira_at                │  │ titulo, nota, fotos   │
│ porcentaje (5,2)        │  │ UNIQUE(tratamiento,      │  │ editado_at            │
│ nivel (0–5), etiqueta   │  │        usuario)          │  └───────────────────────┘
│ area_tallo_px           │  └──────────────────────────┘
│ area_lesion_px          │
└─────────────────────────┘
          ▲ 1
          │ escaneo_id (SET NULL) ─────────────────────────► avances
```

**Cardinalidades y reglas de borrado:**

| Relación                                   | Cardinalidad            | Al borrar el padre                                  |
| ------------------------------------------ | ----------------------- | --------------------------------------------------- |
| `usuarios` → `tratamientos.usuario_id`     | 1 : N                   | **RESTRICT** (protege el historial)                 |
| `usuarios` → `tratamientos.productor_id`   | 1 : N                   | **RESTRICT**                                        |
| `usuarios` → `escaneos.usuario_id`         | 1 : N                   | **RESTRICT**                                        |
| `usuarios` → `usuarios.creado_por`         | 1 : N (auto-referencia) | SET NULL                                            |
| `tratamientos` → `escaneos.tratamiento_id` | 1 : N (opcional)        | **SET NULL** (el escaneo sobrevive en el historial) |
| `tratamientos` → `accesos_tratamiento`     | 1 : N                   | CASCADE                                             |
| `tratamientos` → `avances`                 | 1 : N                   | CASCADE                                             |
| `escaneos` → `avances.escaneo_id`          | 1 : N (opcional)        | SET NULL                                            |
| `usuarios` → `passkeys.user_id`            | 1 : N                   | CASCADE                                             |

Regla de negocio que explica la relación clave: **cada escaneo pertenece a un tratamiento**; el primer escaneo _inicia_ el tratamiento y los siguientes registran la evolución del daño. La columna admite `NULL` únicamente por los escaneos creados antes de que existieran los tratamientos.

## 4.2 Diccionario de datos

Tipos indicados para **SQLite (vigente)** y su equivalente en **PostgreSQL** cuando difieren. "PK" = llave primaria, "FK" = llave foránea, "U" = único.

### Tabla `usuarios`

Cuentas del sistema. Se llama `usuarios` (no `users`) por la migración `2026_10_18_000000_rename_users_to_usuarios_table`; el modelo `User` apunta a ella con `#[Table('usuarios')]`.

| Campo                       | Tipo                | Restricciones                                                                                  | Descripción                                                                      |
| --------------------------- | ------------------- | ---------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `id`                        | integer / bigserial | PK, autoincremental                                                                            | Identificador                                                                    |
| `name`                      | varchar             | NOT NULL                                                                                       | Nombre completo. Se llama `name` porque Fortify lo espera así                    |
| `email`                     | varchar             | NOT NULL, **U**                                                                                | Correo; es el usuario de acceso. Se guarda en minúsculas (`lowercase_usernames`) |
| `email_verified_at`         | datetime            | NULL                                                                                           | Fecha de verificación del correo                                                 |
| `password`                  | varchar             | NOT NULL                                                                                       | Hash **bcrypt** (13 _rounds_). Nunca se expone (`#[Hidden]`)                     |
| `rol`                       | varchar             | NOT NULL, CHECK `in ('laboratorista','productor','jefe_laboratorio')`, default `laboratorista` | Rol. En PostgreSQL es varchar con _check_ llamado `usuarios_rol_check`           |
| `activo`                    | boolean (tinyint)   | NOT NULL, default `1`                                                                          | `false` = cuenta desactivada: no puede iniciar sesión y pierde la sesión abierta |
| `debe_cambiar_password`     | boolean (tinyint)   | NOT NULL, default `0`                                                                          | `true` cuando el Jefe creó la cuenta con contraseña temporal                     |
| `creado_por`                | integer             | NULL, FK→`usuarios.id` (SET NULL)                                                              | Jefe de laboratorio que dio de alta la cuenta                                    |
| `two_factor_secret`         | text                | NULL                                                                                           | Secreto TOTP cifrado (oculto)                                                    |
| `two_factor_recovery_codes` | text                | NULL                                                                                           | Códigos de recuperación cifrados (oculto)                                        |
| `two_factor_confirmed_at`   | datetime            | NULL                                                                                           | Cuándo se confirmó el 2FA                                                        |
| `remember_token`            | varchar             | NULL                                                                                           | Token de "recordarme" (oculto)                                                   |
| `created_at`, `updated_at`  | datetime            | NULL                                                                                           | Marcas de tiempo de Laravel                                                      |

Índices: `users_email_unique` (`email`).

### Tabla `tratamientos`

Ensayo sobre un lote de caña. Agrupa los escaneos.

| Campo                      | Tipo                | Restricciones                             | Descripción                                                                                             |
| -------------------------- | ------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `id`                       | integer / bigserial | PK                                        | Identificador                                                                                           |
| `usuario_id`               | integer             | NOT NULL, FK→`usuarios.id` (**RESTRICT**) | Laboratorista dueño del tratamiento                                                                     |
| `productor_id`             | integer             | NULL, FK→`usuarios.id` (**RESTRICT**)     | Productor dueño del cultivo. Validado para que sea un usuario con rol `productor` y activo              |
| `nombre`                   | varchar(255)        | NOT NULL                                  | Nombre del ensayo. **Aquí se escribe la levadura o el factor que se compara** (decisión del 13/11/2026) |
| `temperatura`              | varchar(50)         | NULL                                      | Temperatura de incubación. Solo valores de `config('escala.temperaturas')`: `5`…`30 °C`                 |
| `variedad`                 | varchar(100)        | NULL                                      | Variedad de caña. Ya no se pide al iniciar; editable en la ficha                                        |
| `lote`                     | varchar(100)        | NULL                                      | Lote o parcela. Igual que `variedad`                                                                    |
| `fecha_inicio`             | date                | NOT NULL                                  | Inicio de la incubación. Si no se elige, es el día de creación                                          |
| `fecha_fin`                | date                | NULL                                      | Término de la incubación, elegido en el calendario. **La duración en días se calcula**, no se guarda    |
| `condiciones`              | text                | NULL                                      | Texto libre de condiciones. **Sin uso en el formulario actual**                                         |
| `notas`                    | text                | NULL                                      | Notas del laboratorista (máximo 2000 caracteres en la validación)                                       |
| `adjuntos`                 | text / jsonb        | NULL                                      | Rutas de fotos y documentos. **Sin uso**                                                                |
| `estado`                   | varchar             | NOT NULL, default `abierto`               | `abierto` admite escaneos nuevos; `cerrado` no                                                          |
| `cerrado_at`               | datetime            | NULL                                      | Cuándo se cerró. Se vacía al reabrirlo                                                                  |
| `created_at`, `updated_at` | datetime            | NULL                                      |                                                                                                         |

Índices: `(usuario_id, estado)`, `productor_id`, `variedad`.

Campo derivado (no existe en la BD): **`duracion_dias`** = `fecha_fin − fecha_inicio`, calculado por `Tratamiento::duracionDias()`; es `null` mientras no haya fecha de término.

### Tabla `escaneos`

Una medición de un tallo: el registro central del sistema.

| Campo                      | Tipo                        | Restricciones                             | Descripción                                                                                                                                                |
| -------------------------- | --------------------------- | ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`                       | integer / bigserial         | PK                                        | Identificador                                                                                                                                              |
| `usuario_id`               | integer                     | NOT NULL, FK→`usuarios.id` (**RESTRICT**) | Quién tomó o importó la foto                                                                                                                               |
| `tratamiento_id`           | integer                     | NULL, FK→`tratamientos.id` (**SET NULL**) | Tratamiento al que pertenece. `NULL` solo en escaneos anteriores a los tratamientos                                                                        |
| `numero_cana`              | varchar(50)                 | NULL (obligatorio en el formulario)       | Identifica el tallo dentro del tratamiento (p. ej. "Caña 5")                                                                                               |
| `imagen_original`          | varchar                     | NOT NULL                                  | Ruta relativa en el disco privado: `escaneos/AAAA/MM/<uuid>.<ext>`                                                                                         |
| `imagen_resaltada`         | varchar                     | NOT NULL                                  | Ruta de la imagen con lesiones en rojo: `escaneos/AAAA/MM/<uuid>-resaltada.jpg`                                                                            |
| `porcentaje`               | numeric(5,2)                | NOT NULL                                  | Porcentaje de área dañada, 0.00–100.00                                                                                                                     |
| `nivel`                    | integer (tinyint sin signo) | NOT NULL                                  | Nivel de severidad 0–5 según `config/escala.php`                                                                                                           |
| `etiqueta`                 | varchar(50)                 | NOT NULL                                  | Nombre del nivel ("Sano", "Severo"…). **Se guarda tal cual** porque los rangos pueden cambiar y el dato histórico debe conservar su clasificación original |
| `area_tallo_px`            | integer sin signo           | NOT NULL                                  | Píxeles del tallo segmentado (sobre la imagen reducida a 1280 px)                                                                                          |
| `area_lesion_px`           | integer sin signo           | NOT NULL                                  | Píxeles de lesión detectada                                                                                                                                |
| `created_at`, `updated_at` | datetime                    | NULL                                      | `created_at` es la fecha de la medición                                                                                                                    |

Índices: `(usuario_id, created_at)`, `(tratamiento_id, created_at)`.

### Tabla `accesos_tratamiento`

Acceso temporal de un laboratorista invitado a un tratamiento ajeno. **Modelo y permisos implementados; aún sin interfaz para otorgarlo** (§3.4.8).

| Campo                      | Tipo                | Restricciones                            | Descripción                                                    |
| -------------------------- | ------------------- | ---------------------------------------- | -------------------------------------------------------------- |
| `id`                       | integer / bigserial | PK                                       |                                                                |
| `tratamiento_id`           | integer             | NOT NULL, FK→`tratamientos.id` (CASCADE) | Tratamiento compartido                                         |
| `usuario_id`               | integer             | NOT NULL, FK→`usuarios.id` (CASCADE)     | Laboratorista invitado                                         |
| `otorgado_por`             | integer             | NOT NULL, FK→`usuarios.id` (RESTRICT)    | Quién concedió el acceso                                       |
| `expira_at`                | datetime            | NOT NULL                                 | Vencimiento. El _scope_ `vigentes()` exige `expira_at > now()` |
| `created_at`, `updated_at` | datetime            | NULL                                     |                                                                |

Índices: **U** `(tratamiento_id, usuario_id)` —un acceso por persona y tratamiento—, `(usuario_id, expira_at)`.

### Tabla `avances` — creada, sin uso

Seguimiento con notas y fotos de un tratamiento. La migración existe; **no hay modelo ni pantalla** (§3.4.8).

| Campo                      | Tipo                | Restricciones                            | Descripción                              |
| -------------------------- | ------------------- | ---------------------------------------- | ---------------------------------------- |
| `id`                       | integer / bigserial | PK                                       |                                          |
| `tratamiento_id`           | integer             | NOT NULL, FK→`tratamientos.id` (CASCADE) |                                          |
| `usuario_id`               | integer             | NOT NULL, FK→`usuarios.id` (RESTRICT)    | Autor; sería el único que puede editarlo |
| `escaneo_id`               | integer             | NULL, FK→`escaneos.id` (SET NULL)        | Escaneo vinculado, opcional              |
| `titulo`                   | varchar             | NULL                                     |                                          |
| `nota`                     | text                | NULL                                     |                                          |
| `fotos`                    | text / jsonb        | NULL                                     | Rutas de fotos                           |
| `editado_at`               | datetime            | NULL                                     | Para mostrar "(editado)"                 |
| `created_at`, `updated_at` | datetime            | NULL                                     |                                          |

Índice: `(tratamiento_id, created_at)`.

### Tablas de infraestructura (framework)

No se modifican a mano; se documentan porque aparecen en los respaldos.

| Tabla                                | Para qué                                         | Nota                                                                      |
| ------------------------------------ | ------------------------------------------------ | ------------------------------------------------------------------------- |
| `sessions`                           | Sesiones activas (`SESSION_DRIVER=database`)     | `user_id`, `ip_address`, `user_agent`, `payload` cifrado, `last_activity` |
| `password_reset_tokens`              | Tokens de restablecimiento                       | Sin uso: la función está deshabilitada                                    |
| `passkeys`                           | Credenciales WebAuthn                            | `user_id` (CASCADE), `credential_id` **U**, `credential`, `last_used_at`  |
| `cache`, `cache_locks`               | Caché y _rate limiting_ (`CACHE_STORE=database`) | Se puede vaciar sin pérdida de datos                                      |
| `jobs`, `job_batches`, `failed_jobs` | Colas                                            | Hoy no se encolan trabajos                                                |
| `migrations`                         | Control de migraciones aplicadas                 | **No tocar**: define el estado del esquema                                |

## 4.3 Ejecución de migraciones y datos iniciales (seeds)

### Migraciones

16 archivos en `database/migrations/`, en orden de ejecución:

| Migración                                                                | Qué hace                                                                                                                                      |
| ------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `0001_01_01_000000_create_users_table`                                   | `users` (luego renombrada), `password_reset_tokens`, `sessions`                                                                               |
| `0001_01_01_000001_create_cache_table`                                   | `cache`, `cache_locks`                                                                                                                        |
| `0001_01_01_000002_create_jobs_table`                                    | `jobs`, `job_batches`, `failed_jobs`                                                                                                          |
| `2024_01_01_000000_create_passkeys_table`                                | `passkeys`                                                                                                                                    |
| `2025_08_14_170933_add_two_factor_columns_to_users_table`                | Columnas 2FA                                                                                                                                  |
| `2026_10_18_000000_rename_users_to_usuarios_table`                       | **`users` → `usuarios`**; agrega `rol`, `debe_cambiar_password`, `creado_por`                                                                 |
| `2026_10_18_000001_create_tratamientos_table`                            | `tratamientos`                                                                                                                                |
| `2026_10_18_000002_create_escaneos_table`                                | `escaneos` (con `area_hoja_px`)                                                                                                               |
| `2026_10_18_000003_create_accesos_tratamiento_table`                     | `accesos_tratamiento`                                                                                                                         |
| `2026_10_18_000004_create_avances_table`                                 | `avances`                                                                                                                                     |
| `2026_10_18_000005_add_productor_role_and_tallo_area`                    | Agrega el rol `productor`, `tratamientos.productor_id`, y renombra `area_hoja_px` → **`area_tallo_px`** (solo se analizan tallos)             |
| `2026_10_19_034955_add_activo_to_usuarios_table`                         | `usuarios.activo`                                                                                                                             |
| `2026_11_02_000006_add_numero_cana_to_escaneos`                          | `escaneos.numero_cana`; `variedad` y `lote` pasan a opcionales                                                                                |
| `2026_11_07_045113_add_medicamento_duracion_temperatura_to_tratamientos` | Agrega `medicamento`, `duracion`, `temperatura`                                                                                               |
| `2026_11_09_000000_rename_medicamento_to_levadura_in_tratamientos`       | `medicamento` → `levadura` (en la tesis es una levadura de biocontrol)                                                                        |
| `2026_11_13_000000_quitar_levadura_y_usar_fechas_en_tratamientos`        | Agrega `fecha_fin` y **elimina `levadura` y `duracion`**: el factor comparado se escribe en el nombre y la duración se calcula con las fechas |

Nota de portabilidad: la migración `...000005` contiene una rama específica para PostgreSQL, porque allí el `enum` se guarda como varchar con un _check_ que `->change()` no sabe modificar; en ese motor reemplaza `usuarios_rol_check` con SQL explícito.

Comandos:

```bash
php artisan migrate                 # aplica las pendientes
php artisan migrate --force         # sin confirmación (despliegue)
php artisan migrate:status          # qué está aplicado
php artisan migrate:rollback        # revierte el último lote
php artisan migrate:fresh --seed    # SOLO DESARROLLO: borra todo y vuelve a crear
```

> `migrate:fresh` y `migrate:refresh` están **bloqueados cuando `APP_ENV=production`** por `DB::prohibitDestructiveCommands()` en `AppServiceProvider`.

### Seeds

El único _seeder_ es `UsuariosSeeder` (llamado por `DatabaseSeeder`). Crea **un usuario por rol más uno desactivado** y es **idempotente**: usa `updateOrCreate` por correo, así que se puede correr varias veces sin duplicar.

```bash
# Requisito: SEED_PASSWORD en .env, mínimo 12 caracteres
php artisan db:seed
# o solo ese seeder:
php artisan db:seed --class=UsuariosSeeder
```

Si `SEED_PASSWORD` falta o es corta, el _seeder_ **falla a propósito** con el mensaje "Define SEED_PASSWORD en .env (mínimo 12 caracteres)": así nunca queda una contraseña por defecto escrita en el repositorio.

Las cuentas creadas están en el **Anexo A**.

Para datos de prueba masivos existen _factories_ (`UserFactory`, `TratamientoFactory`, `EscaneoFactory`), que usan las pruebas automatizadas; no hay un _seeder_ de volumen.

---

# 5. Documentación de la API (endpoints)

## 5.1 Estándares de petición, respuesta y códigos de estado HTTP

**Advertencia de alcance, por honestidad técnica:** este sistema **no expone una API REST pública**. Es un monolito Inertia: las mismas rutas sirven HTML en la primera visita y JSON de Inertia en las navegaciones siguientes. No hay `routes/api.php`, no hay tokens _Bearer_ y no hay versionado `/api/v1`. El único endpoint que se comporta como API de datos es **`POST /escanear`**, que devuelve JSON puro y es el que consume la pantalla de escaneo por `fetch`.

En consecuencia, el "catálogo de endpoints" de §5.3 documenta **rutas web autenticadas por cookie de sesión**, que es lo que realmente existe.

### Autenticación de las peticiones

| Aspecto                                       | Valor                                                                                                                                              |
| --------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Mecanismo                                     | Cookie de sesión (`laravel_session`), cifrada                                                                                                      |
| Cabecera obligatoria en peticiones con estado | `X-CSRF-TOKEN` (o campo `_token`)                                                                                                                  |
| Cabeceras de Inertia                          | `X-Inertia: true`, `X-Inertia-Version: <hash>`                                                                                                     |
| Peticiones JSON                               | `Accept: application/json` o `X-Requested-With: XMLHttpRequest` → los errores se devuelven en JSON (`shouldRenderJsonWhen` en `bootstrap/app.php`) |
| Subida de archivos                            | `Content-Type: multipart/form-data`                                                                                                                |

### Códigos de estado que usa el sistema

| Código        | Cuándo                                                            | Cuerpo                                                                        |
| ------------- | ----------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| **200**       | Petición correcta                                                 | HTML, JSON de Inertia, JSON de datos o descarga de CSV                        |
| **302 / 303** | Redirección tras una acción (patrón POST-redirect-GET de Inertia) | `Location`; el mensaje viaja en `Inertia::flash('toast', …)`                  |
| **401**       | Cuenta desactivada en una petición que espera JSON                | `{"message": "Tu cuenta está desactivada. Contacta al Jefe de laboratorio."}` |
| **403**       | Rol incorrecto (`VerificarRol`) o Policy negada                   | `"No tienes permiso para acceder a esta sección."`                            |
| **404**       | Registro inexistente o imagen ausente en el disco                 | —                                                                             |
| **419**       | Token CSRF vencido (sesión caducada)                              | Página "Page Expired"                                                         |
| **422**       | Validación fallida **o foto rechazada por el análisis**           | `{"message": "...", "errors": {"campo": ["mensaje"]}}`                        |
| **429**       | Límite de intentos excedido (login 5/min, escaneo 20/min)         | `Retry-After`                                                                 |
| **503**       | El análisis de imagen falló por una causa interna                 | `"No se pudo analizar la imagen. Intenta de nuevo."`                          |

Formato de error de validación (el mismo en toda la aplicación, con mensajes en español):

```json
{
    "message": "Formato no válido. Usa una imagen JPG, PNG o WEBP.",
    "errors": {
        "imagen": ["Formato no válido. Usa una imagen JPG, PNG o WEBP."]
    }
}
```

## 5.2 Acceso a documentación interactiva (Swagger / Postman)

**No existe Swagger/OpenAPI ni colección de Postman en el repositorio**, por la razón de §5.1: no hay API pública que documentar y el único consumidor es la propia interfaz.

Lo que sí existe para inspeccionar las rutas:

| Herramienta                      | Comando / ubicación                                  | Qué da                                                                                     |
| -------------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Listado autoritativo de rutas    | `php artisan route:list`                             | Las 51 rutas con método, URI, nombre, controlador y middleware. **Es la fuente de verdad** |
| Tipos generados para el frontend | `resources/js/routes/**`, `resources/js/actions/**`  | Las mismas rutas con tipos de TypeScript (Wayfinder)                                       |
| Inertia DevTools                 | `/_inertia/devtools/entries` (solo en entorno local) | Inspección de las props que recibe cada pantalla                                           |

**Si el cliente exige una colección de Postman**, el camino para `POST /escanear` es:

1. `GET /login` y conservar las cookies; extraer el token CSRF.
2. `POST /login` con `email`, `password` y `_token`.
3. `POST /escanear` como `multipart/form-data` con `imagen`, `numero_cana`, `nombre` (o `tratamiento_id`) y la cabecera `X-CSRF-TOKEN`.

Pendiente opcional de mejora: generar esa colección y versionarla en `docs/`.

## 5.3 Catálogo de endpoints por módulo

Convenciones de la tabla: **Rol** indica el requisito de `VerificarRol`; "sesión" significa solo autenticado. Todas las rutas de los módulos 3 a 8 exigen además `auth` y `verified`.

### 1. Sistema

| Método | Ruta                         | Nombre          | Rol        | Respuesta                                              |
| ------ | ---------------------------- | --------------- | ---------- | ------------------------------------------------------ |
| GET    | `/up`                        | —               | público    | 200 — _health check_                                   |
| GET    | `/`                          | `home`          | público    | 302 → `/login` (con sesión, Fortify redirige al panel) |
| GET    | `/storage/{path}`            | `storage.local` | —          | Servicio local de archivos de Laravel                  |
| GET    | `/_inertia/devtools/entries` | —               | solo local | Herramienta de desarrollo                              |

### 2. Autenticación (Fortify)

| Método | Ruta                              | Nombre                   | Notas                                                                                                                           |
| ------ | --------------------------------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------- |
| GET    | `/login`                          | `login`                  | Pantalla Inertia `auth/login`                                                                                                   |
| POST   | `/login`                          | `login.store`            | `email`, `password`, `remember`. **429** tras 5 intentos/min. 422 si las credenciales no coinciden o la cuenta está desactivada |
| POST   | `/logout`                         | `logout`                 | Cierra sesión                                                                                                                   |
| GET    | `/two-factor-challenge`           | `two-factor.login`       | Reto TOTP                                                                                                                       |
| POST   | `/two-factor-challenge`           | `two-factor.login.store` | `code` o `recovery_code`. 5 intentos/min                                                                                        |
| GET    | `/user/confirm-password`          | `password.confirm`       | Confirmación de contraseña                                                                                                      |
| POST   | `/user/confirm-password`          | `password.confirm.store` |                                                                                                                                 |
| GET    | `/user/confirmed-password-status` | `password.confirmation`  | JSON `{"confirmed": bool}`                                                                                                      |

> **No hay** `/forgot-password` ni `/reset-password`: la recuperación por correo está deshabilitada.

### 3. Doble factor y passkeys (requieren sesión)

| Método | Ruta                                        | Nombre                                 |
| ------ | ------------------------------------------- | -------------------------------------- |
| POST   | `/user/two-factor-authentication`           | `two-factor.enable`                    |
| DELETE | `/user/two-factor-authentication`           | `two-factor.disable`                   |
| POST   | `/user/confirmed-two-factor-authentication` | `two-factor.confirm`                   |
| GET    | `/user/two-factor-qr-code`                  | `two-factor.qr-code`                   |
| GET    | `/user/two-factor-secret-key`               | `two-factor.secret-key`                |
| GET    | `/user/two-factor-recovery-codes`           | `two-factor.recovery-codes`            |
| POST   | `/user/two-factor-recovery-codes`           | `two-factor.regenerate-recovery-codes` |
| GET    | `/passkeys/login/options`                   | `passkey.login-options`                |
| POST   | `/passkeys/login`                           | `passkey.login` (10/min)               |
| GET    | `/passkeys/confirm/options`                 | `passkey.confirm-options`              |
| POST   | `/passkeys/confirm`                         | `passkey.confirm`                      |
| GET    | `/user/passkeys/options`                    | `passkey.registration-options`         |
| POST   | `/user/passkeys`                            | `passkey.store`                        |
| DELETE | `/user/passkeys/{passkey}`                  | `passkey.destroy`                      |

### 4. Perfil y preferencias (sesión)

| Método | Ruta                   | Nombre            | Cuerpo / efecto                                              |
| ------ | ---------------------- | ----------------- | ------------------------------------------------------------ |
| GET    | `/settings`            | —                 | 302 → `/settings/profile`                                    |
| GET    | `/settings/profile`    | `profile.edit`    | Pantalla de perfil, 2FA y passkeys                           |
| PATCH  | `/settings/profile`    | `profile.update`  | `name`, `email`. Cambiar el correo borra `email_verified_at` |
| GET    | `/settings/appearance` | `appearance.edit` | Tema claro/oscuro/sistema                                    |

### 5. Panel (sesión)

| Método | Ruta         | Nombre      | Rol            |
| ------ | ------------ | ----------- | -------------- |
| GET    | `/dashboard` | `dashboard` | Los tres roles |

### 6. Escaneo (los tres roles)

| Método | Ruta                                            | Nombre                         | Rol                        | Descripción                                                                                                                                                                                          |
| ------ | ----------------------------------------------- | ------------------------------ | -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GET    | `/escanear`                                     | `escaneo.create`               | los tres                   | Pantalla de captura. Props: `maxKb`, `niveles`, `puedeGuardar`, `tratamientos` abiertos visibles, `tratamientoInicial`, `condiciones` (temperaturas y fechas propuestas). Acepta `?tratamiento={id}` |
| POST   | `/escanear`                                     | `escaneo.analizar`             | los tres (`throttle:20,1`) | **Endpoint JSON principal.** Detalle abajo                                                                                                                                                           |
| GET    | `/laboratorio/escaneos/{escaneo}/imagen/{tipo}` | `laboratorio.escaneos.imagen`  | laboratorista, jefe        | `{tipo}` ∈ `original`\|`resaltada`. Sirve el archivo desde el disco privado tras `Gate::authorize('view')`. 404 si no está en disco                                                                  |
| DELETE | `/laboratorio/escaneos/{escaneo}`               | `laboratorio.escaneos.destroy` | laboratorista, jefe        | Borra el escaneo y sus dos imágenes. Lo permiten quien puede borrar el tratamiento y, además, el autor del escaneo                                                                                   |

#### `POST /escanear` — especificación completa

**Cabeceras:** `X-CSRF-TOKEN: <token>`, `Content-Type: multipart/form-data`, `Accept: application/json`.

**Cuerpo** (`AnalizarTalloRequest`):

| Campo            | Tipo     | Obligatorio                       | Reglas                                                                   |
| ---------------- | -------- | --------------------------------- | ------------------------------------------------------------------------ |
| `imagen`         | archivo  | **Sí**                            | `jpg,jpeg,png,webp` (se inspecciona el contenido real), máximo **10 MB** |
| `revisar`        | booleano | No                                | `true` devuelve el mapa de revisión en vez de guardar                    |
| `mascara`        | archivo  | No                                | PNG, máximo 2 MB, máximo 1280×1280. Máscara corregida a mano             |
| `numero_cana`    | texto    | **Sí** (laboratorista/jefe)       | Máximo 50 caracteres. Identifica el tallo                                |
| `tratamiento_id` | entero   | No                                | Debe existir y estar **abierto**; el usuario debe poder verlo            |
| `nombre`         | texto    | **Sí si no hay `tratamiento_id`** | Máximo 255. Nombre del tratamiento nuevo                                 |
| `temperatura`    | texto    | No                                | Solo valores de `config('escala.temperaturas')`                          |
| `fecha_inicio`   | fecha    | No                                | Si se omite, es hoy                                                      |
| `fecha_fin`      | fecha    | No                                | `>= fecha_inicio` (o `>= hoy` si no se mandó inicio)                     |
| `productor_id`   | entero   | No                                | Debe ser un usuario con rol `productor` y `activo = true`                |

Para el rol **Productor** solo se aceptan `imagen`, `revisar` y `mascara`: su análisis **no se guarda**.

**200 — laboratorista o jefe, escaneo guardado:**

```json
{
    "porcentaje": 12.34,
    "nivel": 2,
    "etiqueta": "Moderado bajo",
    "area_tallo_px": 184320,
    "area_lesion_px": 22745,
    "imagen_resaltada": "data:image/jpeg;base64,/9j/4AAQ...",
    "escaneo_id": 57,
    "tratamiento": {
        "id": 12,
        "nombre": "Levadura M. guilliermondii 25 °C",
        "escaneos": 7
    }
}
```

**200 — productor (no se guarda):** igual, pero con `"tratamiento": null` y sin `escaneo_id`.

**200 — modo `revisar`:**

```json
{
    "mapa_revision": "data:image/png;base64,iVBORw0...",
    "imagen_base": "data:image/jpeg;base64,/9j/4AAQ...",
    "area_tallo_px": 184320,
    "area_lesion_px": 22745
}
```

**Errores:**

| Código | Causa                                                                         | Ejemplo de cuerpo                                                                                                 |
| ------ | ----------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| 422    | Validación                                                                    | `{"message":"La imagen supera el tamaño máximo de 10 MB.","errors":{"imagen":["..."]}}`                           |
| 422    | Foto rechazada por el análisis (exit 2)                                       | `{"message":"La foto está desenfocada. Mantén el celular quieto y tómala de nuevo.","errors":{"imagen":["..."]}}` |
| 422    | Tratamiento cerrado                                                           | `{"errors":{"tratamiento_id":["El tratamiento está cerrado; ya no admite escaneos."]}}`                           |
| 403    | El tratamiento no es visible para el usuario                                  | —                                                                                                                 |
| 401    | Cuenta desactivada durante la sesión                                          | `{"message":"Tu cuenta está desactivada..."}`                                                                     |
| 429    | Más de 20 análisis por minuto                                                 | —                                                                                                                 |
| 503    | Falló el proceso Python (falta OpenCV, _timeout_, intérprete mal configurado) | `"No se pudo analizar la imagen. Intenta de nuevo."`                                                              |

### 7. Laboratorio: tratamientos y comparación (`rol:laboratorista,jefe_laboratorio`)

| Método | Ruta                                               | Nombre                                      | Descripción                                                                                                                                                                               |
| ------ | -------------------------------------------------- | ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GET    | `/laboratorio/tratamientos`                        | `laboratorio.tratamientos.index`            | Historial paginado (12 por página). Filtros por _query string_: `buscar`, `laboratorista` (**solo Jefe**), `desde`, `hasta` (AAAA-MM-DD), `paginar=0` para ver todos de corrido           |
| GET    | `/laboratorio/tratamientos/exportar`               | `laboratorio.tratamientos.exportar`         | CSV `reporte_tratamientos_<fecha>.csv` con los filtros vigentes                                                                                                                           |
| GET    | `/laboratorio/tratamientos/{tratamiento}`          | `laboratorio.tratamientos.show`             | Detalle con todos los tallos en orden, promedio, desviación y banderas de permiso                                                                                                         |
| GET    | `/laboratorio/tratamientos/{tratamiento}/exportar` | `laboratorio.tratamientos.exportar-detalle` | CSV `reporte_<nombre>_<fecha>.csv`: ficha del ensayo + una fila por tallo                                                                                                                 |
| PUT    | `/laboratorio/tratamientos/{tratamiento}`          | `laboratorio.tratamientos.update`           | Edita `nombre`, `temperatura`, `variedad`, `lote`, `fecha_inicio`, `fecha_fin`, `productor_id`, `notas`, `estado`. Al cerrarlo escribe `cerrado_at`; al reabrirlo lo vacía. 302 con toast |
| DELETE | `/laboratorio/tratamientos/{tratamiento}`          | `laboratorio.tratamientos.destroy`          | Borra el tratamiento, sus escaneos y todas las imágenes. **Irreversible**                                                                                                                 |
| GET    | `/laboratorio/comparar`                            | `laboratorio.comparar.index`                | Comparación del daño promedio. Filtros: `buscar`, `desde`, `hasta`, `estado` (`abierto`\|`cerrado`\|`todos`), `orden` (`promedio`\|`fecha`). Máximo **12** barras seleccionables          |
| GET    | `/laboratorio/comparar/exportar`                   | `laboratorio.comparar.exportar`             | CSV `comparacion_tratamientos_<fecha>.csv`. Acepta `ids=1,2,3` para exportar solo lo seleccionado; sin `ids` exporta todo lo filtrado, sin tope de 12                                     |

Los tratamientos **sin tallos no se grafican**: una barra en cero se leería como "daño 0", que es distinto de "todavía no se ha medido". La pantalla informa cuántos quedaron fuera (`sinTallos`).

### 8. Administración de usuarios (`rol:jefe_laboratorio`)

| Método | Ruta                       | Nombre                  | Descripción                                                                                                                                                                                 |
| ------ | -------------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GET    | `/jefe/usuarios`           | `jefe.usuarios.index`   | Lista alfabética con rol, estado, si es la cuenta propia y si se puede eliminar                                                                                                             |
| GET    | `/jefe/usuarios/nuevo`     | `jefe.usuarios.create`  | Formulario de alta                                                                                                                                                                          |
| POST   | `/jefe/usuarios`           | `jefe.usuarios.store`   | `name`, `email` (único), `password` + `password_confirmation`, `rol`. Crea con `debe_cambiar_password = true` y registra `creado_por`                                                       |
| PUT    | `/jefe/usuarios/{usuario}` | `jefe.usuarios.update`  | `name`, `email`, `password` (opcional: vacío = no se cambia), `rol` y `activo`. **Nadie cambia su propio rol ni se desactiva a sí mismo**                                                   |
| DELETE | `/jefe/usuarios/{usuario}` | `jefe.usuarios.destroy` | Solo si el usuario **no tiene historial** (escaneos, tratamientos, avances o accesos otorgados) y no es la cuenta propia; si lo tiene, responde con un toast de error pidiendo desactivarla |

### 9. Productor (`rol:productor`)

| Método | Ruta                    | Nombre                 | Descripción                                         |
| ------ | ----------------------- | ---------------------- | --------------------------------------------------- |
| GET    | `/productor/resultados` | `productor.resultados` | "Mis resultados". **Marcador de posición** (§3.4.8) |

---

# 6. Mantenimiento, respaldos y solución de problemas

## 6.1 Procedimiento de respaldo (backup) y restauración de datos

Un respaldo completo son **dos piezas**: la base de datos y la carpeta de imágenes. Una sin la otra deja el sistema inconsistente (filas que apuntan a fotos inexistentes, o fotos sin registro).

| Pieza                               | Ubicación                                              |
| ----------------------------------- | ------------------------------------------------------ |
| Base de datos (SQLite)              | `database/database.sqlite`                             |
| Base de datos (PostgreSQL/Supabase) | servidor remoto                                        |
| Imágenes de escaneos                | `storage/app/private/escaneos/`                        |
| Configuración                       | `.env` (guardarlo cifrado y **fuera** del repositorio) |

### Frecuencia recomendada

| Entorno                               | Frecuencia                           | Retención                      |
| ------------------------------------- | ------------------------------------ | ------------------------------ |
| Durante una campaña de ensayos activa | **Diaria**, al cerrar el laboratorio | 14 días                        |
| Operación normal                      | Semanal                              | 8 semanas                      |
| Antes de cada migración o despliegue  | **Siempre**, respaldo manual         | Hasta validar la versión nueva |

### Respaldo con SQLite (entorno vigente)

```powershell
# Windows PowerShell — detener la aplicación antes, o usar el comando sqlite3 de abajo
$f = Get-Date -Format "yyyy-MM-dd_HHmm"
New-Item -ItemType Directory -Force "C:\respaldos\escala\$f"
Copy-Item database\database.sqlite "C:\respaldos\escala\$f\database.sqlite"
Compress-Archive storage\app\private\escaneos "C:\respaldos\escala\$f\escaneos.zip"
Copy-Item .env "C:\respaldos\escala\$f\env.txt"
```

Respaldo **en caliente** (sin detener la aplicación), si se tiene el cliente `sqlite3`:

```bash
sqlite3 database/database.sqlite ".backup 'C:/respaldos/escala/database.sqlite'"
```

### Respaldo con PostgreSQL / Supabase

```bash
# Volcado completo
pg_dump "postgresql://<usuario>:<contraseña>@<host>:5432/<base>" -Fc -f escala_$(date +%F).dump

# Solo datos (sin esquema), útil si las migraciones reconstruyen el esquema
pg_dump "<cadena>" --data-only -Fc -f escala_datos_$(date +%F).dump
```

Supabase, además, ofrece respaldos automáticos en su panel; conviene **igual** conservar una copia propia, porque el plan gratuito limita la retención.

### Restauración

```bash
# 1. Poner la aplicación en mantenimiento
php artisan down

# 2a. SQLite: reemplazar el archivo
Copy-Item C:\respaldos\escala\<fecha>\database.sqlite database\database.sqlite -Force

# 2b. PostgreSQL
pg_restore --clean --if-exists -d "<cadena>" escala_<fecha>.dump

# 3. Restaurar las imágenes EN LA MISMA FECHA que la base de datos
Expand-Archive C:\respaldos\escala\<fecha>\escaneos.zip -DestinationPath storage\app\private -Force

# 4. Aplicar migraciones pendientes y limpiar cachés
php artisan migrate --force
php artisan optimize:clear

# 5. Verificar y reactivar
curl -i http://localhost:8000/up
php artisan up
```

**Verificación posterior obligatoria:** abrir un tratamiento con escaneos y comprobar que **las dos imágenes se ven**. Si no, la base de datos y la carpeta de imágenes no provienen del mismo momento.

## 6.2 Ubicación y lectura de registros del sistema (logs)

| Registro          | Ubicación                                                  | Qué contiene                                                                                                                                                                    |
| ----------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Aplicación        | `storage/logs/laravel.log`                                 | Un solo archivo (`LOG_STACK=single`): excepciones, errores del análisis, fotos rechazadas                                                                                       |
| Errores de Python | dentro de `laravel.log`                                    | `AnalizadorTallo` registra `Log::error('Falló el análisis del tallo', ['codigo' => …, 'error' => <stderr>])`                                                                    |
| Fotos rechazadas  | `laravel.log`, nivel `info`                                | `EscaneoController` y `AnalizarTalloRequest` registran motivo, nombre del archivo, tamaño en KB y tipo real. **Sirve para calibrar los umbrales** del análisis con fotos reales |
| Servidor web      | salida de `php artisan serve`, o los logs de Nginx/PHP-FPM | Peticiones y errores 500                                                                                                                                                        |
| CI                | pestaña _Actions_ del repositorio en GitHub                | Resultado de `composer ci:check` por _pull request_                                                                                                                             |

Lectura:

```bash
php artisan pail                        # visor en vivo, con colores (laravel/pail)
php artisan pail --filter="tallo"       # solo lo relacionado con el análisis

# Sin Pail:
Get-Content storage\logs\laravel.log -Tail 100 -Wait     # PowerShell
tail -f storage/logs/laravel.log                         # Linux/macOS
```

Recomendaciones de operación:

- En producción, `LOG_LEVEL=warning` para que el archivo no crezca con mensajes de depuración.
- `laravel.log` **no se rota** con la configuración `single`. Si crece demasiado, cambiar `LOG_STACK` a `daily` (rotación diaria, 14 días por defecto) o archivarlo manualmente.
- El log **puede contener nombres de archivo de las fotos**; tratarlo como información interna del laboratorio.

## 6.3 Solución de problemas frecuentes (troubleshooting)

### 1. HTTP 503 "No se pudo analizar la imagen"

**Síntoma:** el escaneo falla siempre, con cualquier foto.

**Causa:** Laravel no pudo ejecutar Python. Es, de lejos, el problema más común en una instalación nueva.

**Diagnóstico y solución:**

```bash
# a) ¿Existe el entorno virtual?
ls python/.venv/Scripts/python.exe    # Windows
ls python/.venv/bin/python            # Linux/macOS

# b) Probar el script a mano con una foto cualquiera
python/.venv/Scripts/python python/analizar_tallo.py C:\ruta\foto.jpg
#   → debe imprimir un JSON con "porcentaje"
#   → "ModuleNotFoundError: cv2" ⇒ faltan dependencias:
python/.venv/Scripts/pip install -r python/requirements.txt

# c) Ver el error exacto que registró Laravel
php artisan pail --filter="tallo"

# d) Si el intérprete está en otro lugar, fijarlo en .env y limpiar la caché
#    ESCALA_PYTHON="C:\ruta\a\python.exe"
php artisan config:clear
```

Si el log dice _timeout_, subir `ESCALA_TIMEOUT` (por defecto 60 s) o reducir el tamaño de las fotos.

### 2. HTTP 422 al subir la foto, o "No se pudo subir la imagen"

**Causa A — límites de PHP.** La aplicación acepta 10 MB, pero PHP puede estar configurado por debajo. Verificar y corregir en `php.ini`:

```ini
upload_max_filesize = 12M
post_max_size = 14M
```

(`php --ini` indica qué archivo se está usando; reiniciar el servidor tras el cambio.)

**Causa B — carpeta temporal en Windows.** PHP rechaza las subidas con _"missing temporary directory"_ si `php artisan serve` no recibe las variables `TEMP`/`TMP`. **Ya está resuelto en el código** (`AppServiceProvider` agrega `TEMP`, `TMP` y `TMPDIR` a `ServeCommand::$passthroughVariables`); si reaparece, comprobar que esas variables existan en el entorno del usuario que ejecuta el servidor.

**Causa C — la foto sí es inválida.** Si el mensaje es "La foto está desenfocada", "muy oscura", "No se detectó el tallo" o "No se pudo separar el tallo del fondo", el rechazo es correcto: es la validación de calidad de §3.4.1. Tomar la foto de nuevo sobre **fondo liso**, con buena luz y a unos 15 cm, según el protocolo.

### 3. Error de conexión a la base de datos: "could not find driver" (PostgreSQL)

**Síntoma:** al cambiar a `DB_CONNECTION=pgsql` para usar Supabase, Laravel no conecta, pero en otra terminal sí funciona.

**Causa:** se está ejecutando con un PHP distinto. En Windows suelen coexistir **Laravel Herd** (con `pdo_pgsql`) y una instalación _Herd Lite_ que queda primero en el `PATH` de Git Bash y **no** trae esa extensión.

**Solución:**

```powershell
php -m | Select-String pdo          # ¿aparece pdo_pgsql?
(Get-Command php).Source            # ¿qué php se está usando?
```

Ejecutar Artisan y Composer desde **PowerShell con el PHP de Herd**, o habilitar `extension=pdo_pgsql` en el `php.ini` correspondiente. Para desarrollo local, dejar `DB_CONNECTION=sqlite` evita el problema por completo.

### 4. La interfaz se ve sin estilos, o la página queda en blanco

**Causa:** los archivos compilados de Vite no existen, o el navegador busca el _dev server_ que ya no está corriendo.

**Solución:**

```bash
npm install
npm run build          # producción: genera public/build
# o, para desarrollo con recarga en caliente:
composer run dev       # levanta PHP + Vite + logs
php artisan optimize:clear
```

Si la consola del navegador muestra peticiones a `http://127.0.0.1:5173` que fallan, es que quedó un `public/hot` de una sesión anterior: basta volver a compilar (`npm run build`) o levantar Vite.

### 5. La cámara no abre en el celular

**Causa:** los navegadores solo permiten `getUserMedia` en **contextos seguros**: `localhost` o **HTTPS**. Entrar por `http://192.168.x.x:8000` deja la cámara bloqueada.

**Soluciones:** usar la opción de **importar una foto** desde la galería (funciona siempre); servir la aplicación por HTTPS; o, para pruebas, habilitar el origen como seguro en las banderas del navegador (solo en equipos del laboratorio).

### 6. HTTP 403 después de iniciar sesión correctamente

**Causa:** el rol de la cuenta no corresponde a la sección. Es el comportamiento esperado de `VerificarRol`.

**Verificación:**

```bash
php artisan tinker
>>> App\Models\User::where('email','laboratorista@escala.test')->value('rol');
```

Corregir el rol desde `/jefe/usuarios` con una cuenta de Jefe de laboratorio.

### 7. HTTP 419 "Page Expired" al enviar un formulario

**Causa:** el token CSRF venció (la pestaña estuvo abierta más de `SESSION_LIFETIME = 120` minutos) o se perdió la sesión.

**Solución:** recargar la página y reenviar. Si ocurre constantemente, revisar que `APP_KEY` no haya cambiado (cambiarla invalida todas las sesiones y cookies) y que la tabla `sessions` exista y sea escribible.

### 8. El seeder falla: "Define SEED_PASSWORD en .env"

**Causa:** por diseño, no hay contraseña por defecto para los usuarios de prueba.

**Solución:** agregar `SEED_PASSWORD=` con al menos **12 caracteres** en `.env`, ejecutar `php artisan config:clear` y volver a correr `php artisan db:seed`.

### 9. Las imágenes de un escaneo no se ven (404)

**Causa:** el archivo no está en `storage/app/private/escaneos/...` — típicamente tras restaurar una base de datos sin restaurar las imágenes del mismo momento (§6.1), o tras mover el proyecto de carpeta.

**Verificación:** tomar `imagen_original` de la fila en `escaneos` y comprobar que ese archivo exista bajo `storage/app/private/`.

### 10. Las fechas aparecen corridas un día

**Causa conocida:** `config/app.php` tiene `'timezone' => 'UTC'`, mientras que el laboratorio opera en el horario de Nayarit (**UTC−7**, zona `America/Mazatlan`). Un escaneo hecho después de las **17:00** locales se guarda con la fecha del día siguiente en UTC, y `today()` puede proponer una fecha de inicio distinta a la del calendario local.

**Comprobado:** un escaneo creado el 30/11/2026 a las 17:48 locales quedó con `created_at = 2026-12-01 00:48:53` y sus imágenes se archivaron en `escaneos/2026/12/`. Evidencia completa en `docs/EVIDENCIAS_TECNICAS.md` §4.e.

**Mitigación / pendiente:** cambiar la zona horaria de la aplicación a `America/Mazatlan` (o la que corresponda al laboratorio) y verificar los filtros por rango de fechas. **No está resuelto en la versión descrita en este manual.**

---

# Anexos

## Anexo A. Credenciales de prueba por rol de usuario

Cuentas que crea `php artisan db:seed` (`UsuariosSeeder`). Todas comparten la contraseña definida en `SEED_PASSWORD`.

| Rol                           | Usuario (correo)            | Contraseña               | Acceso que permite probar                                                                              |
| ----------------------------- | --------------------------- | ------------------------ | ------------------------------------------------------------------------------------------------------ |
| Jefe de laboratorio           | `jefe@escala.test`          | valor de `SEED_PASSWORD` | Control total: todos los tratamientos, comparación, filtro por laboratorista y CRUD de usuarios        |
| Laboratorista                 | `laboratorista@escala.test` | valor de `SEED_PASSWORD` | Escanear, iniciar y editar sus tratamientos, historial propio, comparación, exportar CSV               |
| Productor                     | `productor@escala.test`     | valor de `SEED_PASSWORD` | Escanear sin guardar y "Mis resultados" (en construcción). **No** accede al módulo de laboratorio      |
| Laboratorista **desactivado** | `inactivo@escala.test`      | valor de `SEED_PASSWORD` | Comprobar el bloqueo: el login responde "Tu cuenta está desactivada. Contacta al Jefe de laboratorio." |

En el entorno de demostración actual, `SEED_PASSWORD` es la contraseña anotada en `usuariosprueba.txt` en la raíz del repositorio.

> **Advertencia de seguridad.** Estas cuentas existen únicamente para evaluar el sistema.
> **Antes de poner el sistema en producción:**
>
> 1. Eliminar las cuatro cuentas `@escala.test` (o desactivarlas y cambiarles la contraseña).
> 2. Vaciar `SEED_PASSWORD` en el `.env` de producción y **no** ejecutar `db:seed`.
> 3. Borrar `usuariosprueba.txt` del repositorio.
> 4. Crear la cuenta real del Jefe de laboratorio y, desde ella, dar de alta al personal.

## Anexo B. Glosario de términos técnicos y de negocio

**Técnicos**

- **bcrypt** — Función de hash para contraseñas con costo configurable (`BCRYPT_ROUNDS = 13`). Está diseñada para ser lenta y encarecer los ataques por fuerza bruta.
- **CSRF** _(Cross-Site Request Forgery)_ — Ataque en que otro sitio envía peticiones usando la sesión de la víctima. Se previene con un token por sesión; si vence, el servidor responde **419**.
- **DER** _(Diagrama Entidad-Relación)_ — Representación de tablas, llaves y cardinalidades. El de este proyecto se genera desde `docs/modelo-er.dbml`.
- **Factory** — Clase que genera registros falsos para las pruebas automatizadas (`UserFactory`, `EscaneoFactory`).
- **Fortify** — Paquete oficial de Laravel que implementa login, 2FA, passkeys y confirmación de contraseña sin imponer vistas.
- **Inertia.js** — Puente que permite que un backend tradicional (Laravel) renderice una interfaz SPA (React) sin construir una API REST: el servidor indica qué componente mostrar y con qué `props`.
- **LAB (CIELAB)** — Espacio de color con un eje de luminosidad (L\*) y dos de cromaticidad (a\*: verde-rojo, b\*: azul-amarillo). Se usa en el análisis porque separa el brillo del tono, lo que hace la detección de lesiones menos sensible a la iluminación que RGB.
- **Máscara binaria** — Imagen de dos valores que marca qué píxeles pertenecen a algo (el tallo, la lesión). Es el resultado intermedio de cada etapa del análisis.
- **Middleware** — Capa que intercepta cada petición antes del controlador. Aquí decide si la sesión vive, si la cuenta está activa y si el rol corresponde.
- **Migración** — Archivo versionado que describe un cambio en el esquema de la base de datos y cómo revertirlo.
- **Passkey / WebAuthn** — Credencial criptográfica ligada al dispositivo (huella, PIN, llave física) que permite iniciar sesión sin contraseña.
- **Policy** — Clase que responde "¿este usuario puede hacer esto con **este** registro?". Complementa al rol, que solo filtra secciones completas.
- **RBAC** _(Role-Based Access Control)_ — Control de acceso por roles. Aquí: `laboratorista`, `productor`, `jefe_laboratorio`.
- **Seed** — Script que carga los datos iniciales indispensables (en este sistema, los usuarios de prueba).
- **Throttle / rate limiting** — Límite de peticiones por minuto. Protege el login (5) y el análisis de imagen (20), que es costoso.
- **TOTP** _(Time-based One-Time Password)_ — Código de 6 dígitos que cambia cada 30 segundos, generado por una app autenticadora. Es el segundo factor del sistema.
- **Wayfinder** — Paquete de Laravel que genera _helpers_ y tipos de TypeScript a partir de las rutas de PHP, de modo que el frontend no escriba URLs a mano.

**De negocio (dominio del laboratorio)**

- **Entrenudo** — Porción del tallo de caña entre dos nudos. Es la unidad que se corta longitudinalmente y se fotografía.
- **Escaneo** — En este sistema, una medición: la foto de un tallo más su porcentaje de daño, nivel, áreas en píxeles y la imagen con las lesiones marcadas.
- **Incubación** — Periodo en que los tallos inoculados se mantienen a temperatura controlada (el protocolo de la tesis usa 14 días a 25 °C y 90 % de humedad relativa) para que la enfermedad avance.
- **Levadura de biocontrol** — Microorganismo (p. ej. _M. guilliermondii_) que se aplica al tallo para frenar la podredumbre. Desde el 13/11/2026 **no es un campo propio**: cuando se comparan levaduras, el cambio de levadura _es_ el tratamiento, así que se escribe en su nombre.
- **Lote** — Parcela o conjunto de caña del que provienen los tallos de un ensayo.
- **Necrosis** — Muerte del tejido; en la foto se ve como manchas oscuras o negras. Es lo que el análisis detecta junto con los halos rojos y marrones.
- **Nivel de severidad (0–5)** — Clasificación del daño según la escala diagramática de la tesis: 0 Sano, 1 Leve, 2 Moderado bajo, 3 Moderado alto, 4 Severo, 5 Muy severo.
- **Número de caña** (`numero_cana`) — Etiqueta que identifica cada tallo dentro de un tratamiento (p. ej. "Caña 5"), para poder seguirlo entre mediciones.
- **Porcentaje de daño** — Área lesionada ÷ área total del corte del tallo × 100. Es la medida objetiva que sustituye la estimación visual.
- **Tratamiento** — Ensayo sobre un lote: agrupa todos los escaneos hechos bajo las mismas condiciones. El primer escaneo lo inicia; se cierra cuando ya no debe admitir mediciones.
- **Variedad** — Cultivar de caña de azúcar del que proviene la muestra.

## Anexo C. Códigos de error y licencias

### Mensajes de error propios del sistema

El sistema **no** usa códigos tipo `ERR_01`: devuelve códigos HTTP estándar con mensajes en español legibles para el usuario. Esta es la tabla de referencia para soporte.

| Origen                            | Código HTTP | Mensaje exacto                                                                              | Significado / acción                                 |
| --------------------------------- | ----------- | ------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| `analizar_tallo.py`               | 422         | "No se detectó el tallo, toma la foto de nuevo."                                            | El tallo ocupa menos del 3 % de la imagen            |
| `analizar_tallo.py`               | 422         | "No se pudo separar el tallo del fondo. Colócalo sobre un fondo liso."                      | El tallo ocupa más del 97 %: fondo no distinguible   |
| `analizar_tallo.py`               | 422         | "La foto está muy oscura. Tómala de nuevo con mejor iluminación."                           | Brillo medio dentro del tallo por debajo de 50       |
| `analizar_tallo.py`               | 422         | "La foto está desenfocada. Mantén el celular quieto y tómala de nuevo."                     | Nitidez en el contorno por debajo del umbral         |
| `analizar_tallo.py`               | 422         | "No se pudo leer la imagen. Usa una foto JPG, PNG o WEBP."                                  | Archivo corrupto o formato no soportado              |
| `analizar_tallo.py`               | 422         | "La máscara corregida debe tener el mismo tamaño que la foto analizada."                    | La máscara editada no coincide con la imagen         |
| `AnalizarTalloRequest`            | 422         | "La imagen supera el tamaño máximo de 10 MB."                                               | Reducir la foto                                      |
| `AnalizarTalloRequest`            | 422         | "Formato no válido. Usa una imagen JPG, PNG o WEBP."                                        | El **contenido** del archivo no es una imagen válida |
| `EscaneoController`               | 422         | "El tratamiento está cerrado; ya no admite escaneos."                                       | Reabrir el tratamiento desde su ficha                |
| `AnalizadorTallo`                 | 503         | "No se pudo analizar la imagen. Intenta de nuevo."                                          | Fallo del proceso Python: ver §6.3.1 y el log        |
| `VerificarRol`                    | 403         | "No tienes permiso para acceder a esta sección."                                            | El rol no corresponde                                |
| `VerificarCuentaActiva` / Fortify | 401 / 422   | "Tu cuenta está desactivada. Contacta al Jefe de laboratorio."                              | Cuenta con `activo = false`                          |
| `UsuariosController`              | 302 + toast | "Ese usuario ya tiene escaneos o tratamientos. Desactiva la cuenta en lugar de eliminarla." | Protección del historial (`RESTRICT`)                |
| `UsuariosController`              | 302 + toast | "No puedes eliminar tu propia cuenta."                                                      | Protección contra quedarse sin administrador         |
| Laravel                           | 419         | "Page Expired"                                                                              | Token CSRF vencido: recargar                         |
| Laravel                           | 429         | —                                                                                           | Límite por minuto excedido                           |

### Licencias

| Componente                                                          | Licencia                                                                                                                                               |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Laravel, React, Inertia.js, Tailwind CSS, Radix UI, lucide-react    | MIT                                                                                                                                                    |
| OpenCV (`opencv-python-headless`)                                   | Apache 2.0                                                                                                                                             |
| NumPy                                                               | BSD-3-Clause                                                                                                                                           |
| Esqueleto del proyecto (`composer.json` declara `"license": "MIT"`) | MIT                                                                                                                                                    |
| **Software entregado al cliente**                                   | **[por confirmar]** — debe acordarse con el laboratorio y con el ITTepic antes de la entrega formal, sobre todo por la relación con la tesis de origen |

El listado completo y exacto de dependencias con sus versiones está en `composer.lock`, `package-lock.json` y `python/requirements.txt`.

---

## Apéndice. Pendientes técnicos conocidos al 29/11/2026

Resumen de lo que este manual documenta como incompleto, para la planeación del equipo:

| #   | Pendiente                                                                                         | Sección | Prioridad sugerida                     |
| --- | ------------------------------------------------------------------------------------------------- | ------- | -------------------------------------- |
| 1   | Confirmar con Natalia los cortes entre niveles de la escala (hoy son puntos medios)               | §3.4.3  | **Alta** (afecta todos los resultados) |
| 2   | Arreglar las 2 pruebas desactualizadas que mantienen la CI en rojo                                | §2.6    | **Alta**                               |
| 3   | Zona horaria en UTC: las fechas pueden correrse un día                                            | §6.3.10 | **Alta**                               |
| 4   | Despliegue: `Dockerfile` con PHP + Python, disco persistente para las imágenes, Render + Supabase | §2.5    | Media                                  |
| 5   | Interfaz para otorgar accesos temporales a tratamientos                                           | §3.4.8  | Media                                  |
| 6   | Pantalla "Mis resultados" del Productor                                                           | §3.4.8  | Media                                  |
| 7   | Módulo de avances (la tabla ya existe)                                                            | §3.4.8  | Baja                                   |
| 8   | Limpiar columnas sin uso (`condiciones`, `adjuntos`) o darles función                             | §4.2    | Baja                                   |
| 9   | Rotación de logs (`LOG_STACK=daily`) para producción                                              | §6.2    | Baja                                   |
| 10  | Colección de Postman para `POST /escanear`, si el cliente la pide                                 | §5.2    | Baja                                   |

---

_Fin del Manual Técnico — Proyecto Escala, versión 1.0 (29 de noviembre de 2026)._
