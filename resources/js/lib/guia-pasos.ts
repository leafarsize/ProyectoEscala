import { toUrl } from '@/lib/utils';
import { dashboard } from '@/routes';
import { edit as apariencia } from '@/routes/appearance';
import { create as escanear } from '@/routes/escaneo';
import {
    create as usuariosCrear,
    index as usuariosIndex,
} from '@/routes/jefe/usuarios';
import { index as comparar } from '@/routes/laboratorio/comparar';
import { index as tratamientos } from '@/routes/laboratorio/tratamientos';
import { resultados as productorResultados } from '@/routes/productor';
import { edit as perfil } from '@/routes/profile';
import type { Rol } from '@/types';

export type TipoElementoGuia =
    | 'Formulario'
    | 'Campo'
    | 'Botón'
    | 'Selector'
    | 'Vista'
    | 'Navegación';

export type PasoGuia = {
    id: string;
    /** Selector CSS del elemento a enfocar y resaltar */
    selector: string;
    titulo: string;
    descripcion: string;
    tipo?: TipoElementoGuia;
    consejo?: string;
    /** Por defecto true: mueve el foco del teclado/cursor al elemento */
    enfocar?: boolean;
    /** Si se define, solo aplica a estos roles */
    roles?: Rol[];
};

export type GuiaPantalla = {
    clave: string;
    nombre: string;
    pasos: PasoGuia[];
};

export type ParadaRecorrido = {
    clave: string;
    titulo: string;
    href: string;
};

const PASOS_DASHBOARD: PasoGuia[] = [
    {
        id: 'dashboard-servicios',
        selector: '[data-asistente="dashboard-servicios"]',
        titulo: 'Panel de servicios',
        descripcion:
            'Desde aquí accedes a todas las funciones habilitadas para tu rol en Proyecto Escala.',
        tipo: 'Vista',
        enfocar: false,
    },
    {
        id: 'servicio-escanear',
        selector: '[data-asistente="servicio-escanear-tallo"]',
        titulo: 'Escanear tallo',
        descripcion:
            'Toma o sube una fotografía del corte longitudinal del tallo de caña para calcular su porcentaje de daño y nivel de severidad.',
        tipo: 'Botón',
        consejo: 'Es el punto de partida para registrar mediciones.',
    },
    {
        id: 'servicio-tratamientos',
        selector: '[data-asistente="servicio-tratamientos"]',
        titulo: 'Tratamientos',
        descripcion:
            'Consulta el historial completo de ensayos, revisa sus tallos escaneados, corrige datos o exporta reportes a Excel.',
        tipo: 'Botón',
        roles: ['laboratorista', 'jefe_laboratorio'],
    },
    {
        id: 'servicio-comparar',
        selector: '[data-asistente="servicio-comparar"]',
        titulo: 'Comparar tratamientos',
        descripcion:
            'Compara gráficamente el daño promedio y la desviación estándar entre distintos tratamientos.',
        tipo: 'Botón',
        roles: ['laboratorista', 'jefe_laboratorio'],
    },
    {
        id: 'servicio-usuarios',
        selector: '[data-asistente="servicio-usuarios"]',
        titulo: 'Gestión de usuarios',
        descripcion:
            'Crea cuentas nuevas, asigna roles y administra el acceso de laboratoristas, productores y jefes.',
        tipo: 'Botón',
        roles: ['jefe_laboratorio'],
    },
    {
        id: 'servicio-resultados',
        selector: '[data-asistente="servicio-mis-resultados"]',
        titulo: 'Mis resultados',
        descripcion:
            'Consulta aquí el resumen del porcentaje de daño de los tratamientos asociados a tu cultivo.',
        tipo: 'Botón',
        roles: ['productor'],
    },
    {
        id: 'header-menu-usuario',
        selector: '[data-asistente="usuario-menu"]',
        titulo: 'Tu cuenta y configuración',
        descripcion:
            'Abre este menú para cambiar tu nombre, correo, contraseña, apariencia (claro/oscuro) o cerrar sesión.',
        tipo: 'Navegación',
    },
];

