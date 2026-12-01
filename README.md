# Proyecto Escala

Cuantificación automática del daño por podredumbre en tallos de caña de azúcar, a partir de una fotografía del corte longitudinal del entrenudo.

El laboratorio de fitopatología del ITTepic estimaba ese daño a ojo: lento, variable entre personas y sin evidencia guardada. Escala lo convierte en una medición: se sube o se toma la foto, el sistema separa el tallo del fondo, detecta el tejido lesionado, calcula el **porcentaje exacto de área dañada** y lo clasifica en una **escala de severidad de 0 a 5**.

El protocolo, la escala y las imágenes de referencia provienen de la tesis de Natalia Tapia (ITTepic, 2026).

---

## Qué hace

- **Escanear un tallo** — foto desde la cámara del celular o archivo desde la computadora; devuelve el porcentaje de daño, el nivel de severidad y una imagen con las lesiones resaltadas en rojo y el contorno del tallo en verde.
- **Agrupar en tratamientos** — cada ensayo guarda sus escaneos con las condiciones de incubación (fechas, temperatura, notas) y su historial tallo por tallo.
- **Comparar tratamientos** — daño promedio con desviación estándar y gráficas entre ensayos.
- **Exportar a Excel** — el listado de tratamientos o el detalle de uno, para el análisis estadístico.
- **Administrar cuentas** — el jefe de laboratorio crea usuarios, les asigna rol y contraseña, y los puede desactivar.

## Escala de severidad

Escala diagramática de la tesis (Fig. 7.1). Cada nivel tiene un porcentaje representativo y un rango de aplicación:

| Nivel | Etiqueta      | % de referencia | Rango aplicado | Descripción                                                            |
| ----- | ------------- | --------------- | -------------- | ---------------------------------------------------------------------- |
| 0     | Sano          | 0 %             | < 3.5 %        | Sin manchas visibles.                                                  |
| 1     | Leve          | 7 %             | 3.5 – 9 %      | Pequeñas lesiones iniciales de coloración tenue.                       |
| 2     | Moderado bajo | 11 %            | 9 – 14.5 %     | Aumento en la extensión de las manchas, con coloración clara.          |
| 3     | Moderado alto | 18 %            | 14.5 – 23 %    | Manchas más definidas y extendidas.                                    |
| 4     | Severo        | 28 %            | 23 – 36 %      | Manchas extensas con oscurecimiento y posible hundimiento de la fibra. |
| 5     | Muy severo    | 44 %            | ≥ 36 %         | Necrosis con lesiones extendidas y fusión de manchas.                  |

> **Los cortes entre niveles son provisionales.** La tesis define los porcentajes representativos pero no las fronteras, así que se usa el punto medio entre ellos. Están pendientes de confirmar con Natalia. Se definen en [`config/escala.php`](config/escala.php) y, si cambian, hay que actualizar también `CORTES` en [`python/evaluacion/evaluar.py`](python/evaluacion/evaluar.py).

## Roles

| Rol                                          | Puede                                                  |
| -------------------------------------------- | ------------------------------------------------------ |
| **Jefe de laboratorio** (`jefe_laboratorio`) | Todo lo del laboratorista, más el CRUD de usuarios     |
| **Laboratorista** (`laboratorista`)          | Escanear, llevar sus tratamientos, comparar y exportar |
| **Productor** (`productor`)                  | Escanear y ver su resultado, sin que se guarde         |

Los tres roles escanean. El acceso se controla con el middleware `rol:` en [`routes/web.php`](routes/web.php).

## Stack

**Backend** — PHP 8.4 · Laravel 13 · Fortify (con passkeys y 2FA) · SQLite por defecto
**Frontend** — React 19 · Inertia 3 · TypeScript · Tailwind CSS 4 · shadcn/ui sobre Radix · Vite
**Análisis de imagen** — Python 3.13 · OpenCV · NumPy, invocado como proceso desde Laravel

El diseño nació en Figma y usa la paleta institucional del Tec (azul `#0d52a0`, marino `#1b396a`, verde hoja `#15803d` de acento), con tema claro y oscuro y adaptación a celular.

## Requisitos

- PHP **8.4** o superior
- Node **22** o superior
- Python **3.13** (o cualquier 3.x compatible con OpenCV 4.10+)
- Composer 2

## Instalación

```bash
git clone https://github.com/leafarsize/ProyectoEscala.git
cd ProyectoEscala
```

**1. Entorno virtual de Python** (Laravel lo busca en `python/.venv`):

