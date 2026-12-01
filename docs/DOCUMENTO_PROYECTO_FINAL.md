# Documento de Proyecto Final

## Proyecto Escala — Cuantificación automática de daño en tallos de caña de azúcar

---

# 1. Resumen ejecutivo

## 1.1 Portada

|                                      |                                                                                                                                                                                                                                                                       |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Nombre del proyecto**              | Proyecto Escala                                                                                                                                                                                                                                                       |
| **Materia / taller**                 | Taller Full Stack — Instituto Tecnológico de Tepic (ITTepic)                                                                                                                                                                                                          |
| **Número de equipo**                 | 12                                                                                                                                                                                                                                                                    |
| **Integrantes**                      | **Herrera Carvajal Ángel Rafael** — No. de control **C22400475** — Backend, análisis de imagen, base de datos, CI (GitHub: `@leafarsize`)<br>**Díaz Rodríguez Fernando** — No. de control **[por confirmar]** — UX/UI, diseño en Figma, interfaces (GitHub: `fercho`) |
| **Cliente / usuario final**          | Laboratorio de fitopatología del ITTepic. El protocolo, la escala de severidad y las imágenes de referencia provienen de la tesis de **Natalia Tapia** (ITTepic, 2026)                                                                                                |
| **Repositorio de GitHub**            | https://github.com/leafarsize/laravel-login — rama por defecto: `dev`                                                                                                                                                                                                 |
| **Tablero Kanban (Notion)**          | https://app.notion.com/p/3f964978bf2c809d98a3f891b73c760e?v=3f964978bf2c808ab104000c96ac8a2a                                                                                                                                                                          |
| **Proyecto desplegado**              | **No desplegado** (ver §1.3 y §7.3)                                                                                                                                                                                                                                   |
| **Versión entregada**                | commit `7645d53`, 29 de noviembre de 2026                                                                                                                                                                                                                             |
| **Fecha de este documento**          | 30 de noviembre de 2026                                                                                                                                                                                                                                               |
| **Documento técnico complementario** | `docs/MANUAL_TECNICO.md` (manual técnico completo)                                                                                                                                                                                                                    |

> Los datos marcados **[por confirmar]** debe completarlos el equipo antes de entregar: no se inventaron aquí.

## 1.2 Descripción del producto

**El problema.** Para medir qué tanto avanzó la podredumbre en un tallo de caña, el laboratorio corta entrenudos a lo largo, los incuba y después **estima a ojo** qué porcentaje de la superficie del corte está dañado. Esa estimación es lenta, varía entre personas y no deja evidencia: dos laboratoristas pueden ver el mismo tallo y reportar niveles de severidad distintos, lo que debilita la comparación entre tratamientos.

**La solución.** Proyecto Escala convierte esa estimación en una medición. El usuario toma una foto del corte con el celular o la computadora y el sistema:

1. separa el tallo del fondo,
2. detecta el tejido lesionado (manchas negras, rojizas y marrón oscuro),
3. calcula el **porcentaje exacto de área dañada**,
4. lo clasifica en la **escala de severidad de 0 a 5** de la tesis, y
5. guarda la medición dentro de un **tratamiento** (un ensayo), con su foto original y la foto con las lesiones resaltadas.

Con eso, el laboratorio puede seguir la evolución de un ensayo tallo por tallo, **comparar el daño promedio entre tratamientos** con su desviación estándar y exportar todo a Excel para el análisis estadístico de la tesis.

**Usuarios.** Tres roles: **Jefe de laboratorio** (ve y administra todo, incluidas las cuentas), **Laboratorista** (escanea y lleva sus tratamientos) y **Productor** (dueño del cultivo; obtiene un análisis sin que se guarde).

## 1.3 Alcance final: lo entregado frente a lo planeado

El plan original está en el documento de diseño `docs/Diagrama de flujo de usuarios (ISO 9241-210).md` (Fase 3, prototipado) y en el tablero de Notion. Esta es la comparación honesta.

### Cambios de rumbo respecto al plan

| Planeado                                           | Entregado                                                                                | Por qué cambió                                                                                                                                                                                             |
| -------------------------------------------------- | ---------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Analizar **hojas** de caña                         | Analizar **tallos** (entrenudos cortados a lo largo)                                     | Al probar con el material de Natalia quedó claro que la enfermedad se evalúa en el corte del entrenudo, no en la hoja. Se renombró hasta la columna de la base de datos (`area_hoja_px` → `area_tallo_px`) |
| Campo **levadura** en el tratamiento               | Se eliminó; el factor comparado se escribe en el **nombre** del tratamiento              | Petición del laboratorio (13/11/2026): cuando se comparan levaduras distintas, el cambio de levadura _es_ el tratamiento                                                                                   |
| **Duración** fija (7/14/21/28 días)                | **Fecha de término** en calendario y duración **calculada**                              | Cada persona incuba por periodos distintos                                                                                                                                                                 |
| Recuperación de contraseña **por correo**          | El **Jefe de laboratorio asigna** la contraseña desde el CRUD                            | Decisión del 13/11/2026: no hay servidor de correo y el laboratorio prefiere control directo                                                                                                               |
| **PostgreSQL en Supabase** como base de producción | **SQLite** local y en la red del laboratorio (Postgres queda configurado pero comentado) | El despliegue no se concretó; la demo corre en la LAN                                                                                                                                                      |

### Funcionalidad planeada que **no** se entregó

| Pendiente                                                                 | Estado real                                                                                                                                                                                                |
| ------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Avances** del tratamiento (cronograma con notas y fotos de seguimiento) | La tabla `avances` existe en la base de datos, pero **no hay modelo, pantalla ni endpoint**. Flujo 2 del documento ISO: incompleto                                                                         |
| **Accesos temporales** a un tratamiento ajeno                             | El permiso funciona en el backend (`scopeVisiblesPara`, `AccesoTratamiento`, Policies), pero **no hay pantalla para otorgarlo**. Flujo 3 del documento ISO: solo la mitad (cerrar tratamiento sí funciona) |
| **Adjuntos** (JPG/PNG/PDF) en el tratamiento                              | Columna `adjuntos` creada, sin uso                                                                                                                                                                         |
| Pantalla **"Mis resultados"** del Productor                               | Es un marcador de posición ("Próximamente")                                                                                                                                                                |
| **Despliegue público** (Render + Supabase)                                | No hecho: no existe `Dockerfile` ni `render.yaml`                                                                                                                                                          |
| **API externa de terceros**                                               | No se integró ninguna. §4 documenta las APIs que el sistema sí consume (navegador, biblioteca y proceso local)                                                                                             |

### Funcionalidad entregada que **no** estaba planeada

| Añadido                                                                            | Valor que aporta                                                                                                               |
| ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| **Editor de máscara** (corrección manual del daño detectado)                       | Válvula de escape cuando el algoritmo se equivoca con una foto difícil: el usuario corrige a mano y el porcentaje se recalcula |
| **Comparación entre tratamientos** con promedio y **desviación estándar muestral** | Responde la pregunta real de la tesis: ¿cuál tratamiento dejó menos daño?                                                      |
| **Exportación a Excel (CSV con BOM UTF-8)** en tres variantes                      | El análisis estadístico se hace fuera del sistema; sin esto el dato quedaba encerrado                                          |
| **Guía de usuario automática en pantalla** (`asistente-guia.tsx`, 1 350 líneas)    | Capacitación sin manual: el sistema se explica solo, paso a paso, en cada pantalla                                             |
| **2FA (TOTP) y passkeys/WebAuthn**                                                 | Vienen de Fortify y se dejaron habilitadas: segundo factor y acceso sin contraseña                                             |
| **Marco de alineación y cámara para móvil**                                        | Fotos más repetibles, que es lo que hace comparables las mediciones                                                            |
| **Número de caña** por escaneo                                                     | Permite seguir el mismo tallo entre mediciones                                                                                 |
| **Filtros y búsqueda** (nombre, laboratorista, rango de fechas) y paginación       | El historial sigue siendo usable cuando hay muchos ensayos                                                                     |
| **Validación automática de calidad de la foto**                                    | Rechaza fotos oscuras, desenfocadas o sin tallo antes de dar un número falso                                                   |

## 1.4 Objetivos cumplidos

| #   | Objetivo                                                                               | Estado                    | Evidencia                                                                                                             |
| --- | -------------------------------------------------------------------------------------- | ------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| 1   | Medir de forma automática y reproducible el porcentaje de daño en el corte de un tallo | **Cumplido**              | `python/analizar_tallo.py`; validación contra las 56 imágenes de la tesis en `python/evaluacion/`                     |
| 2   | Clasificar el daño en la escala de severidad 0–5 de la tesis                           | **Cumplido**              | `config/escala.php`; los cortes entre niveles quedan pendientes de confirmar con Natalia                              |
| 3   | Rechazar fotos que no sirven, en lugar de reportar un número equivocado                | **Cumplido**              | Umbrales de brillo, nitidez y área en `validar_tallo`/`validar_calidad`                                               |
| 4   | Permitir corregir a mano la detección cuando el algoritmo falla                        | **Cumplido (extra)**      | `components/editor-mascara.tsx`, modo `--revisar` / `--mascara`                                                       |
| 5   | Agrupar las mediciones en tratamientos y conservar el historial con sus imágenes       | **Cumplido**              | Tablas `tratamientos` y `escaneos`; disco privado `storage/app/private`                                               |
| 6   | Tres roles con acceso restringido por sección y por registro                           | **Cumplido**              | `VerificarRol`, `TratamientoPolicy`, `EscaneoPolicy`; pruebas `RolesYAccesoTest`, `VerificarRolTest`                  |
| 7   | Inicio de sesión seguro, sin registro público, con bloqueo de cuentas                  | **Cumplido**              | Fortify + `VerificarCuentaActiva`; pruebas `AuthenticationTest`, `CuentaDesactivadaTest`, `RegistroDeshabilitadoTest` |
| 8   | Administración de usuarios por el Jefe de laboratorio                                  | **Cumplido**              | CRUD en `/jefe/usuarios`; protege el historial y la cuenta propia                                                     |
| 9   | Comparar tratamientos y exportar resultados para la tesis                              | **Cumplido**              | `/laboratorio/comparar` y tres exportaciones CSV                                                                      |
| 10  | Interfaz usable desde el celular en el laboratorio                                     | **Cumplido parcialmente** | Diseño adaptable y cámara con marco; la cámara exige HTTPS, así que por IP de la LAN se usa "importar foto"           |
| 11  | Integración continua que bloquee código roto                                           | **Cumplido parcialmente** | GitHub Actions corre formato, tipos y 115 pruebas; **2 pruebas desactualizadas la mantienen en rojo**                 |
| 12  | Publicar el sistema en una URL con HTTPS                                               | **No cumplido**           | Ver §1.3 y §6.1                                                                                                       |
| 13  | Integrar al menos una API externa de terceros                                          | **No cumplido**           | Ver §4, que documenta en su lugar las APIs realmente utilizadas                                                       |

**Resultado global:** de 13 objetivos, **9 cumplidos**, **2 cumplidos parcialmente** y **2 no cumplidos**.

---

# 2. Documentación del producto

## 2.2 Mapa del sitio

### Diagrama de navegación

```
                        ┌─────────────────────┐
                        │   /  (raíz)         │
                        │   redirige a login  │
                        └──────────┬──────────┘
                                   ▼
                        ┌─────────────────────┐
                        │  /login             │  ← sin sesión
                        │  correo + contraseña│
                        │  o passkey          │
                        └──────────┬──────────┘
                                   │ ¿2FA activado?
                                   ├──► /two-factor-challenge
                                   ▼
                        ┌─────────────────────┐
                        │  /dashboard         │  Panel de servicios
                        │  (los tres roles)   │  tarjetas según el rol
                        └──────────┬──────────┘
                                   │
        ┌──────────────────────────┼───────────────────────────┬──────────────────┐
        ▼                          ▼                           ▼                  ▼
┌───────────────┐   ┌────────────────────────────┐   ┌──────────────────┐  ┌─────────────┐
│ /escanear     │   │ /laboratorio/...           │   │ /jefe/usuarios   │  │ /productor/ │
│ LOS 3 ROLES   │   │ LABORATORISTA + JEFE       │   │ SOLO JEFE        │  │ resultados  │
│               │   │                            │   │                  │  │ SOLO        │
│ · cámara      │   │ · tratamientos (historial) │   │ · lista          │  │ PRODUCTOR   │
│ · importar    │   │ · tratamientos/{id}        │   │ · usuarios/nuevo │  │             │
│ · editor de   │   │ · comparar                 │   │ · editar         │  │ (en         │
│   máscara     │   │ · exportar (CSV ×3)        │   │ · eliminar       │  │  construc-  │
│ · resultado   │   │ · escaneos/{id}/imagen     │   │                  │  │  ción)      │
└───────────────┘   └────────────────────────────┘   └──────────────────┘  └─────────────┘
        │
        └──► al guardar, el escaneo entra a un tratamiento  ─────┐
                                                                 ▼
                                              /laboratorio/tratamientos/{id}

    Transversal (con sesión, cualquier rol):
    /settings/profile  (nombre, correo, 2FA, passkeys)   ·   /settings/appearance  (tema)
    Guía de usuario automática superpuesta en todas las pantallas
```