const PASOS_ESCANEAR: PasoGuia[] = [
    {
        id: 'escanear-modo',
        selector: '[data-asistente="escanear-modo"]',
        titulo: '¿Tratamiento nuevo o existente?',
        descripcion:
            'Elige «Nuevo» para iniciar un ensayo desde cero, o «Existente» para añadir otro tallo a un tratamiento abierto.',
        tipo: 'Selector',
        roles: ['laboratorista', 'jefe_laboratorio'],
        consejo:
            'Si cambias entre Nuevo y Existente, los campos del formulario se adaptan automáticamente.',
    },
    {
        id: 'escanear-nombre',
        selector: '#nombre',
        titulo: 'Nombre del tratamiento',
        descripcion:
            'Escribe aquí un nombre claro para identificar el ensayo o lote (por ejemplo: variedad, hongo, dosis o testigo).',
        tipo: 'Campo',
        roles: ['laboratorista', 'jefe_laboratorio'],
    },
    {
        id: 'escanear-fecha-inicio',
        selector: '#fecha_inicio',
        titulo: 'Fecha de inicio',
        descripcion:
            'Indica el día en que comenzó la incubación o aplicación del tratamiento.',
        tipo: 'Campo',
        roles: ['laboratorista', 'jefe_laboratorio'],
    },
    {
        id: 'escanear-fecha-fin',
        selector: '#fecha_fin',
        titulo: 'Fecha de término (opcional)',
        descripcion:
            'Selecciona cuándo finaliza o se evalúa la incubación. Debe ser igual o posterior a la fecha de inicio.',
        tipo: 'Campo',
        roles: ['laboratorista', 'jefe_laboratorio'],
        consejo:
            'Si aún no la defines, puedes asignarla después editando el tratamiento.',
    },
    {
        id: 'escanear-temperatura',
        selector: '#temperatura',
        titulo: 'Temperatura de incubación',
        descripcion:
            'Elige aquí la temperatura controlada bajo la cual se mantuvo el ensayo.',
        tipo: 'Selector',
        roles: ['laboratorista', 'jefe_laboratorio'],
    },
    {
        id: 'escanear-tratamiento-existente',
        selector: '#tratamiento',
        titulo: 'Seleccionar tratamiento abierto',
        descripcion:
            'Busca y elige el tratamiento al que quieres agregar este nuevo escaneo.',
        tipo: 'Selector',
        roles: ['laboratorista', 'jefe_laboratorio'],
    },
    {
        id: 'escanear-numero-cana',
        selector: '#numero_cana',
        titulo: 'Número de caña',
        descripcion:
            'Escribe la etiqueta de este tallo (por ejemplo: Caña 1) para distinguirlo de los demás dentro del mismo tratamiento.',
        tipo: 'Campo',
        roles: ['laboratorista', 'jefe_laboratorio'],
        consejo:
            'Al agregar más escaneos al mismo tratamiento, el sistema sugiere automáticamente el siguiente número.',
    },
    {
        id: 'escanear-camara-marco',
        selector: '[data-asistente="escanear-camara-marco"]',
        titulo: 'Abrir cámara con marco',
        descripcion:
            'Abre el visor guiado con un recuadro para alinear el tallo a 30 cm sobre un fondo blanco liso.',
        tipo: 'Botón',
    },
    {
        id: 'escanear-camara-nativa',
        selector: '[data-asistente="escanear-camara-nativa"]',
        titulo: 'Cámara del celular',
        descripcion:
            'Si lo prefieres, captura la fotografía usando directamente la cámara predeterminada de tu dispositivo.',
        tipo: 'Botón',
    },
    {
        id: 'escanear-subir-imagen',
        selector: '[data-asistente="escanear-subir-imagen"]',
        titulo: 'Subir o arrastrar imagen',
        descripcion:
            'Haz clic aquí (o arrastra un archivo JPG, PNG o WEBP) para cargar la fotografía del corte longitudinal del tallo.',
        tipo: 'Botón',
        consejo:
            'En cuanto cargues una foto, el asistente avanzará automáticamente a la vista previa y al botón Analizar.',
    },
    {
        id: 'escanear-vista-previa',
        selector: '[data-asistente="escanear-vista-previa"]',
        titulo: 'Vista previa de la foto',
        descripcion:
            'Verifica que el tallo esté completo, enfocado y sobre fondo claro antes de iniciar el análisis.',
        tipo: 'Vista',
        enfocar: false,
    },
    {
        id: 'escanear-quitar-foto',
        selector: '[data-asistente="escanear-quitar-foto"]',
        titulo: 'Quitar fotografía',
        descripcion:
            'Si la imagen no es adecuada, presiona aquí para descartarla sin perder los datos del tratamiento.',
        tipo: 'Botón',
    },
    {
        id: 'escanear-analizar',
        selector: '[data-asistente="escanear-analizar"]',
        titulo: 'Analizar tallo',
        descripcion:
            'Envía la fotografía al motor de visión artificial para segmentar el tallo y detectar las áreas lesionadas.',
        tipo: 'Botón',
        consejo:
            'Al presionarlo se abrirá el editor de máscara para que revises o ajustes la detección.',
    },
    {
        id: 'mascara-lienzo',
        selector: '[data-asistente="mascara-lienzo"]',
        titulo: 'Revisión de máscara',
        descripcion:
            'Las zonas en rojo fueron detectadas por el sistema y las azules marcadas manualmente. Arrastra el pincel sobre el tallo para corregir.',
        tipo: 'Vista',
        enfocar: false,
    },
    {
        id: 'mascara-herramienta',
        selector: '[data-asistente="mascara-herramienta"]',
        titulo: 'Borrar o marcar daño',
        descripcion:
            'Cambia entre «Borrar daño» para quitar falsos positivos y «Marcar daño» para añadir lesiones que el sistema no detectó.',
        tipo: 'Selector',
    },
    {
        id: 'mascara-pincel',
        selector: '[data-asistente="mascara-pincel"]',
        titulo: 'Grosor del pincel',
        descripcion:
            'Desliza este control para ajustar el diámetro del pincel entre 2 y 96 píxeles según el tamaño de la lesión.',
        tipo: 'Campo',
    },
    {
        id: 'mascara-vista',
        selector: '[data-asistente="mascara-vista"]',
        titulo: 'Alternar Lesiones / Original',
        descripcion:
            'Oculta temporalmente los colores de la máscara para comparar con la fotografía original.',
        tipo: 'Selector',
    },
    {
        id: 'mascara-restablecer',
        selector: '[data-asistente="mascara-restablecer"]',
        titulo: 'Restablecer detección',
        descripcion:
            'Descarta tus trazos manuales y vuelve a la máscara automática inicial.',
        tipo: 'Botón',
    },
    {
        id: 'mascara-confirmar',
        selector: '[data-asistente="mascara-confirmar"]',
        titulo: 'Confirmar y guardar resultado',
        descripcion:
            'Calcula el porcentaje definitivo de daño, asigna el nivel de severidad y guarda el escaneo en el tratamiento.',
        tipo: 'Botón',
    },
    {
        id: 'resultado-medidor',
        selector: '[data-asistente="resultado-medidor"]',
        titulo: 'Resultado y nivel de severidad',
        descripcion:
            'Muestra el porcentaje exacto de área afectada, la etiqueta diagnóstica y su posición en la escala de severidad.',
        tipo: 'Vista',
        enfocar: false,
    },
    {
        id: 'resultado-vista',
        selector: '[data-asistente="resultado-vista"]',
        titulo: 'Comparar resultado',
        descripcion:
            'Alterna entre la imagen con lesiones resaltadas en rojo y la fotografía original.',
        tipo: 'Selector',
    },
    {
        id: 'resultado-acciones',
        selector: '[data-asistente="resultado-acciones"]',
        titulo: '¿Qué deseas hacer ahora?',
        descripcion:
            'Puedes escanear otro tallo del mismo tratamiento, iniciar uno nuevo o volver al inicio.',
        tipo: 'Botón',
        enfocar: false,
    },
];