```bash
python -m venv python/.venv
python/.venv/Scripts/pip install -r python/requirements.txt   # Windows
python/.venv/bin/pip install -r python/requirements.txt       # Linux / macOS
```

**2. Aplicación** — instala dependencias, crea el `.env`, genera la llave, migra y compila:

```bash
composer setup
```

**3. Usuarios de prueba** (opcional). El seeder exige una contraseña de al menos 12 caracteres en el `.env`, nunca viene una por defecto en el repositorio:

```bash
# en .env
SEED_PASSWORD=unacontraseñalarga
```

```bash
php artisan db:seed
```

Crea una cuenta por rol: `jefe@escala.test`, `laboratorista@escala.test`, `productor@escala.test`, más `inactivo@escala.test` para probar el bloqueo de cuentas desactivadas.

## Desarrollo

```bash
composer dev        # servidor, cola, logs y Vite a la vez
```

| Comando               | Para qué                                                         |
| --------------------- | ---------------------------------------------------------------- |
| `composer ci:check`   | Lo mismo que corre la CI: formato, tipos PHP, tipos TS y pruebas |
| `composer test`       | Pruebas de PHPUnit (con lint y PHPStan antes)                    |
| `composer lint`       | Formatea con Pint                                                |
| `npm run check`       | Revisa y formatea el frontend                                    |
| `npm run types:check` | Verifica los tipos de TypeScript                                 |
| `npm run build`       | Compila para producción                                          |

## Pruebas y CI

Las pruebas viven en [`tests/Feature/`](tests/Feature/) y cubren autenticación, roles y acceso, escaneos, tratamientos y el CRUD de usuarios.

[`.github/workflows/tests.yml`](.github/workflows/tests.yml) corre `composer ci:check` en cada _pull request_, con PHP 8.4, Node 22 y Python 3.13 instalados para que las pruebas que ejecutan el análisis real no se salten.

## Configuración

Variables propias del proyecto, todas en [`config/escala.php`](config/escala.php):

| Variable         | Por defecto                              | Para qué                                          |
| ---------------- | ---------------------------------------- | ------------------------------------------------- |
| `ESCALA_PYTHON`  | `python/.venv` si existe, si no `python` | Intérprete con el que Laravel ejecuta el análisis |
| `ESCALA_TIMEOUT` | `60`                                     | Segundos máximos por análisis                     |
| `SEED_PASSWORD`  | _(sin valor)_                            | Contraseña de las cuentas de prueba               |

Las imágenes se limitan a 10 MB y la ruta de análisis a 20 peticiones por minuto, porque cada una lanza un proceso de Python.

## Estructura

```
app/
  Enums/Rol.php              roles del sistema
  Http/Controllers/          escaneos, tratamientos, comparación, usuarios
  Http/Middleware/           VerificarRol
  Models/                    User, Tratamiento, Escaneo, AccesoTratamiento
  Services/AnalizadorTallo   puente con el script de Python
config/escala.php            escala de severidad y ajustes del análisis
python/
  analizar_tallo.py          detección de lesiones y cálculo del porcentaje
  evaluacion/                comparación contra el método original de la tesis
resources/
  css/app.css                paleta y temas
  js/pages/                  pantallas (Inertia + React)
  js/components/             componentes compartidos
routes/web.php               rutas y control de acceso por rol
docs/                        documentación del proyecto
```

## Documentación

- [`docs/MANUAL_TECNICO.md`](docs/MANUAL_TECNICO.md) — manual técnico completo
- [`docs/DOCUMENTO_PROYECTO_FINAL.md`](docs/DOCUMENTO_PROYECTO_FINAL.md) — documento de proyecto final, con alcance entregado y bitácora de sprints
- [`docs/EVIDENCIAS_TECNICAS.md`](docs/EVIDENCIAS_TECNICAS.md) — evidencias técnicas
- [`docs/Diagrama de flujo de usuarios (ISO 9241-210).md`](docs/Diagrama%20de%20flujo%20de%20usuarios%20%28ISO%209241-210%29.md) — diseño centrado en el usuario
- [`python/evaluacion/README.md`](python/evaluacion/README.md) — cómo se validó el análisis contra el método de la tesis

## Equipo

Taller Full Stack — Instituto Tecnológico de Tepic, equipo 12.

- **Ángel Rafael Herrera Carvajal** ([@leafarsize](https://github.com/leafarsize)) — backend, análisis de imagen, base de datos, CI
- **Fernando Díaz Rodríguez** — UX/UI, diseño en Figma, interfaces