### Tabla de funcionalidades por pantalla

| #   | Pantalla                  | Ruta                             | Rol                      | Funcionalidad                                                                                                                                                                 |
| --- | ------------------------- | -------------------------------- | ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Inicio de sesión          | `/login`                         | público                  | Autenticación por correo y contraseña o passkey; bloqueo tras 5 intentos por minuto; mensaje de cuenta desactivada                                                            |
| 2   | Reto de doble factor      | `/two-factor-challenge`          | público con login previo | Código TOTP o código de recuperación                                                                                                                                          |
| 3   | Panel de servicios        | `/dashboard`                     | los 3                    | Tarjetas de acceso a los servicios que corresponden al rol                                                                                                                    |
| 4   | Escanear tallo            | `/escanear`                      | los 3                    | Tratamiento nuevo o existente, número de caña, captura con cámara o importación, vista previa, análisis                                                                       |
| 5   | Editor de máscara         | dentro de `/escanear`            | laboratorista, jefe      | Corregir a mano el daño detectado (marcar/borrar, grosor de pincel, restablecer)                                                                                              |
| 6   | Resultado                 | dentro de `/escanear`            | los 3                    | Porcentaje, nivel 0–5, etiqueta, imagen con lesiones resaltadas; guardar o escanear el siguiente                                                                              |
| 7   | Historial de tratamientos | `/laboratorio/tratamientos`      | laboratorista, jefe      | Tarjetas con promedio, desviación y último tallo; búsqueda, filtro por laboratorista (solo jefe), rango de fechas, paginación o vista completa, exportar CSV                  |
| 8   | Detalle del tratamiento   | `/laboratorio/tratamientos/{id}` | laboratorista, jefe      | Ficha del ensayo, promedio y desviación, todos los tallos en orden con sus dos imágenes, editar ficha, abrir/cerrar, eliminar escaneo, eliminar tratamiento, exportar detalle |
| 9   | Comparar tratamientos     | `/laboratorio/comparar`          | laboratorista, jefe      | Gráfica de barras con desviación estándar, hasta 12 tratamientos; filtros por nombre, fecha y estado; orden por promedio o fecha; exportar CSV                                |
| 10  | Usuarios                  | `/jefe/usuarios`                 | jefe                     | Lista alfabética con rol y estado; editar (incluida la contraseña); eliminar solo si no hay historial                                                                         |
| 11  | Nuevo usuario             | `/jefe/usuarios/nuevo`           | jefe                     | Alta con contraseña temporal y rol                                                                                                                                            |
| 12  | Mis resultados            | `/productor/resultados`          | productor                | **Marcador de posición**                                                                                                                                                      |
| 13  | Perfil                    | `/settings/profile`              | los 3                    | Nombre y correo; activar 2FA; administrar passkeys                                                                                                                            |
| 14  | Apariencia                | `/settings/appearance`           | los 3                    | Tema claro, oscuro o del sistema                                                                                                                                              |
| 15  | Estado del sistema        | `/up`                            | público                  | _Health check_                                                                                                                                                                |

## 2.3 Prototipos finales (UI/UX) y flujo de la información

El diseño nació en Figma (Sprint 1 y 2, responsable Fernando Díaz Rodríguez) y se implementó con **React 19 + Tailwind CSS 4 + shadcn/ui sobre Radix**, en la paleta institucional del Tec: azul `#0d52a0` como color primario, marino `#1b396a` y verde hoja `#15803d` como acento, con la escala de severidad codificada por color (verde el daño bajo, ámbar el medio, rojo el alto). Todas las pantallas funcionan en tema claro y oscuro y se adaptan a celular.

> **Pendiente de la entrega:** insertar aquí las capturas de pantalla finales. Se indica el lugar de cada una con `[CAPTURA]`.

### Flujo 1 — Escanear un tallo y guardarlo en un tratamiento (laboratorista)

Es el flujo central del producto.

```
[Login] ──► [Panel de servicios] ──► [Escanear tallo]
                                           │
        ┌──────────────────────────────────┴──────────────────────────────────┐
        │  PASO 1: ¿tratamiento nuevo o existente?                            │
        │  · Nuevo:     nombre · fecha de inicio · fecha de término · temp.    │
        │  · Existente: lista de tratamientos ABIERTOS que el usuario ve       │
        │               (muestra variedad, lote, nº de escaneos y la última    │
        │                caña registrada, para no repetir el número)          │
        │  PASO 2: número de caña (obligatorio)                                │
        └──────────────────────────────────┬──────────────────────────────────┘
                                           ▼
        ┌──────────────────────────────────────────────────────────────────────┐
        │  PASO 3: obtener la foto — tres caminos                              │
        │  a) Cámara con marco de alineación (navegador, contexto seguro)      │
        │  b) Cámara nativa del celular                                        │
        │  c) Subir o arrastrar un archivo (JPG/PNG/WEBP, máx. 10 MB)          │
        │  → Vista previa, con opción de quitar la foto y repetir              │
        │  → El navegador REDUCE la imagen antes de subirla                    │
        └──────────────────────────────────┬──────────────────────────────────┘
                                           ▼  POST /escanear (multipart)
        ┌──────────────────────────────────────────────────────────────────────┐
        │  PASO 4: análisis (Python + OpenCV)                                  │
        │  ¿La foto sirve?                                                     │
        │   NO → mensaje concreto y vuelve al paso 3:                          │
        │        "muy oscura" · "desenfocada" · "no se detectó el tallo" ·     │
        │        "no se pudo separar del fondo"                                │
        │   SÍ → continúa                                                      │
        └──────────────────────────────────┬──────────────────────────────────┘
                                           ▼
        ┌──────────────────────────────────────────────────────────────────────┐
        │  PASO 5 (opcional): revisión de la máscara                           │
        │  Lienzo con el daño detectado sobre la foto · marcar o borrar ·       │
        │  grosor del pincel · alternar Lesiones/Original · restablecer        │
        │  → Confirmar: el porcentaje se recalcula con la máscara corregida    │
        └──────────────────────────────────┬──────────────────────────────────┘
                                           ▼
        ┌──────────────────────────────────────────────────────────────────────┐
        │  PASO 6: resultado                                                   │
        │  Medidor con el % de daño · Nivel N de 5 + etiqueta ·                │
        │  imagen con lesiones en rojo y contorno del tallo en verde ·         │
        │  comparación lado a lado con la original                             │
        │  Acciones: ver el tratamiento · escanear el siguiente tallo          │
        └──────────────────────────────────────────────────────────────────────┘
```

**Flujo de la información en el paso 4–6:** la foto viaja al servidor, se valida (`AnalizarTalloRequest`), se autoriza el tratamiento destino (`Gate`), se ejecuta `analizar_tallo.py` como proceso hijo, se clasifica el porcentaje con `config/escala.php` y, **solo si el análisis salió bien**, se crean en una sola transacción el tratamiento (si es nuevo), el registro del escaneo y sus dos imágenes en el disco privado. El navegador recibe JSON y pinta el resultado sin recargar la página.

`[CAPTURA]` Pantalla de escaneo con el marco de alineación · `[CAPTURA]` Editor de máscara · `[CAPTURA]` Resultado con el medidor de severidad

### Flujo 2 — Seguir y cerrar un tratamiento (laboratorista / jefe)

```
[Panel] ──► [Historial de tratamientos]
                    │  filtros: nombre · laboratorista (solo jefe) · desde/hasta
                    │  cada tarjeta: nombre, temperatura, fechas, duración en días,
                    │  estado, nº de tallos, DAÑO PROMEDIO y DESVIACIÓN, último tallo
                    │
                    ├──► [Exportar CSV]  (respeta los filtros aplicados)
                    │
                    ▼
            [Detalle del tratamiento]
                    │  ficha + promedio + desviación + todos los tallos en orden
                    │  (cada uno con su % , nivel, fecha, autor y sus dos imágenes)
                    │
                    ├──► [Agregar otro tallo]  → vuelve al Flujo 1 con el tratamiento fijado
                    ├──► [Editar ficha]        → nombre, temperatura, variedad, lote,
                    │                             fechas, productor, notas, estado
                    ├──► [Eliminar un escaneo] → borra la foto que no sirvió, sin tocar el resto
                    ├──► [Cerrar tratamiento]  → ya no admite escaneos nuevos (reversible)
                    ├──► [Exportar detalle]    → CSV con una fila por tallo
                    └──► [Eliminar tratamiento]→ confirmación; borra escaneos e imágenes
```

`[CAPTURA]` Historial con filtros · `[CAPTURA]` Detalle con la lista de tallos

### Flujo 3 — Comparar tratamientos (laboratorista / jefe)

```
[Panel] ──► [Comparar]
                 │  filtros: nombre · rango de fechas · estado · orden (promedio | fecha)
                 │  los tratamientos SIN tallos se excluyen y se informa cuántos fueron
                 │  (una barra en cero se leería como "daño 0", no como "sin medir")
                 ▼
         [Gráfica de barras]  una barra por tratamiento, con su desviación estándar
                 │            selección de hasta 12 (más allá, los nombres no se leen)
                 │            el color de cada barra corresponde al nivel de severidad
                 └──► [Exportar CSV]  sin el tope de 12: en la hoja de cálculo caben todos
```

`[CAPTURA]` Gráfica de comparación

### Flujo 4 — Administrar usuarios (jefe de laboratorio)

```
[Panel] ──► [Usuarios]
                 │  lista alfabética: nombre, correo, rol, estado (activo/inactivo),
                 │  marca de "es tu cuenta" y si se puede eliminar
                 │
                 ├──► [Nuevo usuario] ── nombre · correo (único) · contraseña temporal
                 │                        · rol  → se crea con "debe cambiar contraseña"
                 ├──► [Editar] ── nombre · correo · contraseña (opcional) · rol · activo
                 │                 (nadie cambia su propio rol ni se desactiva solo)
                 └──► [Eliminar] ── solo si el usuario NO tiene historial; si lo tiene,
                                    el sistema pide desactivar la cuenta en su lugar
```

`[CAPTURA]` Lista de usuarios · `[CAPTURA]` Formulario de alta

### Guía de usuario automática (transversal)

La entrega incluye un **asistente en pantalla** que recorre paso a paso cada pantalla: resalta el elemento, explica para qué sirve y avanza con el usuario. Está definido como datos en `resources/js/lib/guia-pasos.ts` (un paso por control, con su `data-asistente`) y se pinta con `components/asistente-guia.tsx`. Sustituye al manual de usuario impreso: el sistema se explica solo.

`[CAPTURA]` Asistente guiando el formulario de escaneo

---

# 3. Documentación técnica

> Esta sección resume. El detalle completo —diccionario de datos campo por campo, especificación de cada endpoint, troubleshooting y respaldos— está en **`docs/MANUAL_TECNICO.md`**.

## 3.1 Arquitectura del sistema

**Patrón:** monolito Laravel con interfaz SPA acoplada por **Inertia.js** (_server-driven SPA_), más un **proceso Python** para el análisis de imagen. No es una API REST con cliente desacoplado: el servidor decide qué componente React renderizar y le entrega sus `props`.

```
Navegador (React 19 + Inertia)
      │  HTTP/HTTPS · cookie de sesión · CSRF
      ▼
Laravel 13 (PHP 8.4)
   Middleware → Controllers → FormRequests → Policies → Services → Models
      │                                  │                      │
      │ Process::run()                   │ PDO                  │ Storage
      ▼                                  ▼                      ▼
python/analizar_tallo.py        SQLite / PostgreSQL     storage/app/private
(OpenCV 4.14 + NumPy 2.5)       (usuarios, tratamientos,  escaneos/AAAA/MM/
contrato: JSON por stdout        escaneos, accesos,       <uuid>.jpg
+ código de salida 0/2/otro      avances, sessions…)     <uuid>-resaltada.jpg
```

### Organización de carpetas y archivos principales