const PASOS_TRATAMIENTOS: PasoGuia[] = [
    {
        id: 'tratamientos-buscar',
        selector: '#buscar',
        titulo: 'Buscar tratamiento',
        descripcion:
            'Escribe aquí el nombre del ensayo para filtrar el historial automáticamente.',
        tipo: 'Campo',
    },
    {
        id: 'tratamientos-laboratorista',
        selector: '#laboratorista',
        titulo: 'Filtrar por laboratorista',
        descripcion:
            'Como Jefe de laboratorio, puedes ver únicamente los tratamientos registrados por una persona específica.',
        tipo: 'Selector',
        roles: ['jefe_laboratorio'],
    },
    {
        id: 'tratamientos-desde',
        selector: '#historial-desde',
        titulo: 'Iniciados desde',
        descripcion:
            'Filtra los tratamientos cuya fecha de inicio sea igual o posterior a este día.',
        tipo: 'Campo',
    },
    {
        id: 'tratamientos-hasta',
        selector: '#historial-hasta',
        titulo: 'Iniciados hasta',
        descripcion: 'Define la fecha límite superior del rango de búsqueda.',
        tipo: 'Campo',
    },
    {
        id: 'tratamientos-ver-todos',
        selector: '[data-asistente="tratamientos-ver-todos"]',
        titulo: 'Ver todos de corrido',
        descripcion:
            'Activa este interruptor para mostrar todos los tratamientos en una sola vista sin paginación.',
        tipo: 'Botón',
    },
    {
        id: 'tratamientos-exportar',
        selector: '[data-asistente="tratamientos-exportar"]',
        titulo: 'Exportar a Excel',
        descripcion:
            'Descarga una hoja de cálculo con los tratamientos que coinciden con los filtros actuales.',
        tipo: 'Botón',
    },
    {
        id: 'tratamientos-nuevo',
        selector: '[data-asistente="tratamientos-nuevo"]',
        titulo: 'Nuevo tratamiento',
        descripcion:
            'Te lleva a la pantalla de escaneo para iniciar un tratamiento nuevo desde su primer tallo.',
        tipo: 'Botón',
    },
    {
        id: 'tratamientos-lista',
        selector: '[data-asistente="tratamientos-lista"]',
        titulo: 'Tarjetas de tratamientos',
        descripcion:
            'Haz clic sobre cualquier tarjeta para abrir la ficha del tratamiento, revisar sus tallos, editarlo o agregar más escaneos.',
        tipo: 'Vista',
        enfocar: false,
    },
];

const PASOS_TRATAMIENTO_DETALLE: PasoGuia[] = [
    {
        id: 'detalle-info',
        selector: '[data-asistente="detalle-info"]',
        titulo: 'Ficha del tratamiento',
        descripcion:
            'Resume la temperatura, fechas, duración, responsable y el porcentaje de daño promedio con su desviación estándar.',
        tipo: 'Vista',
        enfocar: false,
    },
    {
        id: 'detalle-agregar-escaneo',
        selector: '[data-asistente="detalle-agregar-escaneo"]',
        titulo: 'Agregar escaneo',
        descripcion:
            'Abre el escáner con este tratamiento ya preseleccionado para sumar el siguiente tallo rápidamente.',
        tipo: 'Botón',
    },
    {
        id: 'detalle-editar',
        selector: '[data-asistente="detalle-editar"]',
        titulo: 'Editar o cerrar tratamiento',
        descripcion:
            'Modifica el nombre, fechas, temperatura, notas o cambia su estado a «Cerrado» cuando concluya el ensayo.',
        tipo: 'Botón',
    },
    {
        id: 'detalle-exportar',
        selector: '[data-asistente="detalle-exportar"]',
        titulo: 'Exportar detalle a Excel',
        descripcion:
            'Genera un reporte Excel con los datos generales y el listado de cada tallo escaneado.',
        tipo: 'Botón',
    },
    {
        id: 'detalle-eliminar',
        selector: '[data-asistente="detalle-eliminar"]',
        titulo: 'Eliminar tratamiento',
        descripcion:
            'Elimina permanentemente el tratamiento y sus escaneos tras confirmar la acción.',
        tipo: 'Botón',
    },
    {
        id: 'detalle-escaneos',
        selector: '[data-asistente="detalle-escaneos"]',
        titulo: 'Galería de escaneos',
        descripcion:
            'Toca cualquier tallo para inspeccionar su imagen original y resaltada en grande, o descartarlo si la captura salió mal.',
        tipo: 'Vista',
        enfocar: false,
    },
];