```
laravel-login/
├── app/                        BACKEND (PHP)
│   ├── Enums/Rol.php                   los tres roles y su etiqueta
│   ├── Http/
│   │   ├── Controllers/                Escaneo · Tratamiento · Comparacion ·
│   │   │                               Usuarios · Settings/Profile
│   │   ├── Middleware/                 VerificarRol · VerificarCuentaActiva ·
│   │   │                               HandleInertiaRequests · HandleAppearance
│   │   └── Requests/                   validación y mensajes en español
│   ├── Models/                 User · Tratamiento · Escaneo · AccesoTratamiento
│   ├── Policies/               TratamientoPolicy · EscaneoPolicy
│   ├── Services/               ★ REGLAS DE NEGOCIO
│   │   ├── AnalizadorTallo.php         ejecuta Python y clasifica en la escala
│   │   ├── HistorialEscaneos.php       guarda/borra imágenes y escaneos (atómico)
│   │   └── ResumenDano.php             promedio y desviación estándar muestral
│   ├── Support/RangoFechas.php         filtro desde/hasta saneado
│   └── Providers/                      AppServiceProvider · FortifyServiceProvider
├── bootstrap/app.php           rutas, middleware, alias 'rol', health '/up'
├── config/
│   ├── escala.php              ★ CONFIGURACIÓN DEL DOMINIO: niveles 0–5,
│   │                             temperaturas, intérprete de Python, tope de MB
│   └── fortify.php             funciones de autenticación habilitadas
├── database/
│   ├── migrations/             16 migraciones
│   ├── seeders/                UsuariosSeeder (un usuario por rol)
│   └── factories/              datos falsos para las pruebas
├── python/
│   ├── analizar_tallo.py       ★ MOTOR DE ANÁLISIS (OpenCV)
│   ├── requirements.txt        opencv-python-headless, numpy
│   └── evaluacion/             validación del método contra las fotos de la tesis
├── resources/
│   ├── js/
│   │   ├── pages/              FRONTEND: una carpeta = una pantalla
│   │   ├── components/         visor-camara · editor-mascara · comparacion-barras ·
│   │   │                       asistente-guia · ui/ (shadcn)
│   │   ├── layouts/ hooks/ lib/ types/
│   │   └── routes/ actions/    GENERADOS por Wayfinder — no editar a mano
│   ├── css/app.css             Tailwind 4 y tokens de tema
│   └── views/app.blade.php     única plantilla Blade: raíz de Inertia
├── routes/
│   ├── web.php                 todas las rutas, agrupadas por rol
│   └── settings.php            perfil y apariencia
├── tests/Feature/              pruebas por función (auth, roles, escaneos…)
├── storage/app/private/        IMÁGENES de los escaneos (no públicas)
├── storage/logs/laravel.log    registro de la aplicación
└── docs/
    ├── MANUAL_TECNICO.md       manual técnico completo
    ├── DOCUMENTO_PROYECTO_FINAL.md   este documento
    ├── modelo-er.dbml          diagrama ER para dbdiagram.io
    └── Diagrama de flujo de usuarios (ISO 9241-210).md
```

**Separación de responsabilidades.** Controladores delgados (validar → autorizar → llamar al servicio → responder); reglas de negocio en `app/Services`; permisos por registro en `app/Policies`; umbrales del dominio en `config/escala.php`. `AnalizadorTallo` es la **única** clase PHP que sabe que existe Python: cambiar el algoritmo no toca el resto.

## 3.2 Modelado de datos

Diagrama editable en `docs/modelo-er.dbml` (se pega en dbdiagram.io para generar la imagen).

```
┌───────────────────────────────┐
│          usuarios             │
│ id PK · name · email (U)      │
│ password (bcrypt 13)          │
│ rol {laboratorista |          │
│      productor |              │
│      jefe_laboratorio}        │
│ activo · debe_cambiar_password│
│ creado_por FK→usuarios        │◄── auto-referencia (SET NULL)
│ two_factor_* · remember_token │
└───┬───────────┬───────────┬───┘
    │           │           │
    │ usuario_id│productor_id│ usuario_id
    │ RESTRICT  │ RESTRICT   │ RESTRICT
    ▼           ▼            │
┌──────────────────────────┐ │
│      tratamientos        │ │
│ id PK                    │ │
│ usuario_id   FK          │ │
│ productor_id FK          │ │
│ nombre                   │ │
│ temperatura              │ │
│ fecha_inicio · fecha_fin │ │
│ variedad · lote          │ │
│ condiciones · notas      │ │
│ adjuntos (sin uso)       │ │
│ estado {abierto|cerrado} │ │
│ cerrado_at               │ │
└──┬────────┬──────────┬───┘ │
   │        │          │     │
   │ 1:N    │ 1:N      │ 1:N │
   │ SET    │ CASCADE  │ CASCADE
   │ NULL   │          │     │
   ▼        ▼          ▼     │
┌───────────────┐ ┌──────────────────┐ ┌──────────────────┐
│   escaneos    │ │ accesos_         │ │ avances          │
│ id PK         │ │ tratamiento      │ │ (CREADA SIN USO) │
│ usuario_id FK─┼─┼─┐                │ │                  │
│ tratamiento_id│ │ │ tratamiento_id │ │ tratamiento_id FK│
│ numero_cana   │ │ │ usuario_id  FK─┼─┼─ usuario_id    FK│
│ imagen_       │ │ │ otorgado_por FK│ │ escaneo_id     FK│
│  original     │ │ │ expira_at      │ │ titulo · nota    │
│ imagen_       │ │ │ U(tratamiento, │ │ fotos            │
│  resaltada    │ │ │   usuario)     │ │ editado_at       │
│ porcentaje    │ │ └──────────────────┘ └──────────────────┘
│  (5,2)        │ │
│ nivel (0–5)   │ │
│ etiqueta      │ │
│ area_tallo_px │ │
│ area_lesion_px│ │
└───────┬───────┘ │
        └─────────┘ escaneo_id (SET NULL) → avances
```

### Entidades

| Tabla                                                            | Qué guarda                                                                                                                   | Filas por…                 |
| ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| `usuarios`                                                       | Cuentas, rol, estado activo, 2FA                                                                                             | una por persona            |
| `tratamientos`                                                   | El ensayo: nombre, temperatura, fechas de incubación, estado                                                                 | uno por ensayo             |
| `escaneos`                                                       | **El registro central:** una medición de un tallo con su porcentaje, nivel, áreas en píxeles y las rutas de sus dos imágenes | uno por tallo analizado    |
| `accesos_tratamiento`                                            | Acceso temporal de un laboratorista invitado                                                                                 | uno por invitación vigente |
| `avances`                                                        | Notas y fotos de seguimiento — **creada, sin usar**                                                                          | —                          |
| `sessions`, `cache`, `jobs`, `passkeys`, `password_reset_tokens` | Infraestructura de Laravel y Fortify                                                                                         | —                          |

**Decisiones de modelado que conviene conocer:**

- **El historial no se puede perder:** `escaneos.usuario_id` y `tratamientos.usuario_id` son `ON DELETE RESTRICT`. Un usuario con historial no se borra, se **desactiva**.
- **Un escaneo sobrevive a su tratamiento:** `escaneos.tratamiento_id` es `ON DELETE SET NULL`, por los escaneos creados antes de que existieran los tratamientos.
- **`etiqueta` se guarda como texto** junto al nivel: si mañana cambian los cortes de la escala, el dato histórico conserva la clasificación con la que se midió.
- **La duración en días no se guarda:** se calcula de `fecha_inicio` a `fecha_fin`.

## 3.3 Documentación del proyecto (backend)

### Advertencia de alcance

El sistema **no expone una API REST pública**: no hay `routes/api.php`, ni tokens _Bearer_, ni versionado `/api/v1`. Las rutas son **web, autenticadas por cookie de sesión**, y sirven HTML en la primera visita y JSON de Inertia en las siguientes. El único endpoint que se comporta como API de datos es **`POST /escanear`**.

Fuente de verdad del listado: `php artisan route:list` (**51 rutas**).

### Catálogo de endpoints por módulo

| Módulo       | Método y ruta                                                      | Nombre                            | Rol                    | Qué hace                                                         |
| ------------ | ------------------------------------------------------------------ | --------------------------------- | ---------------------- | ---------------------------------------------------------------- |
| Sistema      | `GET /up`                                                          | —                                 | público                | _Health check_                                                   |
| Sistema      | `GET /`                                                            | `home`                            | público                | Redirige a `/login`                                              |
| Auth         | `GET /login`                                                       | `login`                           | público                | Pantalla de inicio de sesión                                     |
| Auth         | `POST /login`                                                      | `login.store`                     | público                | Autentica; 429 tras 5 intentos/min                               |
| Auth         | `POST /logout`                                                     | `logout`                          | sesión                 | Cierra sesión                                                    |
| Auth         | `GET\|POST /two-factor-challenge`                                  | `two-factor.login`                | login previo           | Reto TOTP                                                        |
| Auth         | `GET\|POST /user/confirm-password`                                 | `password.confirm`                | sesión                 | Confirmación de contraseña                                       |
| 2FA          | `POST\|DELETE /user/two-factor-authentication`                     | `two-factor.enable` / `.disable`  | sesión                 | Activa o desactiva el 2FA                                        |
| 2FA          | `GET /user/two-factor-qr-code`, `-secret-key`, `-recovery-codes`   | —                                 | sesión                 | QR, secreto y códigos de recuperación                            |
| Passkeys     | `GET\|POST /passkeys/login`, `/passkeys/confirm`, `/user/passkeys` | `passkey.*`                       | público/sesión         | Registro y uso de credenciales WebAuthn                          |
| Perfil       | `GET /settings/profile` · `PATCH /settings/profile`                | `profile.edit` / `.update`        | sesión                 | Nombre y correo                                                  |
| Perfil       | `GET /settings/appearance`                                         | `appearance.edit`                 | sesión                 | Tema                                                             |
| Panel        | `GET /dashboard`                                                   | `dashboard`                       | los 3                  | Panel de servicios                                               |
| Escaneo      | `GET /escanear`                                                    | `escaneo.create`                  | los 3                  | Pantalla de captura                                              |
| Escaneo      | **`POST /escanear`**                                               | `escaneo.analizar`                | los 3, `throttle:20,1` | **Analiza la foto y guarda el escaneo**                          |
| Escaneo      | `GET /laboratorio/escaneos/{escaneo}/imagen/{tipo}`                | `…escaneos.imagen`                | lab., jefe             | Sirve la imagen (`original`\|`resaltada`) desde el disco privado |
| Escaneo      | `DELETE /laboratorio/escaneos/{escaneo}`                           | `…escaneos.destroy`               | lab., jefe             | Borra un escaneo y sus dos imágenes                              |
| Tratamientos | `GET /laboratorio/tratamientos`                                    | `…tratamientos.index`             | lab., jefe             | Historial con filtros y paginación                               |
| Tratamientos | `GET /laboratorio/tratamientos/{id}`                               | `…tratamientos.show`              | lab., jefe             | Detalle con todos los tallos                                     |
| Tratamientos | `PUT /laboratorio/tratamientos/{id}`                               | `…tratamientos.update`            | lab., jefe             | Edita la ficha; abre o cierra                                    |
| Tratamientos | `DELETE /laboratorio/tratamientos/{id}`                            | `…tratamientos.destroy`           | lab., jefe             | Borra el ensayo completo                                         |
| Tratamientos | `GET /laboratorio/tratamientos/exportar` y `/{id}/exportar`        | `…exportar` / `…exportar-detalle` | lab., jefe             | CSV del historial y del detalle                                  |
| Comparación  | `GET /laboratorio/comparar` · `/comparar/exportar`                 | `…comparar.index` / `.exportar`   | lab., jefe             | Gráfica comparativa y su CSV                                     |
| Usuarios     | `GET /jefe/usuarios` · `/usuarios/nuevo`                           | `jefe.usuarios.index` / `.create` | **jefe**               | Lista y formulario de alta                                       |
| Usuarios     | `POST /jefe/usuarios`                                              | `jefe.usuarios.store`             | **jefe**               | Crea la cuenta con contraseña temporal                           |
| Usuarios     | `PUT /jefe/usuarios/{id}`                                          | `jefe.usuarios.update`            | **jefe**               | Edita nombre, correo, contraseña, rol y estado                   |
| Usuarios     | `DELETE /jefe/usuarios/{id}`                                       | `jefe.usuarios.destroy`           | **jefe**               | Elimina solo si no hay historial                                 |
| Productor    | `GET /productor/resultados`                                        | `productor.resultados`            | **productor**          | Marcador de posición                                             |

### Endpoint principal: `POST /escanear`

**Petición** `multipart/form-data` con `X-CSRF-TOKEN`:

| Campo                       | Obligatorio                    | Reglas                                                         |
| --------------------------- | ------------------------------ | -------------------------------------------------------------- |
| `imagen`                    | **sí**                         | JPG/PNG/WEBP (se inspecciona el contenido real), máx. 10 MB    |
| `numero_cana`               | sí (lab./jefe)                 | máx. 50 caracteres                                             |
| `tratamiento_id`            | no                             | debe existir, estar **abierto** y ser visible para el usuario  |
| `nombre`                    | sí, si no hay `tratamiento_id` | nombre del tratamiento nuevo                                   |
| `temperatura`               | no                             | solo valores de `config('escala.temperaturas')`                |
| `fecha_inicio`, `fecha_fin` | no                             | `fecha_fin >= fecha_inicio`                                    |
| `productor_id`              | no                             | usuario con rol `productor` y activo                           |
| `revisar`, `mascara`        | no                             | modo de revisión y máscara corregida (PNG ≤ 2 MB, ≤ 1280×1280) |

**Respuesta 200:**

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

**Códigos de estado:** `200` correcto · `302/303` acción con redirección · `401` cuenta desactivada · `403` rol o permiso insuficiente · `404` no existe · `419` CSRF vencido · `422` validación o foto rechazada · `429` límite por minuto · `503` falló el proceso de análisis.

### Estructura del código documentado

El repositorio documenta **el por qué, no el qué**. Ejemplos reales:

**1. Contrato con el proceso de Python** (`app/Services/AnalizadorTallo.php`):

```php
/**
 * Analiza la imagen de un tallo de caña con python/analizar_tallo.py.
 *
 * @return array<string, mixed> Medición final o imágenes para revisar la máscara.
 *
 * @throws FotoNoValida si el usuario debe tomar la foto de nuevo
 * @throws RuntimeException si el análisis falla por otra razón
 */
public function analizar(string $rutaImagen, bool $revisar = false, ?string $rutaMascara = null): array
```

**2. Decisión estadística justificada** (`app/Services/ResumenDano.php`):

```php
/**
 * El cálculo se hace aquí, en PHP, y no con AVG()/STDDEV() de SQL: las pruebas
 * corren en SQLite (que no tiene stddev) y producción en Postgres, así que un solo
 * camino evita que el número dependa de la base de datos.
 */
```

**3. Regla de visibilidad escrita una sola vez** (`app/Models/Tratamiento.php`):

```php
/**
 * Tratamientos que puede ver el usuario: el Jefe de laboratorio todos; el laboratorista
 * los suyos y aquellos a los que tiene acceso vigente. El productor, ninguno aquí.
 */
public function scopeVisiblesPara(Builder $query, User $usuario): Builder
```

**4. Umbrales del dominio con su origen** (`config/escala.php`): cada nivel de la escala 0–5 lleva su porcentaje de referencia, su descripción y una nota que advierte que **los cortes entre niveles son provisionales** (punto medio entre referencias) y están pendientes de confirmar con Natalia.

**5. Criterios de visión por computadora explicados** (`python/analizar_tallo.py`): el encabezado documenta el contrato de salida, el criterio clínico tomado de la tesis, y **por qué no se usa Otsu** (daba 14.86 % de "daño" en un tallo sano de la escala). Cada umbral de color en espacio LAB lleva su justificación.

**Calidad verificada por CI** (`composer ci:check`): formato con **Pint** (preset Laravel), análisis estático con **Larastan nivel 7**, tipos de TypeScript con `tsc --noEmit` y **115 pruebas** de PHPUnit.

## 3.4 Stack tecnológico utilizado y justificación

### Backend

| Tecnología            | Versión | Por qué se eligió                                                                                                                                                                                                                                                                                   |
| --------------------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **PHP**               | 8.4.21  | Tipos en propiedades, enums nativos y atributos: el modelo de roles y las anotaciones de Eloquent dependen de ellos                                                                                                                                                                                 |
| **Laravel**           | 13.36.0 | Trae resueltos de fábrica los puntos críticos del proyecto: migraciones versionadas, sesiones en base de datos, _rate limiting_, políticas de autorización, validación con mensajes traducibles y ejecución de procesos externos. Sin framework, cada uno de esos puntos habría consumido un sprint |
| **Laravel Fortify**   | 1.37.2  | Autenticación de calidad de producción (login, 2FA TOTP, passkeys, confirmación de contraseña) **sin imponer vistas**: permitió conservar el diseño propio de Figma y, además, personalizar el login para bloquear cuentas desactivadas                                                             |
| **Inertia.js**        | 3.5.1   | El punto de decisión más importante de la arquitectura: da una interfaz SPA en React **sin construir ni versionar una API REST**. Con un solo cliente, una API habría sido trabajo duplicado                                                                                                        |
| **Laravel Wayfinder** | 0.1.21  | Genera las rutas tipadas de TypeScript desde PHP: una ruta renombrada rompe la compilación en vez de romperse en producción                                                                                                                                                                         |

### Frontend

| Tecnología                 | Versión | Por qué se eligió                                                                                                                                                 |
| -------------------------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **React**                  | 19.3.0  | El escaneo necesita estado de interfaz complejo (cámara en vivo, vista previa, lienzo de corrección, resultado) que con plantillas del servidor sería inmanejable |
| **TypeScript**             | 5.9.3   | Los datos del análisis viajan entre PHP, JSON y React; los tipos (más los que genera Wayfinder) evitan errores de nombre de campo                                 |
| **Tailwind CSS**           | 4.3.3   | Permitió traducir los mockups de Figma a interfaz muy rápido y sostener tema claro/oscuro con los mismos tokens                                                   |
| **shadcn/ui + Radix UI**   | —       | Componentes accesibles (teclado, lector de pantalla, foco) listos para usar; el equipo es de dos personas y escribirlos desde cero no era viable                  |
| **Vite** (con `vite-plus`) | 8.3.4   | Recarga en caliente casi instantánea y compilación de producción optimizada                                                                                       |
| **lucide-react / sonner**  | —       | Iconografía y notificaciones consistentes                                                                                                                         |

### Análisis de imagen

| Tecnología                                          | Versión | Por qué se eligió                                                                                                                                                                                     |
| --------------------------------------------------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Python**                                          | 3.13.7  | Es el ecosistema donde vive la visión por computadora; el algoritmo es el núcleo del valor del producto                                                                                               |
| **OpenCV** (`opencv-python-headless`)               | 4.14.0  | Segmentación morfológica, espacio de color LAB y componentes conexos listos y rápidos. La variante _headless_ evita arrastrar dependencias gráficas al servidor                                       |
| **NumPy**                                           | 2.5.4   | Operaciones vectorizadas sobre la imagen: los criterios de color se expresan como una sola máscara booleana                                                                                           |
| **Integración por proceso hijo** (no microservicio) | —       | Un `Process::run` con contrato JSON por `stdout` y código de salida es más simple de desplegar y depurar que un servicio HTTP aparte, y basta para la carga esperada (tope de 20 análisis por minuto) |

### Base de datos

| Tecnología                                          | Por qué se eligió                                                                                                                                                                     |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **SQLite 3** (desarrollo, pruebas y demo en LAN)    | Cero instalación y cero costo; el archivo se respalda copiándolo. Es lo que hace posible la demo en la red del laboratorio                                                            |
| **PostgreSQL 16+ / Supabase** (producción prevista) | Capa gratuita, respaldos administrados y `jsonb`. Está configurado en `.env` (comentado) y las migraciones ya contemplan sus diferencias con SQLite                                   |
| **Las imágenes NO van en la base de datos**         | Se guardan en el disco privado `storage/app/private` y se sirven por un controlador que verifica permisos: la base queda ligera y las fotos nunca quedan expuestas en una URL pública |

### Herramientas, plataformas e IDE

| Herramienta                    | Uso                    | Por qué                                                                                                                                                      |
| ------------------------------ | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Visual Studio Code**         | IDE principal          | Gratuito, con soporte de PHP, TypeScript y Python en un solo entorno; `.editorconfig` versionado mantiene el formato igual entre las dos máquinas del equipo |
| **Laravel Herd**               | Entorno PHP en Windows | PHP 8.4 con extensiones listas, sin configurar un servidor a mano                                                                                            |
| **Git + GitHub**               | Control de versiones   | Ramas por funcionalidad, _pull request_ con revisión y `CODEOWNERS`                                                                                          |
| **GitHub Actions**             | Integración continua   | Corre formato, tipos y pruebas en cada _pull request_: el código roto no llega a `dev`                                                                       |
| **Laravel Pint**               | Formato de PHP         | Un solo estilo, sin discutirlo en las revisiones                                                                                                             |
| **Larastan / PHPStan nivel 7** | Análisis estático      | Detecta errores de tipo antes de ejecutar                                                                                                                    |
| **PHPUnit**                    | Pruebas                | 115 pruebas de función que cubren autenticación, roles, escaneos y tratamientos                                                                              |
| **Notion**                     | Gestión del proyecto   | Tablero Kanban por sprints con responsable, fechas y estado                                                                                                  |
| **Figma**                      | Diseño UI/UX           | Wireframes (S1) y mockups de alta fidelidad validados con usuarios (S2) antes de programar                                                                   |
| **dbdiagram.io**               | Diagrama ER            | El modelo se versiona como texto (`docs/modelo-er.dbml`) y no como imagen                                                                                    |

## 3.5 Configuración del entorno (README)

> **Nota importante:** el repositorio **no tiene `README.md`** en la raíz. El contenido de esta sección está redactado para copiarse tal cual a `README.md` antes de la entrega.

### Requisitos previos

| Software | Versión                                                                                                    |
| -------- | ---------------------------------------------------------------------------------------------------------- |
| PHP      | **8.4.x** con `pdo_sqlite`, `mbstring`, `openssl`, `fileinfo`, `ctype`, `json`, `tokenizer`, `curl`, `zip` |
| Composer | 2.x                                                                                                        |
| Node.js  | 22 LTS o superior                                                                                          |
| Python   | 3.11 – 3.13                                                                                                |
| Git      | 2.40 o superior                                                                                            |

### Instalación paso a paso

```bash
# 1. Clonar
git clone https://github.com/leafarsize/laravel-login.git
cd laravel-login
git checkout dev

# 2. Dependencias de PHP
composer install

# 3. Entorno y llave de aplicación
cp .env.example .env            # PowerShell: Copy-Item .env.example .env
php artisan key:generate

# 4. Entorno virtual de Python con OpenCV  (IMPRESCINDIBLE: sin esto el análisis da error 503)
python -m venv python/.venv
python\.venv\Scripts\pip install -r python/requirements.txt     # Windows
python/.venv/bin/pip install -r python/requirements.txt         # Linux / macOS

# 5. Base de datos SQLite
touch database/database.sqlite  # PowerShell: New-Item -ItemType File database\database.sqlite
php artisan migrate

# 6. Usuarios de prueba — define primero SEED_PASSWORD en .env (mínimo 12 caracteres)
php artisan db:seed

# 7. Frontend
npm install
npm run build
```

Atajo que agrupa los pasos 2, 3, 5 y 7 (no crea el entorno de Python ni siembra usuarios):

```bash
composer setup
```

### Ejecución

```bash
composer run dev      # servidor PHP + Vite con recarga en caliente + visor de logs
# o solo el servidor:
php artisan serve                                # http://127.0.0.1:8000
php artisan serve --host=0.0.0.0 --port=8000     # acceso desde celulares de la misma red
```

### Variables de entorno

| Variable                                                          | Para qué                                                  | Ejemplo                   |
| ----------------------------------------------------------------- | --------------------------------------------------------- | ------------------------- |
| `APP_NAME`                                                        | Nombre visible                                            | `"Proyecto Escala"`       |
| `APP_ENV`                                                         | `local` o `production`                                    | `local`                   |
| `APP_KEY`                                                         | Llave de cifrado (la genera `key:generate`)               | `base64:…`                |
| `APP_DEBUG`                                                       | Errores detallados; **`false` en producción**             | `true`                    |
| `APP_URL`                                                         | URL base                                                  | `http://localhost:8000`   |
| `APP_LOCALE`                                                      | Idioma                                                    | `es`                      |
| `BCRYPT_ROUNDS`                                                   | Costo del hash                                            | `13`                      |
| `DB_CONNECTION`                                                   | `sqlite` o `pgsql`                                        | `sqlite`                  |
| `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` | Solo con `pgsql` (Supabase)                               | —                         |
| `SESSION_DRIVER`, `SESSION_LIFETIME`, `SESSION_ENCRYPT`           | Sesiones                                                  | `database`, `120`, `true` |
| `ESCALA_PYTHON`                                                   | Intérprete de Python si no se usa `python/.venv`          | ruta absoluta             |
| `ESCALA_TIMEOUT`                                                  | Segundos máximos por análisis                             | `60`                      |
| `SEED_PASSWORD`                                                   | Contraseña de los usuarios de prueba (mín. 12 caracteres) | `ContraseñaDemo2026`      |