const PASOS_COMPARAR: PasoGuia[] = [
    {
        id: 'comparar-buscar',
        selector: '#buscar',
        titulo: 'Buscar tratamiento',
        descripcion:
            'Filtra por nombre los ensayos que quieres incluir en la comparativa.',
        tipo: 'Campo',
    },
    {
        id: 'comparar-estado',
        selector: '#estado',
        titulo: 'Filtrar por estado',
        descripcion:
            'Elige si deseas comparar tratamientos abiertos, cerrados o todos juntos.',
        tipo: 'Selector',
    },
    {
        id: 'comparar-desde',
        selector: '#comparar-desde',
        titulo: 'Iniciados desde',
        descripcion: 'Acota los tratamientos comparados por su fecha inicial.',
        tipo: 'Campo',
    },
    {
        id: 'comparar-hasta',
        selector: '#comparar-hasta',
        titulo: 'Iniciados hasta',
        descripcion: 'Define la fecha límite para los tratamientos incluidos.',
        tipo: 'Campo',
    },
    {
        id: 'comparar-seleccion',
        selector: '[data-asistente="comparar-seleccion"]',
        titulo: 'Elegir tratamientos a graficar',
        descripcion:
            'Marca o desmarca las casillas de los tratamientos que aparecerán en la gráfica y en la tabla inferior.',
        tipo: 'Selector',
        enfocar: false,
    },
    {
        id: 'comparar-grafica',
        selector: '[data-asistente="comparar-grafica"]',
        titulo: 'Gráfica comparativa',
        descripcion:
            'Muestra las barras de daño promedio junto con sus líneas de desviación estándar para detectar diferencias entre tratamientos.',
        tipo: 'Vista',
        enfocar: false,
    },
    {
        id: 'comparar-exportar',
        selector: '[data-asistente="comparar-exportar"]',
        titulo: 'Exportar comparativa',
        descripcion:
            'Descarga en Excel exactamente los tratamientos que tienes seleccionados en la gráfica.',
        tipo: 'Botón',
    },
];

const PASOS_USUARIOS: PasoGuia[] = [
    {
        id: 'usuarios-buscar',
        selector: '[data-asistente="usuarios-buscar"]',
        titulo: 'Buscar usuario',
        descripcion:
            'Escribe un nombre o correo para encontrar rápidamente una cuenta.',
        tipo: 'Campo',
    },
    {
        id: 'usuarios-filtro-rol',
        selector: '[data-asistente="usuarios-filtro-rol"]',
        titulo: 'Filtrar por rol',
        descripcion:
            'Muestra únicamente Jefes de laboratorio, Laboratoristas o Productores.',
        tipo: 'Selector',
    },
    {
        id: 'usuarios-nuevo',
        selector: '[data-asistente="usuarios-nuevo"]',
        titulo: 'Crear nuevo usuario',
        descripcion:
            'Abre el formulario de registro para dar de alta a un nuevo integrante.',
        tipo: 'Botón',
    },
    {
        id: 'usuarios-tabla',
        selector: '[data-asistente="usuarios-tabla"]',
        titulo: 'Administrar cuentas',
        descripcion:
            'Haz clic en cualquier fila para editar el nombre, cambiar el rol, asignar una contraseña nueva, desactivar o eliminar la cuenta.',
        tipo: 'Vista',
        enfocar: false,
    },
];