**Nunca** se versiona `.env`.

### Comandos útiles

| Comando                         | Qué hace                                                   |
| ------------------------------- | ---------------------------------------------------------- |
| `php artisan test`              | Corre las pruebas                                          |
| `composer ci:check`             | Lo mismo que la CI: formato, tipos PHP, tipos TS y pruebas |
| `composer lint`                 | Formatea el PHP con Pint                                   |
| `php artisan route:list`        | Lista las 51 rutas                                         |
| `php artisan pail`              | Visor de logs en vivo                                      |
| `curl http://localhost:8000/up` | _Health check_                                             |

### Usuarios de prueba

Los crea `php artisan db:seed`; todos usan la contraseña de `SEED_PASSWORD`.

| Rol                                                | Correo                      |
| -------------------------------------------------- | --------------------------- |
| Jefe de laboratorio                                | `jefe@escala.test`          |
| Laboratorista                                      | `laboratorista@escala.test` |
| Productor                                          | `productor@escala.test`     |
| Laboratorista desactivado (para probar el bloqueo) | `inactivo@escala.test`      |

**Eliminar estas cuentas antes de usar el sistema en producción.**

### Si algo falla

| Síntoma                                   | Causa más probable                                               |
| ----------------------------------------- | ---------------------------------------------------------------- |
| Error 503 "No se pudo analizar la imagen" | Falta `python/.venv` o OpenCV: repetir el paso 4                 |
| La interfaz se ve sin estilos             | Falta `npm run build`                                            |
| La cámara no abre en el celular           | Los navegadores exigen HTTPS o `localhost`; usar "importar foto" |
| 403 después de iniciar sesión             | El rol de la cuenta no corresponde a esa sección                 |
| El seeder falla                           | Falta `SEED_PASSWORD` en `.env`                                  |

Troubleshooting completo: **`docs/MANUAL_TECNICO.md` §6.3**.

---

# 4. APIs implementadas

## 4.0 Aclaración de alcance

Proyecto Escala **no consume ninguna API de terceros por red**. Se puede verificar en el commit entregado: no existe una sola llamada HTTP de salida en `app/` ni en `resources/js/` (ni `Http::`, ni Guzzle, ni `curl`, ni `fetch` a un dominio externo), y `config/services.php` conserva el esqueleto de Laravel sin credenciales, con `MAIL_MAILER=log`.

Eso fue una decisión de diseño, no un olvido: el laboratorio necesita operar **sin internet** en su red local y con costo cero. Hasta las fuentes tipográficas se compilan con Vite en lugar de pedirse a Google Fonts.

Lo que sigue documenta, con el nivel de detalle que pide el índice, las **APIs que el sistema sí consume**: APIs del navegador (estándares del W3C y WHATWG), APIs de biblioteca y la API de proceso local con la que PHP habla con Python. No son de terceros, y se señala explícitamente para no presentarlas como lo que no son.

### Por qué los componentes del sistema no cuentan como API externa

| Componente                                                            | Por qué **no** es una API externa                                                                                                                                    |
| --------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Python + OpenCV** (`analizar_tallo.py`)                             | Es un **proceso hijo local** invocado con `Process::run()`. El contrato es `argv` de entrada, JSON en `stdout` y el código de salida, no HTTP. No sale de la máquina |
| **Endpoints de la propia aplicación** (`/escanear`, `/laboratorio/…`) | Son la **API interna** que Escala expone, documentada en §3.3. Una API externa es la que se consume, no la que se publica                                            |
| **Supabase (PostgreSQL)**                                             | Es la base de datos, consumida por **PDO**, no por su API REST. Además quedó configurada pero comentada: el entorno vigente usa SQLite                               |
| **GitHub Actions**                                                    | Es infraestructura de desarrollo (CI), no una integración del producto                                                                                               |
| **Fortify y passkeys/WebAuthn**                                       | Son un paquete propio y un estándar del navegador: la verificación ocurre en el servidor del laboratorio y en el dispositivo del usuario, sin intermediarios         |

### Aclaración sobre el tablero de Notion

En el _workspace_ existe una página titulada **"Implementación de apis extra"** (WhatsApp Cloud API, Open-Meteo, Google Drive y Sentry). **No corresponde a este proyecto:** describe otro código base —`backend/drive.py` con FastAPI, `frontend/src/componentes/`, despliegue en Vercel, un campo "Temperatura del fruto"— y está asignada a otra persona. No debe presentarse como trabajo de Proyecto Escala. La página vive en una base de datos distinta (**"Sprints Escala"**, `3f364978…`) de la que este equipo usó (**"sprints Escala"**, `3f964978…`, §5.1). **Conviene que el equipo confirme cuál de las dos es la oficial antes de entregar.**

### Si se decide integrar una API de terceros antes de la entrega

Las secciones 4.1 a 4.5 quedarían idénticas en estructura, agregando la integración nueva. Estas son las opciones más realistas, ordenadas por esfuerzo:

| Opción                                   | Servicio                                                                            | Tipo y plan                                   | Caso de uso en Escala                                                                                         | Esfuerzo                                                   | Variables                               |
| ---------------------------------------- | ----------------------------------------------------------------------------------- | --------------------------------------------- | ------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- | --------------------------------------- |
| **1. Open-Meteo** (la de menor esfuerzo) | Open-Meteo, REST pública · https://open-meteo.com/en/docs                           | REST · gratuita, **sin cuenta ni llave**      | Botón "usar temperatura actual" al crear un tratamiento, o traer el clima histórico del periodo de incubación | **Bajo**: una función de `fetch`, sin backend ni secretos  | ninguna                                 |
| **2. Resend**                            | Resend, envío de correo · https://resend.com/docs                                   | REST + SDK · gratuita hasta 3 000 correos/mes | Enviarle al productor su resultado, o el Excel del tratamiento al laboratorista                               | Bajo: el transporte `resend` ya viene en `config/mail.php` | `RESEND_API_KEY`                        |
| **3. Sentry**                            | Sentry, monitoreo de errores · https://docs.sentry.io/platforms/php/guides/laravel/ | SDK · capa gratuita                           | Avisar cuando el análisis falle en producción y en qué línea; hoy eso solo queda en `laravel.log`             | Medio: cuenta y dos proyectos                              | `SENTRY_LARAVEL_DSN`, `VITE_SENTRY_DSN` |

**Recomendación:** si queda poco tiempo, **Open-Meteo** es la única que se integra, se prueba y se documenta con evidencias en una sesión, porque no necesita cuenta ni llave. Encaja además con el dominio: la temperatura de incubación ya es un campo del tratamiento. Si en cambio se quiere llenar 4.1 y 4.4 con llave y plan de verdad, **Resend** es la siguiente en esfuerzo.

En cualquier caso, lo documentado arriba se entrega igual: son las APIs que el sistema realmente usa.

---

## 4.1 Descripción

Ninguna de estas APIs tiene plan de pago, cuota ni llave: las del navegador son **estándares abiertos** que implementa el propio navegador, y las de biblioteca son **software libre**. Esa es la razón de que §4.4 tenga tan pocas variables de entorno.

### APIs del navegador (cliente)

| API                                            | Organismo           | Tipo                               | Documentación oficial                                                | Plan             | Dónde se usa                                                      |
| ---------------------------------------------- | ------------------- | ---------------------------------- | -------------------------------------------------------------------- | ---------------- | ----------------------------------------------------------------- |
| **Media Capture and Streams** (`getUserMedia`) | W3C                 | API de dispositivo (JS)            | https://www.w3.org/TR/mediacapture-streams/                          | Estándar abierto | `resources/js/components/visor-camara.tsx`                        |
| **File API** y atributo `capture`              | WHATWG              | API de archivos (HTML/JS)          | https://html.spec.whatwg.org/multipage/input.html#attr-input-capture | Estándar abierto | `visor-camara.tsx`, `pages/escanear.tsx`                          |
| **Canvas 2D** y `createImageBitmap`            | WHATWG              | API de imagen (JS)                 | https://html.spec.whatwg.org/multipage/canvas.html                   | Estándar abierto | `lib/reducir-imagen.ts`, `components/editor-mascara.tsx`          |
| **Pointer Events**                             | W3C                 | API de entrada (JS)                | https://www.w3.org/TR/pointerevents/                                 | Estándar abierto | `components/editor-mascara.tsx`                                   |
| **Web Audio**                                  | W3C                 | API de audio (JS)                  | https://www.w3.org/TR/webaudio/                                      | Estándar abierto | `lib/sonidos.ts`                                                  |
| **Web Authentication (WebAuthn) Level 2**      | W3C / FIDO Alliance | API de credenciales (JS)           | https://www.w3.org/TR/webauthn-2/                                    | Estándar abierto | Inicio de sesión con passkey                                      |
| **Web Storage** (`localStorage`)               | WHATWG              | API de almacenamiento (JS)         | https://html.spec.whatwg.org/multipage/webstorage.html               | Estándar abierto | `hooks/use-appearance.tsx`, `pages/dashboard.tsx`                 |
| **CSS Media Queries** (`matchMedia`)           | W3C                 | API de consulta de medios (JS/CSS) | https://www.w3.org/TR/mediaqueries-5/                                | Estándar abierto | `hooks/use-appearance.tsx`, `hooks/use-mobile.tsx`, `css/app.css` |
| **Clipboard**                                  | W3C                 | API de portapapeles (JS)           | https://www.w3.org/TR/clipboard-apis/                                | Estándar abierto | `hooks/use-clipboard.ts`                                          |

### APIs de biblioteca y de proceso (servidor)

| API                                         | Proveedor         | Tipo                             | Documentación oficial                   | Licencia / plan       | Dónde se usa                       |
| ------------------------------------------- | ----------------- | -------------------------------- | --------------------------------------- | --------------------- | ---------------------------------- |
| **OpenCV-Python** 4.10+                     | OpenCV.org        | API de biblioteca (Python)       | https://docs.opencv.org/4.x/            | Apache 2.0, sin costo | `python/analizar_tallo.py`         |
| **NumPy** 2.1+                              | NumPy Developers  | API de biblioteca (Python)       | https://numpy.org/doc/stable/reference/ | BSD-3, sin costo      | `python/analizar_tallo.py`         |
| **Laravel Process** (sobre Symfony Process) | Laravel / Symfony | API de proceso del sistema (PHP) | https://laravel.com/docs/processes      | MIT, sin costo        | `app/Services/AnalizadorTallo.php` |

---

## 4.2 Casos de uso dentro de la aplicación

### Flujo funcional principal: escanear un tallo

Recorrido completo de una medición, señalando en qué paso entra cada API:

1. **El usuario abre `/escanear`.** `matchMedia('(pointer: coarse)')` —expuesto como la variante `movil` de Tailwind en `app.css`— decide si se ofrecen los botones de cámara. En una PC con ratón solo se muestra la opción de subir archivo, y achicar la ventana no lo cambia: lo que importa es si el dispositivo se maneja con el dedo.

2. **El usuario elige cómo dar la foto.** Hay dos caminos, y el segundo existe porque el primero puede no estar disponible:
    - **Visor en vivo** (`getUserMedia`): abre la cámara dentro de la página, con marco de encuadre y botón para alternar cámara trasera/frontal.
    - **Cámara nativa del celular** (`<input type="file" capture="environment">`): delega en la app de cámara del sistema. Es el respaldo cuando `navigator.mediaDevices` no existe o el usuario niega el permiso, y también la ruta para subir desde la galería.

3. **Si usa el visor en vivo, se negocia la cámara.** `getUserMedia` se intenta con una **cadena de tres juegos de restricciones**, de la más exigente a la más laxa (`facingMode` ideal con resolución preferida, luego `facingMode` ideal sin resolución, luego `facingMode` directo). Los celulares y las webcams aceptan combinaciones distintas, así que pedir una sola configuración falla en demasiados dispositivos. Si las tres fallan, se muestra el error y queda el camino del paso 2.

4. **Se captura el fotograma.** El `MediaStream` se pinta en un `canvas`, se exporta con `toBlob` y se envuelve en un `File` (`tallo_<timestamp>.jpg`). Si la cámara era la frontal, la imagen se refleja para que no quede invertida. Al terminar, todas las pistas del stream se detienen con `getTracks().forEach(t => t.stop())`, para que no quede la cámara encendida.