const PASOS_USUARIOS_CREAR: PasoGuia[] = [
    {
        id: 'usuario-crear-nombre',
        selector: '#name',
        titulo: 'Nombre completo',
        descripcion:
            'Ingresa aquí el nombre y apellidos del usuario tal como aparecerán en los tratamientos y reportes.',
        tipo: 'Campo',
    },
    {
        id: 'usuario-crear-correo',
        selector: '#email',
        titulo: 'Correo electrónico',
        descripcion:
            'Será el identificador con el que esta persona iniciará sesión.',
        tipo: 'Campo',
    },
    {
        id: 'usuario-crear-rol',
        selector: '#rol',
        titulo: 'Rol del usuario',
        descripcion:
            'Define a qué secciones tiene acceso: Productor (escaneo rápido y sus resultados), Laboratorista (tratamientos y comparativas) o Jefe de laboratorio.',
        tipo: 'Selector',
    },
    {
        id: 'usuario-crear-password',
        selector: '#password',
        titulo: 'Contraseña temporal',
        descripcion:
            'Asigna una contraseña inicial y compártela con el usuario para su primer ingreso.',
        tipo: 'Campo',
    },
    {
        id: 'usuario-crear-confirmar',
        selector: '#password_confirmation',
        titulo: 'Confirmar contraseña',
        descripcion:
            'Vuelve a escribir exactamente la misma contraseña temporal para evitar errores de captura.',
        tipo: 'Campo',
    },
    {
        id: 'usuario-crear-guardar',
        selector: '[data-asistente="usuarios-crear-guardar"]',
        titulo: 'Guardar usuario',
        descripcion:
            'Crea la cuenta nueva en el sistema y la deja lista para iniciar sesión.',
        tipo: 'Botón',
    },
];

const PASOS_PERFIL: PasoGuia[] = [
    {
        id: 'perfil-nombre',
        selector: '#name',
        titulo: 'Tu nombre',
        descripcion:
            'Actualiza cómo aparece tu nombre en la barra superior y en los reportes.',
        tipo: 'Campo',
    },
    {
        id: 'perfil-correo',
        selector: '#email',
        titulo: 'Correo electrónico',
        descripcion:
            'Modifica el correo electrónico asociado a tu cuenta de acceso.',
        tipo: 'Campo',
    },
    {
        id: 'perfil-guardar',
        selector: '[data-test="update-profile-button"]',
        titulo: 'Guardar cambios',
        descripcion:
            'Aplica y guarda las modificaciones realizadas en tu perfil.',
        tipo: 'Botón',
    },
];

const PASOS_APARIENCIA: PasoGuia[] = [
    {
        id: 'apariencia-tema',
        selector: '[data-asistente="apariencia-tema"]',
        titulo: 'Tema de la interfaz',
        descripcion:
            'Elige entre tema Claro, Oscuro o Automático según la configuración de tu dispositivo.',
        tipo: 'Selector',
    },
];

const PASOS_PRODUCTOR_RESULTADOS: PasoGuia[] = [
    {
        id: 'productor-resultados-cabecera',
        selector: '[data-asistente="productor-resultados"]',
        titulo: 'Mis resultados',
        descripcion:
            'En esta sección consultarás el porcentaje de daño de los tratamientos relacionados con tu cultivo.',
        tipo: 'Vista',
        enfocar: false,
    },
];