5. **Se reduce la imagen antes de subirla** (`lib/reducir-imagen.ts`). Las fotos de celular pesan de 3 a 15 MB y chocan con `upload_max_filesize` y `post_max_size` de PHP. Con `createImageBitmap(archivo, { imageOrientation: 'from-image' })` se respeta la orientación EXIF —si no, los tallos salen acostados—, se escala el lado mayor a 1 600 px, se dibuja **sobre fondo blanco** (lo transparente de un PNG quedaría negro, y el análisis trata el blanco como fondo) y se exporta como JPEG al 92 %. Si el navegador no sabe leer el formato, se sube el archivo original sin tocarlo.

6. **Se envía a `POST /escanear`.** La ruta está limitada a 20 peticiones por minuto y la imagen a 10 MB, porque cada análisis lanza un proceso de Python.

7. **Laravel invoca el análisis** (`app/Services/AnalizadorTallo.php`). Con la API de `Process` se ejecuta el intérprete de `config('escala.python')`, pasando el script y la ruta de la imagen como argumentos, con un tiempo límite de 60 segundos.

8. **Python mide el daño** (`python/analizar_tallo.py`). Con la API de OpenCV: segmenta el tallo contra el fondo (`cvtColor`, `findContours`, `connectedComponentsWithStats`, `morphologyEx`), aplica límites de luminosidad y cromaticidad en el espacio LAB para seleccionar rojos, casi negros y marrones oscuros dentro del tallo, limpia la máscara con `erode` y `dilate`, y calcula el área con `countNonZero`. Devuelve un JSON por `stdout`.

9. **El contrato de salida se interpreta por código de salida**, no por HTTP:
    - `0` → `{"porcentaje": …, "area_tallo_px": …, "area_lesion_px": …, "imagen_resaltada": "data:image/jpeg;base64,…"}`
    - `2` → `{"error": "No se detectó el tallo, toma la foto de nuevo."}`, que se convierte en la excepción `FotoNoValida` y se muestra tal cual al usuario
    - cualquier otro → error interno; el detalle va a `stderr` y al log, y el usuario ve un mensaje genérico

10. **Se da retroalimentación sonora** (`lib/sonidos.ts`). Con la Web Audio API se **sintetizan** los tonos en el momento —éxito: un acorde ascendente C5 a G5; error: un tono descendente— creando osciladores y envolventes de ganancia sobre un `AudioContext`. No se descarga ningún archivo de audio, así que suena al instante y no agrega peso al proyecto. El contexto se reanuda con `resume()` si el navegador lo dejó suspendido, porque muchos exigen un gesto del usuario antes de permitir audio.

11. **Se muestra el resultado:** porcentaje exacto, etiqueta diagnóstica y la pastilla de nivel en la escala 0 a 5, codificada por color.

### Flujos secundarios

| Flujo                            | API                                                           | Qué hace                                                                                                                                                                                                                                                                                                                            |
| -------------------------------- | ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Inicio de sesión con passkey** | WebAuthn                                                      | El usuario entra con la huella o el PIN del dispositivo. La llave privada nunca sale del aparato; el servidor solo guarda la pública. Evita escribir contraseñas en una tableta con guantes de laboratorio                                                                                                                          |
| **Corregir la máscara a mano**   | Pointer Events + Canvas 2D                                    | Cuando el análisis automático incluye o deja fuera una zona, el usuario la pinta encima con el dedo o el ratón. Un solo juego de eventos (`onPointerDown` y `onPointerMove`) cubre dedo, lápiz y ratón, y `touch-none` evita que el gesto desplace la página. La máscara corregida se exporta con `toBlob` y se reenvía al análisis |
| **Tema claro y oscuro**          | `matchMedia('(prefers-color-scheme: dark)')` + `localStorage` | Respeta la preferencia del sistema operativo y recuerda la elección manual. Se escucha el cambio del sistema en vivo, así que si el celular entra en modo oscuro al atardecer la interfaz lo sigue sin recargar                                                                                                                     |
| **Copiar datos del resultado**   | Clipboard                                                     | Copia valores al portapapeles con `navigator.clipboard.writeText`, degradando con un aviso si el navegador no lo permite                                                                                                                                                                                                            |

---

## 4.3 Librerías o SDKs implementados

Las APIs del navegador se consumen **directamente, sin SDK de por medio**: son estándares, no servicios. Las únicas envolturas son estas.

| Librería                 | Versión   | API que envuelve o expone        | Para qué                                                                                                                                             |
| ------------------------ | --------- | -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@laravel/passkeys`      | ^0.2.0    | WebAuthn / Credential Management | Genera las opciones de registro y de autenticación y verifica la firma en el servidor, para no implementar el protocolo a mano                       |
| `laravel/fortify`        | ^1.37     | — (autenticación propia)         | Sesiones, verificación, confirmación de contraseña y segundo factor                                                                                  |
| `opencv-python-headless` | >=4.10,<5 | OpenCV                           | Procesamiento de imagen. Se usa la variante _headless_ a propósito: no arrastra las dependencias de interfaz gráfica, que en un servidor no sirven   |
| `numpy`                  | >=2.1,<3  | NumPy                            | Operaciones sobre las matrices de píxeles y el conteo de áreas                                                                                       |
| `@inertiajs/react`       | ^3.0      | — (protocolo propio)             | Comunicación entre React y Laravel sin construir una API REST aparte                                                                                 |
| `laravel/wayfinder`      | ^0.1.14   | — (rutas de Laravel)             | Genera tipos de TypeScript a partir de las rutas, para que un cambio de ruta en PHP rompa la compilación del frontend en vez de fallar en producción |

---

## 4.4 Configuración del entorno de desarrollo

### Variables de entorno

Las APIs del navegador no requieren configuración: no hay llaves que guardar. Las únicas variables propias del proyecto, definidas en `config/escala.php`, son las del puente con Python:

| Variable         | Valor por defecto                                                                                                              | Para qué                                                                                                                        |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------- |
| `ESCALA_PYTHON`  | `python/.venv/Scripts/python.exe` en Windows, `python/.venv/bin/python` en Linux y macOS; si no existe, el `python` del `PATH` | Intérprete con el que Laravel ejecuta el análisis                                                                               |
| `ESCALA_TIMEOUT` | `60`                                                                                                                           | Segundos máximos por análisis antes de abortar el proceso                                                                       |
| `SEED_PASSWORD`  | _(sin valor; el seeder falla si no se define)_                                                                                 | Contraseña de las cuentas de prueba. A propósito no tiene valor por defecto: nunca debe quedar una contraseña en el repositorio |

No hay ninguna variable de API porque no hay ninguna llave de API, lo que es coherente con §4.0.

### Requisito de contexto seguro (importante para el despliegue)

Tres de las APIs usadas —`getUserMedia`, WebAuthn y Clipboard— **solo funcionan en contexto seguro**: HTTPS, o `localhost`. Es una restricción de los navegadores, no del proyecto, y tiene una consecuencia práctica:

- En desarrollo sobre `http://localhost:8000`, las tres funcionan.
- Servido en la red del laboratorio por IP y HTTP plano (`http://192.168.x.x`), el navegador **bloquea el visor en vivo, el passkey y el copiado**. Por eso el camino de la cámara nativa (`<input capture>`) no es un adorno: es lo que mantiene la app usable en ese escenario, y el código comprueba `navigator.mediaDevices?.getUserMedia` antes de ofrecer el visor.
- Para recuperar las tres en la red local hace falta un certificado, aunque sea autofirmado, o un túnel HTTPS.

### Dependencias del entorno

| Requisito | Versión                                                  | Nota                                                                               |
| --------- | -------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| PHP       | 8.4+                                                     | Lo exige `composer.lock` (Laravel 13 y Symfony 8)                                  |
| Node      | 22+                                                      |                                                                                    |
| Python    | 3.13 en la CI; cualquier 3.x compatible con OpenCV 4.10+ | El entorno virtual debe estar en `python/.venv`, o hay que apuntar `ESCALA_PYTHON` |

El entorno virtual de Python **es imprescindible**: sin él el análisis responde error 503. La instalación completa está en §3.5.

---

## 4.5 Evidencias de funcionamiento

> Las capturas las toma el equipo en el equipo de demostración. Cada marca indica qué debe mostrarse para que la evidencia pruebe la API correspondiente.

| #   | API                           | Qué debe mostrar la captura                                                                                                                                                                                                    |
| --- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | `getUserMedia`                | `[CAPTURA]` El visor en vivo abierto en el celular, con el marco de encuadre y el botón de alternar cámara. Debe verse el **indicador de cámara activa** del sistema operativo, que es la prueba de que el permiso se concedió |
| 2   | `getUserMedia` (permisos)     | `[CAPTURA]` El diálogo del navegador pidiendo acceso a la cámara                                                                                                                                                               |
| 3   | File API y `capture`          | `[CAPTURA]` La app de cámara nativa abierta desde el botón de la aplicación en el celular                                                                                                                                      |
| 4   | Canvas y `createImageBitmap`  | `[CAPTURA]` La consola del navegador o la pestaña Red mostrando el tamaño del archivo **antes y después** de reducir (por ejemplo 8.4 MB a 0.7 MB). Es la evidencia directa de que el canvas hizo el trabajo                   |
| 5   | Web Audio                     | No es capturable en imagen: se demuestra **en vivo** durante la exposición, o con una grabación de pantalla con audio. Alternativa: `[CAPTURA]` de `lib/sonidos.ts` con el código del oscilador                                |
| 6   | OpenCV y `Process`            | `[CAPTURA]` La pantalla de resultado con el porcentaje, el nivel y la **imagen resaltada** (lesiones en rojo, contorno del tallo en verde), que es la salida visible del análisis                                              |
| 7   | OpenCV (contrato de error)    | `[CAPTURA]` El mensaje "No se detectó el tallo, toma la foto de nuevo" tras subir una foto sin tallo. Prueba el código de salida 2                                                                                             |
| 8   | Pointer Events y Canvas       | `[CAPTURA]` El editor de máscara con una corrección pintada a mano encima de la lesión                                                                                                                                         |
| 9   | WebAuthn                      | `[CAPTURA]` El diálogo del sistema pidiendo huella o PIN al entrar con passkey, y la pantalla de passkeys registradas en el perfil                                                                                             |
| 10  | `matchMedia` y `localStorage` | `[CAPTURA]` La misma pantalla en tema claro y en tema oscuro, lado a lado                                                                                                                                                      |

**Evidencia adicional recomendada:** la ejecución de `composer ci:check` en verde, que incluye las pruebas de `tests/Feature/EscaneoTest.php`. Esas pruebas ejecutan el análisis real con Python y OpenCV, así que un CI verde es evidencia automatizada de que el puente de proceso y la API de OpenCV funcionan, no solo una captura de pantalla.

---

# 5. Gestión del proyecto y control de versiones (Notion y GitHub)

## 5.1 Informe de sprints

**Tablero Kanban (Notion):** https://app.notion.com/p/3f964978bf2c809d98a3f891b73c760e?v=3f964978bf2c808ab104000c96ac8a2a

El tablero ("sprints Escala") registra **29 tarjetas**, todas en estado **Done**, organizadas en seis sprints por el prefijo del título (S1…S6) y con fechas de inicio y fin. Cada tarjeta incluye descripción, área (Backend, UX/UI, IA, DevOps, QA/Docs), responsable y criterios de aceptación.

`[CAPTURA]` Vista del tablero Kanban completo

### Sprint 1 — 12 al 16 de octubre de 2026 · _Cimientos_

| Tarjeta                                                              | Fechas    | Área    | Estado |
| -------------------------------------------------------------------- | --------- | ------- | ------ |
| S1 Proyecto Laravel 13 + Inertia + React (Fortify)                   | 12–13 oct | Backend | Done   |
| S1 Repositorio en GitHub con ramas y reglas                          | 12 oct    | DevOps  | Done   |
| S1 Diagrama entidad-relación                                         | 12–13 oct | Backend | Done   |
| S1 Hacer pruebas de escaneo con los recursos que proporcionó Natalia | 12–13 oct | IA      | Done   |
| S1 Demo del análisis                                                 | 12–16 oct | IA      | Done   |
| S1 Base de datos en Supabase y migraciones iniciales                 | 14–15 oct | Backend | Done   |
| S1 Diseño y modelado UI/UX en Figma (Fernando)                       | 14–16 oct | UX/UI   | Done   |
| S1 CI con GitHub Actions                                             | 15–16 oct | DevOps  | Done   |

**Resultado:** proyecto base funcionando, repositorio con ramas y `CODEOWNERS`, modelo de datos dibujado, CI corriendo y la primera demo del análisis sobre las imágenes de la tesis. Se definió la identidad visual en Figma y los colores de la escala 0–5.

`[CAPTURA]` Wireframes de Figma

### Sprint 2 — 19 al 23 de octubre de 2026 · _Seguridad y calibración_

| Tarjeta                                                      | Fechas    | Área    | Estado |
| ------------------------------------------------------------ | --------- | ------- | ------ |
| S2 Autenticación por sesión, roles, middleware               | 19–23 oct | Backend | Done   |
| S2 Delimitación de rangos de color para la detección de daño | 19–23 oct | IA      | Done   |
| S2 Mockups en Figma y validación con usuarios                | 19–23 oct | UX/UI   | Done   |
| S2 Elección de tecnologías de despliegue                     | —         | DevOps  | Done   |

**Resultado:** los tres roles con middleware por sección, bloqueo de cuentas desactivadas y registro público deshabilitado (plan detallado en `autentificacion-plan.md`). En paralelo se calibraron los umbrales de color en espacio LAB, que es la decisión que hace confiable la medición. Los mockups se validaron con usuarios antes de programar las pantallas.

### Sprint 3 — 26 al 30 de octubre de 2026 · _Interfaz y algoritmo definitivo_

| Tarjeta                                                            | Fechas    | Área     | Estado |
| ------------------------------------------------------------------ | --------- | -------- | ------ |
| S3 Estructura base del frontend (layout, menú por rol y páginas)   | 26–30 oct | Frontend | Done   |
| S3 Login y pantallas de autenticación (frontend)                   | 26–30 oct | Frontend | Done   |
| S3 Algoritmo OpenCV de detección de daño en tallo con error mínimo | 26–30 oct | IA       | Done   |
| Historial de escaneos del laboratorio                              | 26–30 oct | Backend  | Done   |

**Resultado:** el algoritmo quedó en su forma final (se descartó Otsu y se documentó por qué, con la comparación en `python/evaluacion/`), el armazón de navegación ocultó las opciones según el rol y el historial empezó a guardar escaneos con sus imágenes.

### Sprint 4 — primeros días de noviembre de 2026 · _Administración y captura móvil_

| Tarjeta                   | Fechas                   | Área     | Estado |
| ------------------------- | ------------------------ | -------- | ------ |
| S4 CRUD de usuarios       | sin fechas en el tablero | Backend  | Done   |
| S4 Marco móvil para fotos | sin fechas en el tablero | Frontend | Done   |

**Resultado:** el Jefe de laboratorio ya puede dar de alta, editar, desactivar y eliminar cuentas (con la protección del historial), y la captura desde celular obtuvo el marco de alineación. En este sprint se intentó un rediseño móvil general que **se revirtió** al romper la carga de assets, conservando el escáner y el sonido (ver §5.3).

> **Dato a corregir antes de entregar:** las tarjetas de los sprints 4 y 5 **no tienen fechas** en el tablero. Las fechas de arriba se infieren del historial de Git (2 y 7 de noviembre). Conviene completarlas en Notion.

### Sprint 5 — 7 al 9 de noviembre de 2026 · _Explotación de los datos_

| Tarjeta                 | Fechas                   | Área    | Estado |
| ----------------------- | ------------------------ | ------- | ------ |
| S5 Exportación a Excel  | sin fechas en el tablero | Backend | Done   |
| S5 Búsqueda de usuarios | sin fechas en el tablero | Backend | Done   |

**Resultado:** las tres exportaciones CSV con BOM UTF-8 (historial, detalle y comparación) y los filtros de búsqueda. Es el sprint que convirtió el sistema en una herramienta útil para la tesis: hasta aquí los datos solo se podían ver en pantalla.

### Sprint 6 — 13 al 14 de noviembre de 2026 · _Ajustes pedidos por el laboratorio_

| Tarjeta                                                      | Fechas | Área    | Estado |
| ------------------------------------------------------------ | ------ | ------- | ------ |
| S6 Fechas de incubación con calendario (duración calculada)  | 13 nov | Backend | Done   |
| S6 Filtro por laboratorista solo para el jefe de laboratorio | 13 nov | Backend | Done   |
| S6 Quitar el campo de levadura del tratamiento               | 13 nov | Backend | Done   |
| S6 Temperaturas de incubación de 5 en 5 °C                   | 13 nov | Backend | Done   |
| S6 Contraseñas administradas por el Jefe de laboratorio      | 14 nov | Backend | Done   |

**Resultado:** todas estas tarjetas salieron de una revisión con el laboratorio (el commit `73f279f` se llama literalmente "Atenciones de Natalia"). Cambiaron el modelo de datos —se eliminaron `levadura` y `duracion`, se agregó `fecha_fin`— y la política de contraseñas. Es el sprint que muestra el valor de haber mantenido los umbrales en configuración y las migraciones versionadas: ajustar el producto al cliente real tomó dos días.

### Cierre — del 21 al 29 de noviembre de 2026

Fuera de los sprints numerados, el tablero registra mejoras adicionales y el repositorio muestra el trabajo de cierre:

| Tarjeta / commit                            | Qué fue                                       |
| ------------------------------------------- | --------------------------------------------- |
| Gráficas de promedio y desviación (PR #19)  | La pantalla de comparación entre tratamientos |
| Editar y eliminar tratamiento (PR #17)      | Corrección de la ficha del ensayo             |
| Feat: cambio de color al colorear el daño   | Ajuste visual de la imagen resaltada          |
| Feat: campo de repetir contraseña           | Confirmación en los formularios               |
| Info item en los formularios                | Ayudas contextuales en los campos             |
| Correcciones de diseño para la presentación | 25 y 26 de noviembre                          |
| Guía de usuario automática                  | 29 de noviembre: asistente en pantalla        |

> **Dato a corregir antes de entregar:** el tablero contiene una tarjeta de prueba titulada **"88j"**, marcada como Done. Conviene eliminarla.

### Aportación por integrante

| Integrante                        | Áreas                                                      | Entregables principales                                                                                                                                                                                             | Commits en el repositorio                         |
| --------------------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| **Ángel Rafael Herrera Carvajal** | Backend, visión por computadora, base de datos, DevOps, QA | Algoritmo de análisis en OpenCV y su validación; autenticación, roles y políticas; modelo de datos y las 16 migraciones; servicios de negocio; exportaciones CSV; CI en GitHub Actions; 115 pruebas; manual técnico | **39** (`leafarsize` + `Rafael Herrera Carvajal`) |
| **Fernando Díaz Rodríguez**       | UX/UI, frontend                                            | Wireframes y mockups en Figma con validación de usuarios; paleta y codificación de color de la escala 0–5; interfaces y mejoras de pantallas; rediseño móvil y marco de fotos                                       | **5** (`fercho`)                                  |

_El número de commits no mide por sí solo la aportación: el trabajo de diseño en Figma y la validación con usuarios no produce commits._ Las dos cuentas restantes del historial son `dependabot[bot]` (2 commits de actualización automática de GitHub Actions).

## 5.2 Estrategia de Git

### Modelo de ramas

Variante simplificada de Git Flow, con **`dev` como rama de integración** (es la rama por defecto del repositorio: `origin/HEAD → dev`) y `main` como rama estable.

```
main     ●────────────────●──────────────────────●         versión estable / entregas
          ╲              ╱                      ╱
dev       ●───●───●───●─●───●───●───●───●───●──●           integración del equipo
           ╲     ╱     ╲         ╱     ╲    ╱
feature/*   ●───●       ●───●───●       ●──●               una rama por funcionalidad
```

| Rama                   | Propósito                     | Reglas                                                                                                                                                                           |
| ---------------------- | ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `main`                 | Lo estable, lo que se entrega | Solo recibe _merge_ desde `dev` por _pull request_; la CI corre en cada _push_                                                                                                   |
| `dev`                  | Integración; rama por defecto | Destino de todos los _pull request_ de funcionalidad                                                                                                                             |
| `feature/<nombre>`     | Funcionalidad nueva           | `feature/s2-autenticacion-roles`, `feature/analizartallo`, `feature/escaneos-historial`, `feature/CRUD-Usuarios`, `feature/graficas-promedio-desviacion`, `feature/login-reload` |
| `improvement/<nombre>` | Mejora de algo existente      | `improvement/editar-eliminar-tratamiento`, `improvement-interfaces`                                                                                                              |
| `fix/<nombre>`         | Corrección                    | `fix/ci`                                                                                                                                                                         |
| `revert/<nombre>`      | Reversión de un cambio        | `revert/rediseno-moviles`                                                                                                                                                        |
| `dependabot/**`        | Actualizaciones automáticas   | Creadas por Dependabot, semanales                                                                                                                                                |

### Flujo de trabajo

```bash
git checkout dev && git pull
git checkout -b feature/mi-funcionalidad
# commits...
git push -u origin feature/mi-funcionalidad
# Abrir pull request hacia dev → la CI corre composer ci:check → revisión → merge
```

### Controles aplicados

| Control                            | Cómo                                                                                                                                                  | Evidencia                                                |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| **Revisión obligatoria**           | `.github/CODEOWNERS` con `* @leafarsize`: todo _pull request_ pide su revisión                                                                        | 19 _pull request_ en el historial                        |
| **Integración continua**           | `.github/workflows/tests.yml` en cada _pull request_ y en cada _push_ a `main`: formato (Pint), tipos PHP (PHPStan 7), tipos TS (`tsc`) y 115 pruebas | Pestaña _Actions_ del repositorio                        |
| **Actualización de dependencias**  | `.github/dependabot.yml`, semanal, agrupada                                                                                                           | 2 _pull request_ de Dependabot                           |
| **Reversión controlada**           | Cuando el rediseño móvil rompió los assets, se revirtió en una rama propia conservando lo aprovechable, en lugar de arreglarlo a prisa sobre `dev`    | `revert/rediseno-moviles`, commits `28d2edf` y `25395db` |
| **Secretos fuera del repositorio** | `.env` en `.gitignore`; `SEED_PASSWORD` sin valor por defecto                                                                                         | `.env.example`                                           |

**Deuda identificada en la estrategia:** el repositorio **no usa etiquetas de versión** (`git tag`), por lo que las versiones del §5.3 se reconstruyeron a partir de los _merge commits_. Recomendación: etiquetar la entrega como `v1.0.0` y, en adelante, una etiqueta por entrega.

`[CAPTURA]` Lista de _pull request_ en GitHub · `[CAPTURA]` Ejecución de la CI en verde

## 5.3 Log de cambios (changelog)

Reconstruido del historial de Git (no hay etiquetas de versión). Formato: versión · fecha · cambios.

### v0.1 — 14 de octubre de 2026 · Base del proyecto

- Proyecto Laravel 13 + Inertia + React con Fortify (`ef519a5`, primer commit).
- Rangos iniciales de la escala de severidad (`c83f483`).
- `CODEOWNERS`: toda entrada a `main` pasa por revisión (`2aba401`).
- Verificación del flujo `dev → main` (PR #2, #3, #4).

### v0.2 — 18 de octubre de 2026 · Modelo de datos y roles

- Refactorización y migraciones de la base de datos: `usuarios`, `tratamientos`, `escaneos`, `accesos_tratamiento`, `avances` (PR #6, `2268420`).
- Autenticación por sesión con los tres roles y middleware por sección (PR #7, `6c1abfe`).
- Corrección de la barra lateral (PR #5).

### v0.3 — 25 de octubre de 2026 · Análisis de tallo e historial

- **Análisis de tallo con OpenCV integrado a la aplicación** (PR #9, `2219de5`).
- Historial de escaneos con almacenamiento privado de imágenes (PR #10, `5577bbb`).
- Corrección de dependencias que rompían la CI (PR #11, `2f44856`).

### v0.4 — 27 de octubre de 2026 · Interfaz

- Mejora de interfaces y props, estilo tomado de Nexo con Tailwind (PR #12, `4e8fb3a`).
- Mejoras en la pantalla de inicio de sesión (PR #14, `750ed97`).

### v0.5 — 2 de noviembre de 2026 · Usuarios y captura móvil

- **CRUD de usuarios** para el Jefe de laboratorio (PR #16, `8cc65d3`).
- Diseño para móviles, marco de fotos y rediseño general (`30ce22e`).

### v0.5.1 — 3 de noviembre de 2026 · Reversión correctiva

- Se revierte el rediseño móvil, conservando el escáner y el sonido (`28d2edf`).
- Corrección de la URL del _dev server_ de Vite, que rompía la carga de assets (`25395db`).

### v0.6 — 7 al 9 de noviembre de 2026 · Estadísticas y exportación

- Estadísticas, **exportación a Excel**, búsqueda y campos nuevos (`7059916`).
- Pruebas e implementaciones adicionales (`e3ef560`).

### v0.7 — 14 de noviembre de 2026 · Ajustes del laboratorio ("Atenciones de Natalia")

- Fechas de incubación con calendario; la duración en días pasa a calcularse (`73f279f`).
- Se elimina el campo `levadura`: el factor comparado se escribe en el nombre del tratamiento.
- Temperaturas de incubación en pasos de 5 °C, de lista fija.
- Las contraseñas las administra el Jefe de laboratorio; se deshabilita la recuperación por correo.
- Filtro por laboratorista, solo para el Jefe.

### v0.8 — 21 de noviembre de 2026 · Comparación entre tratamientos

- **Gráficas de daño promedio y desviación estándar** entre tratamientos (PR #19, `ba5287d`).
- Edición y eliminación de tratamientos (PR #17, `07ca4ad`).
- Corrección de valores del tratamiento (`a886f4b`) y de una etiqueta (`1483fae`).

### v0.9 — 25 y 26 de noviembre de 2026 · Preparación de la presentación

- Correcciones de diseño para la presentación (`721a202`, `e29da4c`).

### v1.0 — 29 de noviembre de 2026 · Entrega (commit `7645d53`)

- **Guía de usuario automática**: asistente en pantalla que explica cada control, paso a paso (`asistente-guia.tsx` y `guia-pasos.ts`).
- Ajustes de encabezado, _layouts_ y formularios para alojar la guía.
- Archivo de usuarios de prueba (`usuariosprueba.txt`).

### Documentación — 29 y 30 de noviembre de 2026

- `docs/MANUAL_TECNICO.md`: manual técnico completo.
- `docs/DOCUMENTO_PROYECTO_FINAL.md`: este documento.

---

# 6. Mantenimiento y cierre

## 6.1 Plan de mantenimiento: tareas futuras sugeridas

Priorizadas. Las tres primeras conviene resolverlas **antes de que el laboratorio use el sistema con datos reales de la tesis**.

### Prioridad alta

| #   | Tarea                                                           | Por qué                                                                                                                                                                                                                                                                   | Dónde                                                                  |
| --- | --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| 1   | **Confirmar con Natalia los cortes entre niveles de la escala** | La tesis define los porcentajes de referencia (0, 7, 11, 18, 28, 44) pero **no las fronteras** entre niveles; hoy se usa el punto medio entre referencias, que es una suposición nuestra. Afecta la clasificación de **todas** las mediciones                             | `config/escala.php` y `CORTES` en `python/evaluacion/evaluar.py`       |
| 2   | **Corregir la zona horaria**                                    | La aplicación está en UTC y el laboratorio opera en UTC−7 (`America/Mazatlan`): un escaneo después de las 17:00 locales se guarda con la fecha del día siguiente, y los filtros por rango de fechas pueden omitirlo. **Comprobado** en `docs/EVIDENCIAS_TECNICAS.md` §4.e | `config/app.php` (`timezone`)                                          |
| 3   | **Arreglar las 2 pruebas desactualizadas**                      | Mantienen la CI en rojo en cada _pull request_, lo que acostumbra al equipo a ignorarla. Ninguna es un defecto de la aplicación: una espera una prop que ya no se envía y la otra busca texto en un HTML que React genera en el cliente                                   | `tests/Feature/TratamientosTest.php`, `tests/Feature/UsuariosTest.php` |
| 4   | **Crear el `README.md`** del repositorio                        | No existe; un evaluador o un programador nuevo no tiene por dónde empezar. El contenido ya está redactado en §3.5                                                                                                                                                         | raíz del repositorio                                                   |

### Prioridad media

| #   | Tarea                                        | Por qué                                                                                                                                                                                                                                                                            |
| --- | -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 5   | **Desplegar en una URL con HTTPS**           | Sin HTTPS la cámara del navegador no abre, y el laboratorio depende de que alguien levante el servidor en una computadora. Requiere `Dockerfile` **con PHP y Python/OpenCV**, disco persistente para las imágenes (el de Render es efímero) y `DB_CONNECTION=pgsql` hacia Supabase |
| 6   | **Interfaz para otorgar accesos temporales** | El permiso ya funciona en el backend, pero sin pantalla el Flujo 3 del diseño queda a medias: hoy un laboratorista no puede invitar a otro                                                                                                                                         |
| 7   | **Completar "Mis resultados" del Productor** | El rol existe, tiene permisos definidos y usuarios de prueba, pero su única pantalla propia dice "Próximamente"                                                                                                                                                                    |
| 8   | **Respaldos automáticos**                    | Hoy el respaldo es manual. Un respaldo son **dos piezas** (base de datos **y** carpeta de imágenes) del mismo momento; si se desincronizan, las fotos no se ven. Procedimiento en `MANUAL_TECNICO.md` §6.1                                                                         |
| 9   | **Integrar una API externa**                 | Requisito pendiente del documento (§4). Open-Meteo es la opción de menor esfuerzo                                                                                                                                                                                                  |

### Prioridad baja

| #   | Tarea                                        | Por qué                                                                                                                                                                                 |
| --- | -------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 10  | **Módulo de avances**                        | La tabla `avances` ya existe; faltan modelo, pantalla y endpoints. Era el Flujo 2 del diseño original                                                                                   |
| 11  | **Limpiar columnas sin uso**                 | `condiciones` y `adjuntos` quedaron de un diseño anterior: darles función o eliminarlas con una migración                                                                               |
| 12  | **Rotación de logs**                         | `laravel.log` no se rota con la configuración actual; cambiar `LOG_STACK` a `daily` en producción                                                                                       |
| 13  | **Etiquetas de versión en Git**              | Etiquetar la entrega como `v1.0.0` y mantener una etiqueta por entrega                                                                                                                  |
| 14  | **Reentrenar o recalibrar con fotos nuevas** | El algoritmo se calibró con 56 imágenes. Los registros de fotos rechazadas (`laravel.log`, nivel `info`) sirven precisamente para ajustar los umbrales con fotos reales del laboratorio |
| 15  | **Colección de Postman**                     | Si el cliente o la materia la piden, documentar `POST /escanear` con sesión y CSRF                                                                                                      |

### Mantenimiento recurrente recomendado

| Actividad                                                                  | Frecuencia                                                         |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| Respaldo de base de datos **e** imágenes                                   | Diario durante una campaña de ensayos; semanal en operación normal |
| Revisar los _pull request_ de Dependabot                                   | Semanal                                                            |
| Revisar `laravel.log` en busca de análisis fallidos y fotos rechazadas     | Semanal                                                            |
| `composer ci:check` en verde                                               | En cada _pull request_                                             |
| Vaciar la tabla `sessions` y la caché                                      | Cuando se note degradación                                         |
| Revisar que los usuarios de prueba `@escala.test` no existan en producción | En cada despliegue                                                 |

### Cierre del proyecto

| Punto de cierre                                | Estado                                                                             |
| ---------------------------------------------- | ---------------------------------------------------------------------------------- |
| Código fuente en GitHub con historial completo | Entregado                                                                          |
| Manual técnico (`docs/MANUAL_TECNICO.md`)      | Entregado                                                                          |
| Documento de proyecto final (este archivo)     | Entregado                                                                          |
| Diagrama ER versionado (`docs/modelo-er.dbml`) | Entregado                                                                          |
| Documento de diseño UX (ISO 9241-210)          | Entregado                                                                          |
| Guía de usuario                                | Entregada **dentro del sistema** (asistente en pantalla), no como documento aparte |
| Tablero de sprints en Notion                   | Entregado (completar las fechas de S4 y S5 y borrar la tarjeta "88j")              |
| `README.md` del repositorio                    | **Pendiente** (contenido listo en §3.5)                                            |
| Sistema desplegado                             | **Pendiente**                                                                      |
| Licencia de entrega al cliente                 | **Por definir** con el laboratorio y el ITTepic                                    |

---

# 7. Anexos

## 7.1 Enlace al repositorio de GitHub

**https://github.com/leafarsize/laravel-login**

- Rama por defecto y de integración: **`dev`**
- Rama estable: **`main`**
- Versión que corresponde a esta entrega: commit **`7645d53`** (29 de noviembre de 2026)
- Integración continua: pestaña **Actions** → _workflow_ `tests`
- Revisión de código: `.github/CODEOWNERS` (`@leafarsize`)

> El nombre del repositorio (`laravel-login`) proviene del andamiaje inicial y ya no describe el producto. Si se renombra a `proyecto-escala` antes de entregar, hay que actualizar los enlaces de este documento y del manual técnico.

## 7.2 Enlace al workspace de Notion

**Tablero Kanban de sprints:**
https://app.notion.com/p/3f964978bf2c809d98a3f891b73c760e?v=3f964978bf2c808ab104000c96ac8a2a

- Base de datos: **"sprints Escala"** — 29 tarjetas, sprints S1 a S6, todas en _Done_
- Propiedades por tarjeta: estado, responsable, prioridad, fechas de inicio y finalización, equipo y archivos adjuntos

**Enlace al workspace completo:** **[por confirmar]** — agregar la URL raíz del _workspace_ del equipo.

> En el _workspace_ existe una segunda base de datos de nombre parecido, **"Sprints Escala"** (`3f364978…`), que contiene material de otro código base (FastAPI, Vercel) y de otro integrante. Verificar cuál se entrega como oficial (ver §4).

## 7.3 Enlace al proyecto desplegado

**No hay despliegue público.** El sistema **no está publicado** en ninguna URL a la fecha de esta entrega (§1.3 y §6.1).

Formas de ejecución disponibles para la evaluación:

| Modo                          | Cómo                                                                                                                                                                     | Estado                                                                                      |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------- |
| **Local**                     | Seguir §3.5 y ejecutar `composer run dev` → http://127.0.0.1:8000                                                                                                        | Funcionando                                                                                 |
| **Red local del laboratorio** | `php artisan serve --host=0.0.0.0 --port=8000` y entrar desde cualquier dispositivo de la misma red con `http://<IP-del-equipo>:8000` (abrir el puerto en el _firewall_) | Probado. La cámara del navegador queda bloqueada por falta de HTTPS; se usa "importar foto" |
| **Render + Supabase**         | Pendiente: `Dockerfile` con PHP 8.4 y Python/OpenCV, disco persistente para las imágenes, variables de entorno y `migrate --force`                                       | **No implementado**                                                                         |

## 7.4 Otros documentos entregados

| Documento                                        | Ruta                                                   | Contenido                                                                                                                                |
| ------------------------------------------------ | ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| **Manual técnico**                               | `docs/MANUAL_TECNICO.md`                               | Arquitectura, instalación, anatomía del código, diccionario de datos completo, catálogo de los 51 endpoints, respaldos y troubleshooting |
| **Diagrama entidad-relación**                    | `docs/modelo-er.dbml`                                  | Modelo para dbdiagram.io                                                                                                                 |
| **Diagrama de flujo de usuarios (ISO 9241-210)** | `docs/Diagrama de flujo de usuarios (ISO 9241-210).md` | Fase 3 de diseño: los cuatro flujos de usuario y las pantallas del prototipo                                                             |
| **Plan de autenticación (Sprint 2)**             | `autentificacion-plan.md`                              | Actividades y criterios de aceptación del sprint de seguridad                                                                            |
| **Validación del algoritmo**                     | `python/evaluacion/`                                   | Comparación del método contra las 56 imágenes de la tesis (`evaluar.py`, `resumen_natalia.csv`)                                          |
| **Usuarios de prueba**                           | `usuariosprueba.txt`                                   | Cuentas de demostración — **eliminar antes de producción**                                                                               |

## 7.5 Datos pendientes de completar antes de la entrega

| #   | Dato                                                                                                    | Dónde            |
| --- | ------------------------------------------------------------------------------------------------------- | ---------------- |
| 1   | Número de control de Fernando Díaz Rodríguez                                                            | §1.1             |
| 2   | URL raíz del _workspace_ de Notion                                                                      | §7.2             |
| 3   | Confirmar si hay un tercer integrante (aparece una persona distinta en la otra base de datos de Notion) | §1.1, §4         |
| 4   | Capturas de pantalla de las nueve pantallas y del tablero                                               | §2.3, §5.1, §5.2 |
| 5   | Licencia de entrega del software al cliente                                                             | §6.1             |
| 6   | Decisión sobre la API externa: integrar Open-Meteo o entregar §4 declarando el faltante                 | §4               |

---

_Fin del Documento de Proyecto Final — Proyecto Escala, 30 de noviembre de 2026._