export function obtenerGuiaParaRuta(
    pathname: string,
    rol?: Rol,
): GuiaPantalla | null {
    const filtrarPorRol = (pasos: PasoGuia[]) =>
        pasos.filter(
            (paso) =>
                !paso.roles || (rol !== undefined && paso.roles.includes(rol)),
        );

    const rutaDashboard = toUrl(dashboard());
    const rutaEscanear = toUrl(escanear());
    const rutaTratamientos = toUrl(tratamientos());
    const rutaComparar = toUrl(comparar());
    const rutaUsuarios = toUrl(usuariosIndex());
    const rutaUsuariosCrear = toUrl(usuariosCrear());
    const rutaPerfil = toUrl(perfil());
    const rutaApariencia = toUrl(apariencia());
    const rutaProductor = toUrl(productorResultados());

    if (pathname === rutaDashboard) {
        return {
            clave: 'dashboard',
            nombre: 'Inicio',
            pasos: filtrarPorRol(PASOS_DASHBOARD),
        };
    }

    if (pathname === rutaEscanear) {
        return {
            clave: 'escanear',
            nombre: 'Escanear tallo',
            pasos: filtrarPorRol(PASOS_ESCANEAR),
        };
    }

    if (pathname === rutaTratamientos) {
        return {
            clave: 'tratamientos',
            nombre: 'Tratamientos',
            pasos: filtrarPorRol(PASOS_TRATAMIENTOS),
        };
    }

    if (pathname.startsWith(`${rutaTratamientos}/`)) {
        return {
            clave: 'tratamiento-detalle',
            nombre: 'Detalle del tratamiento',
            pasos: filtrarPorRol(PASOS_TRATAMIENTO_DETALLE),
        };
    }

    if (pathname === rutaComparar) {
        return {
            clave: 'comparar',
            nombre: 'Comparar tratamientos',
            pasos: filtrarPorRol(PASOS_COMPARAR),
        };
    }

    if (pathname === rutaUsuarios) {
        return {
            clave: 'usuarios',
            nombre: 'Usuarios',
            pasos: filtrarPorRol(PASOS_USUARIOS),
        };
    }

    if (pathname === rutaUsuariosCrear) {
        return {
            clave: 'usuarios-crear',
            nombre: 'Nuevo usuario',
            pasos: filtrarPorRol(PASOS_USUARIOS_CREAR),
        };
    }

    if (pathname === rutaPerfil) {
        return {
            clave: 'perfil',
            nombre: 'Perfil',
            pasos: filtrarPorRol(PASOS_PERFIL),
        };
    }

    if (pathname === rutaApariencia) {
        return {
            clave: 'apariencia',
            nombre: 'Apariencia',
            pasos: filtrarPorRol(PASOS_APARIENCIA),
        };
    }

    if (pathname === rutaProductor) {
        return {
            clave: 'productor-resultados',
            nombre: 'Mis resultados',
            pasos: filtrarPorRol(PASOS_PRODUCTOR_RESULTADOS),
        };
    }

    return null;
}

/**
 * Orden de pantallas del recorrido completo guiado según el rol del usuario.
 */
export function obtenerRecorridoCompleto(rol?: Rol): ParadaRecorrido[] {
    const base: ParadaRecorrido[] = [
        { clave: 'dashboard', titulo: 'Inicio', href: toUrl(dashboard()) },
        {
            clave: 'escanear',
            titulo: 'Escanear tallo',
            href: toUrl(escanear()),
        },
    ];

    if (rol === 'laboratorista' || rol === 'jefe_laboratorio') {
        base.push(
            {
                clave: 'tratamientos',
                titulo: 'Tratamientos',
                href: toUrl(tratamientos()),
            },
            {
                clave: 'comparar',
                titulo: 'Comparar',
                href: toUrl(comparar()),
            },
        );
    }

    if (rol === 'jefe_laboratorio') {
        base.push({
            clave: 'usuarios',
            titulo: 'Usuarios',
            href: toUrl(usuariosIndex()),
        });
    }

    if (rol === 'productor') {
        base.push({
            clave: 'productor-resultados',
            titulo: 'Mis resultados',
            href: toUrl(productorResultados()),
        });
    }

    return base;
}
