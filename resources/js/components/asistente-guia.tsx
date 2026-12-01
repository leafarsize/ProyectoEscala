import { router, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    CheckCircle2,
    Compass,
    HelpCircle,
    Lightbulb,
    MousePointerClick,
    Play,
    Route,
    X,
} from 'lucide-react';
import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useLayoutEffect,
    useMemo,
    useRef,
    useState,
} from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useCurrentUrl } from '@/hooks/use-current-url';
import {
    obtenerGuiaParaRuta,
    obtenerRecorridoCompleto,
} from '@/lib/guia-pasos';
import type { ParadaRecorrido, PasoGuia } from '@/lib/guia-pasos';
import { cn } from '@/lib/utils';

const CLAVE_RECORRIDO_COMPLETO = 'escala:asistente:recorrido_completo';
const PADDING_FOCO = 6;
const MARGEN_PANTALLA = 12;

type Rectangulo = {
    top: number;
    left: number;
    right: number;
    bottom: number;
    width: number;
    height: number;
};

type ContextoAsistente = {
    activo: boolean;
    modoExplorar: boolean;
    recorridoCompleto: boolean;
    hayPasosEnPantalla: boolean;
    nombrePantalla: string | null;
    iniciarGuiaPantalla: (opciones?: { desdePasoId?: string }) => void;
    iniciarRecorridoCompleto: () => void;
    alternarModoExplorar: () => void;
    cerrarAsistente: () => void;
};

const AsistenteContext = createContext<ContextoAsistente | null>(null);

export function useAsistente(): ContextoAsistente {
    const contexto = useContext(AsistenteContext);
    if (!contexto) {
        throw new Error(
            'useAsistente debe usarse dentro de AsistenteProvider.',
        );
    }
    return contexto;
}

function esElementoVisible(elemento: Element): elemento is HTMLElement {
    if (!(elemento instanceof HTMLElement) || !elemento.isConnected) {
        return false;
    }

    const estilos = window.getComputedStyle(elemento);
    if (
        estilos.display === 'none' ||
        estilos.visibility === 'hidden' ||
        estilos.opacity === '0'
    ) {
        return false;
    }

    const rect = elemento.getBoundingClientRect();
    return (
        rect.width > 0 &&
        rect.height > 0 &&
        elemento.getClientRects().length > 0
    );
}

function buscarElementoVisible(selector: string): HTMLElement | null {
    try {
        const candidatos = document.querySelectorAll(selector);
        for (const candidato of candidatos) {
            if (esElementoVisible(candidato)) {
                return candidato;
            }
        }
    } catch {
        return null;
    }

    return null;
}

function filtrarPasosVisibles(pasos: PasoGuia[]): PasoGuia[] {
    return pasos.filter(
        (paso) => buscarElementoVisible(paso.selector) !== null,
    );
}

function obtenerElementoEnfocable(contenedor: HTMLElement): HTMLElement | null {
    const selectorEnfocable =
        'input:not([type="hidden"]):not([disabled]):not(.sr-only), select:not([disabled]), textarea:not([disabled]), button:not([disabled]):not([aria-label^="Información sobre"]), a[href], [tabindex]:not([tabindex="-1"])';

    if (contenedor.matches(selectorEnfocable)) {
        return contenedor;
    }

    const hijos = contenedor.querySelectorAll<HTMLElement>(selectorEnfocable);
    for (const hijo of hijos) {
        if (esElementoVisible(hijo)) {
            return hijo;
        }
    }
    return null;
}

function enfocarPasoPorSelector(paso: PasoGuia) {
    if (paso.enfocar === false) {
        return;
    }

    const elemento = buscarElementoVisible(paso.selector);
    if (!elemento) {
        return;
    }

    const objetivo = obtenerElementoEnfocable(elemento);
    if (objetivo) {
        objetivo.focus({ preventScroll: true });
    }
}

function leerRectangulo(elemento: HTMLElement): Rectangulo | null {
    if (!elemento.isConnected) {
        return null;
    }
    const r = elemento.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) {
        return null;
    }
    return {
        top: r.top,
        left: r.left,
        right: r.right,
        bottom: r.bottom,
        width: r.width,
        height: r.height,
    };
}

function esElementoDeTextoEnfocado(): boolean {
    const activo = document.activeElement;
    if (!(activo instanceof HTMLElement)) {
        return false;
    }

    if (
        activo instanceof HTMLInputElement ||
        activo instanceof HTMLTextAreaElement ||
        activo instanceof HTMLSelectElement
    ) {
        return true;
    }

    return activo.isContentEditable;
}

function esInputAvanzableConEnter(): boolean {
    const activo = document.activeElement;
    if (activo instanceof HTMLInputElement) {
        return (
            activo.type !== 'submit' &&
            activo.type !== 'button' &&
            activo.type !== 'checkbox' &&
            activo.type !== 'radio' &&
            activo.type !== 'file'
        );
    }
    return false;
}

export function AsistenteProvider({ children }: { children: ReactNode }) {
    const { auth } = usePage().props;
    const rol = auth.user?.rol;
    const { currentUrl } = useCurrentUrl();

    const guiaActual = useMemo(
        () => obtenerGuiaParaRuta(currentUrl, rol),
        [currentUrl, rol],
    );
    const recorrido = useMemo(() => obtenerRecorridoCompleto(rol), [rol]);

    const [activo, setActivo] = useState(false);
    const [modoExplorar, setModoExplorar] = useState(false);
    const [recorridoCompleto, setRecorridoCompleto] = useState(false);
    const [pasoIdActivo, setPasoIdActivo] = useState<string | null>(null);
    const [pasoExplorado, setPasoExplorado] = useState<PasoGuia | null>(null);
    const [pasosVisibles, setPasosVisibles] = useState<PasoGuia[]>([]);

    const actualizarPasosVisibles = useCallback(() => {
        if (!guiaActual || typeof document === 'undefined') {
            setPasosVisibles([]);
            return [];
        }
        const visibles = filtrarPasosVisibles(guiaActual.pasos);
        setPasosVisibles((anteriores) => {
            if (
                anteriores.length === visibles.length &&
                anteriores.every((p, i) => p.id === visibles[i]?.id)
            ) {
                return anteriores;
            }
            return visibles;
        });
        return visibles;
    }, [guiaActual]);

    // Mantener actualizada la lista de pasos visibles cuando cambia la pantalla o el DOM
    useEffect(() => {
        const timer = window.setTimeout(() => {
            actualizarPasosVisibles();
        }, 0);

        if (!activo && !modoExplorar) {
            return () => window.clearTimeout(timer);
        }

        let raf = 0;
        const observador = new MutationObserver(() => {
            window.cancelAnimationFrame(raf);
            raf = window.requestAnimationFrame(() => {
                actualizarPasosVisibles();
            });
        });

        observador.observe(document.body, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ['class', 'hidden', 'disabled', 'data-state'],
        });

        return () => {
            window.clearTimeout(timer);
            window.cancelAnimationFrame(raf);
            observador.disconnect();
        };
    }, [activo, modoExplorar, actualizarPasosVisibles]);

    // Si un paso dinámico desaparece (ej. al subir foto o cambiar a Máscara / Resultado),
    // avanza automáticamente al primer paso visible posterior.
    const indiceActual = useMemo(() => {
        if (pasosVisibles.length === 0) {
            return -1;
        }
        if (!pasoIdActivo) {
            return 0;
        }

        const idxExacto = pasosVisibles.findIndex((p) => p.id === pasoIdActivo);
        if (idxExacto !== -1) {
            return idxExacto;
        }

        if (guiaActual) {
            const indiceMaestro = guiaActual.pasos.findIndex(
                (p) => p.id === pasoIdActivo,
            );
            if (indiceMaestro !== -1) {
                const visiblesPorId = new Map(
                    pasosVisibles.map((p, i) => [p.id, i]),
                );

                for (
                    let i = indiceMaestro + 1;
                    i < guiaActual.pasos.length;
                    i++
                ) {
                    const encontrado = visiblesPorId.get(
                        guiaActual.pasos[i].id,
                    );
                    if (encontrado !== undefined) {
                        return encontrado;
                    }
                }

                for (let i = indiceMaestro - 1; i >= 0; i--) {
                    const encontrado = visiblesPorId.get(
                        guiaActual.pasos[i].id,
                    );
                    if (encontrado !== undefined) {
                        return encontrado;
                    }
                }
            }
        }

        return 0;
    }, [pasosVisibles, pasoIdActivo, guiaActual]);

    const pasoActual =
        indiceActual >= 0 ? (pasosVisibles[indiceActual] ?? null) : null;

    const siguienteParada: ParadaRecorrido | null = useMemo(() => {
        if (!recorridoCompleto || !guiaActual) {
            return null;
        }
        const idx = recorrido.findIndex((p) => p.clave === guiaActual.clave);
        if (idx === -1 || idx + 1 >= recorrido.length) {
            return null;
        }
        return recorrido[idx + 1] ?? null;
    }, [recorridoCompleto, guiaActual, recorrido]);

    // Continuar el "Recorrido completo" al navegar a otra pantalla
    useEffect(() => {
        if (typeof window === 'undefined') {
            return;
        }
        const pendiente =
            window.sessionStorage.getItem(CLAVE_RECORRIDO_COMPLETO) === '1';

        if (!pendiente || !guiaActual) {
            return;
        }

        const timer = window.setTimeout(() => {
            const visibles = actualizarPasosVisibles();
            if (visibles.length > 0) {
                setRecorridoCompleto(true);
                setModoExplorar(false);
                setPasoIdActivo(visibles[0].id);
                setActivo(true);
            }
        }, 180);

        return () => window.clearTimeout(timer);
    }, [currentUrl, guiaActual, actualizarPasosVisibles]);

    const cerrarAsistente = useCallback(() => {
        setActivo(false);
        setModoExplorar(false);
        setRecorridoCompleto(false);
        setPasoIdActivo(null);
        setPasoExplorado(null);
        if (typeof window !== 'undefined') {
            window.sessionStorage.removeItem(CLAVE_RECORRIDO_COMPLETO);
        }
    }, []);

    const iniciarGuiaPantalla = useCallback(
        (opciones?: { desdePasoId?: string }) => {
            if (!guiaActual) {
                return;
            }
            const visibles = actualizarPasosVisibles();
            if (visibles.length === 0) {
                return;
            }

            const inicial =
                opciones?.desdePasoId &&
                visibles.some((p) => p.id === opciones.desdePasoId)
                    ? opciones.desdePasoId
                    : visibles[0].id;

            if (typeof window !== 'undefined') {
                window.sessionStorage.removeItem(CLAVE_RECORRIDO_COMPLETO);
            }

            setRecorridoCompleto(false);
            setModoExplorar(false);
            setPasoExplorado(null);
            setPasoIdActivo(inicial);
            setActivo(true);
        },
        [guiaActual, actualizarPasosVisibles],
    );

    const iniciarRecorridoCompleto = useCallback(() => {
        if (typeof window !== 'undefined') {
            window.sessionStorage.setItem(CLAVE_RECORRIDO_COMPLETO, '1');
        }

        setModoExplorar(false);
        setPasoExplorado(null);
        setRecorridoCompleto(true);

        const primera = recorrido[0];
        if (primera && currentUrl !== primera.href) {
            router.visit(primera.href);
            return;
        }

        const visibles = actualizarPasosVisibles();
        if (visibles.length > 0) {
            setPasoIdActivo(visibles[0].id);
            setActivo(true);
        }
    }, [recorrido, currentUrl, actualizarPasosVisibles]);

    const alternarModoExplorar = useCallback(() => {
        if (typeof window !== 'undefined') {
            window.sessionStorage.removeItem(CLAVE_RECORRIDO_COMPLETO);
        }
        actualizarPasosVisibles();
        setActivo(false);
        setRecorridoCompleto(false);
        setPasoIdActivo(null);
        setPasoExplorado(null);
        setModoExplorar((prev) => !prev);
    }, [actualizarPasosVisibles]);

    const irAnterior = useCallback(() => {
        if (indiceActual <= 0) {
            return;
        }
        const anterior = pasosVisibles[indiceActual - 1];
        if (anterior) {
            setPasoIdActivo(anterior.id);
        }
    }, [indiceActual, pasosVisibles]);

    const irSiguiente = useCallback(() => {
        const visibles = actualizarPasosVisibles();
        const lista = visibles.length > 0 ? visibles : pasosVisibles;
        const idxActual = pasoActual
            ? lista.findIndex((p) => p.id === pasoActual.id)
            : indiceActual;

        if (idxActual + 1 < lista.length) {
            const siguiente = lista[idxActual + 1];
            if (siguiente) {
                setPasoIdActivo(siguiente.id);
            }
            return;
        }

        if (siguienteParada) {
            setActivo(false);
            setPasoIdActivo(null);
            router.visit(siguienteParada.href);
            return;
        }

        cerrarAsistente();
    }, [
        actualizarPasosVisibles,
        pasosVisibles,
        pasoActual,
        indiceActual,
        siguienteParada,
        cerrarAsistente,
    ]);

    // Atajos de teclado: Escape cierra, ArrowLeft/Right navega, Enter avanza desde un input
    useEffect(() => {
        if (!activo && !modoExplorar) {
            return;
        }

        const manejarTecla = (evento: KeyboardEvent) => {
            if (evento.key === 'Escape') {
                evento.preventDefault();
                cerrarAsistente();
                return;
            }

            if (!activo) {
                return;
            }

            if (evento.key === 'Enter' && esInputAvanzableConEnter()) {
                evento.preventDefault();
                irSiguiente();
                return;
            }

            if (esElementoDeTextoEnfocado()) {
                return;
            }

            if (evento.key === 'ArrowRight') {
                evento.preventDefault();
                irSiguiente();
            } else if (evento.key === 'ArrowLeft') {
                evento.preventDefault();
                irAnterior();
            }
        };

        window.addEventListener('keydown', manejarTecla, true);
        return () => window.removeEventListener('keydown', manejarTecla, true);
    }, [activo, modoExplorar, cerrarAsistente, irSiguiente, irAnterior]);

    const valorContexto: ContextoAsistente = useMemo(
        () => ({
            activo,
            modoExplorar,
            recorridoCompleto,
            hayPasosEnPantalla: (guiaActual?.pasos.length ?? 0) > 0,
            nombrePantalla: guiaActual?.nombre ?? null,
            iniciarGuiaPantalla,
            iniciarRecorridoCompleto,
            alternarModoExplorar,
            cerrarAsistente,
        }),
        [
            activo,
            modoExplorar,
            recorridoCompleto,
            guiaActual,
            iniciarGuiaPantalla,
            iniciarRecorridoCompleto,
            alternarModoExplorar,
            cerrarAsistente,
        ],
    );

    return (
        <AsistenteContext.Provider value={valorContexto}>
            {children}

            {!activo &&
                !modoExplorar &&
                (guiaActual?.pasos.length ?? 0) > 0 && (
                    <BotonFlotanteAsistente
                        nombrePantalla={guiaActual?.nombre ?? 'esta pantalla'}
                        onIniciar={() => iniciarGuiaPantalla()}
                    />
                )}

            {activo && pasoActual && (
                <OverlayPasoAPaso
                    paso={pasoActual}
                    indice={indiceActual}
                    total={pasosVisibles.length}
                    nombrePantalla={guiaActual?.nombre ?? 'Guía'}
                    siguienteParada={siguienteParada}
                    onAnterior={irAnterior}
                    onSiguiente={irSiguiente}
                    onCerrar={cerrarAsistente}
                />
            )}

            {modoExplorar && guiaActual && (
                <OverlayExplorar
                    pasos={pasosVisibles}
                    pasoSeleccionado={pasoExplorado}
                    onSeleccionar={setPasoExplorado}
                    onPasarAGuia={(desdePasoId) =>
                        iniciarGuiaPantalla({ desdePasoId })
                    }
                    onCerrar={cerrarAsistente}
                />
            )}
        </AsistenteContext.Provider>
    );
}

/**
 * Botón flotante de acceso directo en la esquina inferior derecha:
 * un clic nubla la pantalla, resalta el primer campo/botón y muestra la guía.
 */
function BotonFlotanteAsistente({
    nombrePantalla,
    onIniciar,
}: {
    nombrePantalla: string;
    onIniciar: () => void;
}) {
    return (
        <div
            data-asistente-ui="true"
            className="fixed right-4 bottom-4 z-40 sm:right-6 sm:bottom-6"
        >
            <Button
                type="button"
                size="lg"
                onClick={onIniciar}
                aria-label={`Iniciar guía paso a paso de ${nombrePantalla}`}
                data-asistente="boton-guia-flotante"
                className="h-12 rounded-full px-4 shadow-lg shadow-primary/30 transition-transform hover:scale-[1.03] active:scale-[0.98]"
            >
                <HelpCircle className="size-5" />
                <span className="font-semibold">Guía</span>
            </Button>
        </div>
    );
}

/**
 * Botón en la barra superior para abrir el asistente desde cualquier pantalla.
 */
export function BotonAsistente() {
    const {
        activo,
        modoExplorar,
        hayPasosEnPantalla,
        nombrePantalla,
        iniciarGuiaPantalla,
        iniciarRecorridoCompleto,
        alternarModoExplorar,
        cerrarAsistente,
    } = useAsistente();

    if (activo || modoExplorar) {
        return (
            <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={cerrarAsistente}
                className="gap-1.5 bg-white/15 text-white hover:bg-white/25 hover:text-white"
                data-asistente="boton-asistente"
            >
                <X className="size-4" />
                <span className="hidden sm:inline">Cerrar guía</span>
            </Button>
        );
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    aria-label="Abrir asistente de ayuda"
                    className="gap-1.5 text-white hover:bg-white/10 hover:text-white focus-visible:ring-white"
                    data-asistente="boton-asistente"
                >
                    <HelpCircle className="size-4" />
                    <span className="hidden sm:inline">Asistente</span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-72">
                <DropdownMenuLabel className="flex items-center gap-2">
                    <Compass className="size-4 text-primary" />
                    Asistente tutorial
                </DropdownMenuLabel>
                <DropdownMenuSeparator />

                {hayPasosEnPantalla && (
                    <DropdownMenuItem
                        onSelect={() => iniciarGuiaPantalla()}
                        className="cursor-pointer items-start gap-2.5 py-2.5"
                    >
                        <Play className="mt-0.5 size-4 text-primary" />
                        <div className="flex flex-col">
                            <span className="font-medium">
                                Guiar esta pantalla
                            </span>
                            <span className="text-xs text-muted-foreground">
                                Nubla el fondo y enfoca paso a paso «
                                {nombrePantalla}»
                            </span>
                        </div>
                    </DropdownMenuItem>
                )}

                {hayPasosEnPantalla && (
                    <DropdownMenuItem
                        onSelect={alternarModoExplorar}
                        className="cursor-pointer items-start gap-2.5 py-2.5"
                    >
                        <MousePointerClick className="mt-0.5 size-4 text-primary" />
                        <div className="flex flex-col">
                            <span className="font-medium">
                                Explorar al tocar
                            </span>
                            <span className="text-xs text-muted-foreground">
                                Presiona cualquier botón o campo para ver su
                                guía
                            </span>
                        </div>
                    </DropdownMenuItem>
                )}

                <DropdownMenuItem
                    onSelect={iniciarRecorridoCompleto}
                    className="cursor-pointer items-start gap-2.5 py-2.5"
                >
                    <Route className="mt-0.5 size-4 text-primary" />
                    <div className="flex flex-col">
                        <span className="font-medium">Recorrido completo</span>
                        <span className="text-xs text-muted-foreground">
                            Tutorial guiado por todas las secciones del programa
                        </span>
                    </div>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

/**
 * Mide siempre el elemento vivo en el DOM mediante su selector CSS para evitar
 * referencias desconectadas durante re-renders o StrictMode.
 */
function useRastrearSelector(selector: string | null): Rectangulo | null {
    const [rect, setRect] = useState<Rectangulo | null>(null);

    useEffect(() => {
        if (!selector || typeof document === 'undefined') {
            return;
        }

        let raf = 0;
        let elementoObservado: HTMLElement | null = null;
        const resizeObserver = new ResizeObserver(() => {
            actualizar();
        });

        const actualizar = () => {
            const elemento = buscarElementoVisible(selector);
            if (!elemento) {
                return;
            }

            if (elemento !== elementoObservado) {
                if (elementoObservado) {
                    resizeObserver.unobserve(elementoObservado);
                }
                resizeObserver.observe(elemento);
                elementoObservado = elemento;
            }

            const medido = leerRectangulo(elemento);
            if (medido) {
                setRect((anterior) => {
                    if (
                        anterior &&
                        Math.abs(anterior.top - medido.top) < 0.5 &&
                        Math.abs(anterior.left - medido.left) < 0.5 &&
                        Math.abs(anterior.width - medido.width) < 0.5 &&
                        Math.abs(anterior.height - medido.height) < 0.5
                    ) {
                        return anterior;
                    }
                    return medido;
                });
            }
        };

        actualizar();

        const inicio = performance.now();
        const seguirAnimacion = () => {
            actualizar();
            if (performance.now() - inicio < 600) {
                raf = window.requestAnimationFrame(seguirAnimacion);
            }
        };
        raf = window.requestAnimationFrame(seguirAnimacion);

        window.addEventListener('scroll', actualizar, true);
        window.addEventListener('resize', actualizar);

        return () => {
            window.cancelAnimationFrame(raf);
            resizeObserver.disconnect();
            window.removeEventListener('scroll', actualizar, true);
            window.removeEventListener('resize', actualizar);
        };
    }, [selector]);

    return selector ? rect : null;
}

/**
 * Nubla y oscurece toda la pantalla excepto el área exacta del campo o botón
 * enfocado, que permanece nítido, iluminado e interactivo.
 */
function SombreadoSpotlight({
    rect,
    bloqueado = true,
    etiqueta,
}: {
    rect: Rectangulo;
    bloqueado?: boolean;
    etiqueta?: string;
}) {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const top = Math.max(0, rect.top - PADDING_FOCO);
    const left = Math.max(0, rect.left - PADDING_FOCO);
    const right = Math.min(vw, rect.right + PADDING_FOCO);
    const bottom = Math.min(vh, rect.bottom + PADDING_FOCO);
    const ancho = Math.max(0, right - left);
    const alto = Math.max(0, bottom - top);

    const estiloPanel =
        'fixed bg-slate-950/75 backdrop-blur-[5px] transition-all duration-200 ease-out';

    return (
        <>
            {/* 4 paneles nublados alrededor del recorte para que el campo/botón quede 100% nítido e interactivo */}
            <div
                aria-hidden="true"
                className={`${estiloPanel} top-0 right-0 left-0 ${bloqueado ? 'pointer-events-auto' : 'pointer-events-none'}`}
                style={{ height: top }}
            />
            <div
                aria-hidden="true"
                className={`${estiloPanel} right-0 bottom-0 left-0 ${bloqueado ? 'pointer-events-auto' : 'pointer-events-none'}`}
                style={{ top: bottom }}
            />
            <div
                aria-hidden="true"
                className={`${estiloPanel} left-0 ${bloqueado ? 'pointer-events-auto' : 'pointer-events-none'}`}
                style={{ top, width: left, height: alto }}
            />
            <div
                aria-hidden="true"
                className={`${estiloPanel} right-0 ${bloqueado ? 'pointer-events-auto' : 'pointer-events-none'}`}
                style={{ top, left: right, height: alto }}
            />

            {/* Marco resaltado nítido alrededor de la parte del formulario o botón */}
            <div
                aria-hidden="true"
                className="pointer-events-none fixed rounded-xl border-2 border-primary shadow-[0_0_32px_rgba(13,82,160,0.6)] ring-4 ring-white/85 transition-all duration-200 ease-out dark:ring-primary/50"
                style={{ top, left, width: ancho, height: alto }}
            >
                {etiqueta && (
                    <span
                        className={cn(
                            'absolute left-2 rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap text-primary-foreground shadow-sm',
                            top < 24 ? 'top-2' : '-top-3.5',
                        )}
                    >
                        {etiqueta}
                    </span>
                )}
            </div>
        </>
    );
}

function calcularPosicionTarjeta(
    rect: Rectangulo,
    anchoTarjeta: number,
    altoTarjeta: number,
): { top: number; left: number } {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const separacion = 14;

    const topFoco = Math.max(0, rect.top - PADDING_FOCO);
    const bottomFoco = Math.min(vh, rect.bottom + PADDING_FOCO);
    const leftFoco = Math.max(0, rect.left - PADDING_FOCO);
    const rightFoco = Math.min(vw, rect.right + PADDING_FOCO);

    const centrarHorizontal = () =>
        Math.max(
            MARGEN_PANTALLA,
            Math.min(
                rect.left + rect.width / 2 - anchoTarjeta / 2,
                vw - anchoTarjeta - MARGEN_PANTALLA,
            ),
        );

    const centrarVertical = () =>
        Math.max(
            MARGEN_PANTALLA,
            Math.min(
                rect.top + rect.height / 2 - altoTarjeta / 2,
                vh - altoTarjeta - MARGEN_PANTALLA,
            ),
        );

    // 1. Debajo del elemento
    if (vh - bottomFoco >= altoTarjeta + separacion + MARGEN_PANTALLA) {
        return {
            top: bottomFoco + separacion,
            left: centrarHorizontal(),
        };
    }

    // 2. Arriba del elemento
    if (topFoco >= altoTarjeta + separacion + MARGEN_PANTALLA) {
        return {
            top: topFoco - altoTarjeta - separacion,
            left: centrarHorizontal(),
        };
    }

    // 3. A la derecha
    if (vw - rightFoco >= anchoTarjeta + separacion + MARGEN_PANTALLA) {
        return {
            top: centrarVertical(),
            left: rightFoco + separacion,
        };
    }

    // 4. A la izquierda
    if (leftFoco >= anchoTarjeta + separacion + MARGEN_PANTALLA) {
        return {
            top: centrarVertical(),
            left: leftFoco - anchoTarjeta - separacion,
        };
    }

    // 5. Respaldo para tarjetas altas o pantallas pequeñas
    return {
        top: Math.max(MARGEN_PANTALLA, vh - altoTarjeta - MARGEN_PANTALLA),
        left: Math.max(MARGEN_PANTALLA, (vw - anchoTarjeta) / 2),
    };
}

function OverlayPasoAPaso({
    paso,
    indice,
    total,
    nombrePantalla,
    siguienteParada,
    onAnterior,
    onSiguiente,
    onCerrar,
}: {
    paso: PasoGuia;
    indice: number;
    total: number;
    nombrePantalla: string;
    siguienteParada: ParadaRecorrido | null;
    onAnterior: () => void;
    onSiguiente: () => void;
    onCerrar: () => void;
}) {
    const tarjetaRef = useRef<HTMLDivElement>(null);
    const [tamanoTarjeta, setTamanoTarjeta] = useState({
        width: 352,
        height: 250,
    });

    // Desplazar al elemento vivo y aplicar foco real en el campo o botón
    useEffect(() => {
        const elemento = buscarElementoVisible(paso.selector);
        if (!elemento) {
            return;
        }

        const altoElemento = elemento.getBoundingClientRect().height;
        const bloque: ScrollLogicalPosition =
            altoElemento > window.innerHeight * 0.6 ? 'start' : 'center';

        elemento.scrollIntoView({
            behavior: 'smooth',
            block: bloque,
            inline: 'nearest',
        });

        const timer = window.setTimeout(() => {
            enfocarPasoPorSelector(paso);
        }, 160);

        return () => window.clearTimeout(timer);
    }, [paso]);

    const rect = useRastrearSelector(paso.selector);

    useLayoutEffect(() => {
        if (!tarjetaRef.current) {
            return;
        }
        const { width, height } = tarjetaRef.current.getBoundingClientRect();
        if (width > 0 && height > 0) {
            setTamanoTarjeta({ width, height });
        }
    }, [paso.id, indice]);

    if (typeof document === 'undefined' || !rect) {
        return null;
    }

    const posTarjeta = calcularPosicionTarjeta(
        rect,
        tamanoTarjeta.width,
        tamanoTarjeta.height,
    );
    const esUltimoPaso = indice + 1 >= total;
    const porcentaje = Math.round(((indice + 1) / total) * 100);
    const esCampoInteractivo = paso.tipo === 'Campo' && paso.enfocar !== false;

    return createPortal(
        <div
            data-asistente-ui="true"
            className="pointer-events-none fixed inset-0 z-[70]"
        >
            <SombreadoSpotlight
                rect={rect}
                etiqueta={`Paso ${indice + 1} de ${total}`}
            />

            {/* Nota flotante del tutorial */}
            <div
                ref={tarjetaRef}
                role="dialog"
                aria-label={`Asistente: ${paso.titulo}`}
                className="pointer-events-auto fixed z-[75] flex w-[min(22rem,calc(100vw-1.5rem))] flex-col gap-3 rounded-xl border-2 border-primary/35 bg-popover p-4 text-popover-foreground shadow-2xl transition-[top,left] duration-200 ease-out"
                style={{ top: posTarjeta.top, left: posTarjeta.left }}
            >
                <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                        <Badge className="text-[11px]">
                            {paso.tipo ?? 'Elemento'}
                        </Badge>
                        <span className="text-xs font-medium text-muted-foreground">
                            {nombrePantalla} · {indice + 1} de {total}
                        </span>
                    </div>
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={onCerrar}
                        aria-label="Cerrar asistente"
                        className="-mt-1 -mr-1 size-7"
                    >
                        <X className="size-4" />
                    </Button>
                </div>

                <div className="space-y-1.5">
                    <h2 className="text-sm leading-snug font-semibold">
                        {paso.titulo}
                    </h2>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                        {paso.descripcion}
                    </p>
                </div>

                {paso.consejo && (
                    <div className="flex items-start gap-2 rounded-lg bg-primary/10 px-2.5 py-2 text-xs text-foreground">
                        <Lightbulb className="mt-0.5 size-3.5 shrink-0 text-primary" />
                        <span className="leading-snug">{paso.consejo}</span>
                    </div>
                )}

                {esCampoInteractivo && !esUltimoPaso && (
                    <p className="text-[11px] text-muted-foreground">
                        Puedes escribir aquí y presionar{' '}
                        <kbd className="rounded border bg-muted px-1 py-0.5 font-sans text-[10px] font-medium">
                            Enter
                        </kbd>{' '}
                        para avanzar al siguiente campo.
                    </p>
                )}

                <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                    <div
                        className="h-full rounded-full bg-primary transition-all duration-200"
                        style={{ width: `${porcentaje}%` }}
                    />
                </div>

                <div className="flex items-center justify-between gap-2 pt-0.5">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={indice === 0}
                        onClick={onAnterior}
                    >
                        <ArrowLeft className="size-3.5" />
                        Anterior
                    </Button>

                    <div className="flex items-center gap-1.5">
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={onCerrar}
                            className="px-2 text-xs text-muted-foreground"
                        >
                            Saltar
                        </Button>
                        <Button type="button" size="sm" onClick={onSiguiente}>
                            {!esUltimoPaso ? (
                                <>
                                    Siguiente
                                    <ArrowRight className="size-3.5" />
                                </>
                            ) : siguienteParada ? (
                                <>
                                    Ir a {siguienteParada.titulo}
                                    <ArrowRight className="size-3.5" />
                                </>
                            ) : (
                                <>
                                    Finalizar
                                    <CheckCircle2 className="size-3.5" />
                                </>
                            )}
                        </Button>
                    </div>
                </div>
            </div>
        </div>,
        document.body,
    );
}

function OverlayExplorar({
    pasos,
    pasoSeleccionado,
    onSeleccionar,
    onPasarAGuia,
    onCerrar,
}: {
    pasos: PasoGuia[];
    pasoSeleccionado: PasoGuia | null;
    onSeleccionar: (paso: PasoGuia | null) => void;
    onPasarAGuia: (desdePasoId?: string) => void;
    onCerrar: () => void;
}) {
    const [pasoHover, setPasoHover] = useState<PasoGuia | null>(null);
    const tarjetaRef = useRef<HTMLDivElement>(null);
    const [tamanoTarjeta, setTamanoTarjeta] = useState({
        width: 352,
        height: 220,
    });

    const buscarPasoDeNodo = useCallback(
        (nodo: EventTarget | null): PasoGuia | null => {
            if (!(nodo instanceof Element)) {
                return null;
            }
            if (nodo.closest('[data-asistente-ui="true"]')) {
                return null;
            }

            const coincidencias: PasoGuia[] = [];
            for (const paso of pasos) {
                const elemento = buscarElementoVisible(paso.selector);
                if (
                    elemento &&
                    (elemento === nodo ||
                        elemento.contains(nodo) ||
                        nodo.closest(paso.selector) === elemento)
                ) {
                    coincidencias.push(paso);
                }
            }

            return coincidencias[coincidencias.length - 1] ?? null;
        },
        [pasos],
    );

    useEffect(() => {
        const alMover = (evento: PointerEvent) => {
            const encontrado = buscarPasoDeNodo(evento.target);
            setPasoHover(encontrado);
        };

        const alHacerClic = (evento: MouseEvent) => {
            const objetivo = evento.target;
            if (
                objetivo instanceof Element &&
                objetivo.closest('[data-asistente-ui="true"]')
            ) {
                return;
            }

            const encontrado = buscarPasoDeNodo(objetivo);
            if (!encontrado) {
                return;
            }

            evento.preventDefault();
            evento.stopPropagation();
            enfocarPasoPorSelector(encontrado);
            onSeleccionar(encontrado);
        };

        document.addEventListener('pointermove', alMover, true);
        document.addEventListener('click', alHacerClic, true);

        return () => {
            document.removeEventListener('pointermove', alMover, true);
            document.removeEventListener('click', alHacerClic, true);
        };
    }, [buscarPasoDeNodo, onSeleccionar]);

    const rectHover = useRastrearSelector(pasoHover?.selector ?? null);
    const rectSeleccionado = useRastrearSelector(
        pasoSeleccionado?.selector ?? null,
    );

    useLayoutEffect(() => {
        if (!tarjetaRef.current) {
            return;
        }
        const { width, height } = tarjetaRef.current.getBoundingClientRect();
        if (width > 0 && height > 0) {
            setTamanoTarjeta({ width, height });
        }
    }, [pasoSeleccionado?.id]);

    if (typeof document === 'undefined') {
        return null;
    }

    const posTarjeta = rectSeleccionado
        ? calcularPosicionTarjeta(
              rectSeleccionado,
              tamanoTarjeta.width,
              tamanoTarjeta.height,
          )
        : null;

    return createPortal(
        <div
            data-asistente-ui="true"
            className="pointer-events-none fixed inset-0 z-[70]"
        >
            {/* Si hay un elemento seleccionado, nubla el resto para enfocarse solo en él */}
            {rectSeleccionado && (
                <SombreadoSpotlight
                    rect={rectSeleccionado}
                    bloqueado={false}
                    etiqueta={pasoSeleccionado?.tipo ?? 'Elemento'}
                />
            )}

            {/* Resaltado al pasar el cursor sobre cualquier campo o botón con guía */}
            {rectHover && pasoHover?.id !== pasoSeleccionado?.id && (
                <div
                    aria-hidden="true"
                    className="pointer-events-none fixed rounded-xl border-2 border-dashed border-primary bg-primary/10 transition-all duration-75"
                    style={{
                        top: Math.max(0, rectHover.top - 4),
                        left: Math.max(0, rectHover.left - 4),
                        width: rectHover.width + 8,
                        height: rectHover.height + 8,
                    }}
                />
            )}

            {/* Tarjeta explicativa del elemento presionado */}
            {pasoSeleccionado && posTarjeta && (
                <div
                    ref={tarjetaRef}
                    role="dialog"
                    aria-label={`Ayuda: ${pasoSeleccionado.titulo}`}
                    className="pointer-events-auto fixed z-[75] flex w-[min(22rem,calc(100vw-1.5rem))] flex-col gap-3 rounded-xl border bg-popover p-4 text-popover-foreground shadow-2xl"
                    style={{ top: posTarjeta.top, left: posTarjeta.left }}
                >
                    <div className="flex items-start justify-between gap-2">
                        <Badge className="text-[11px]">
                            {pasoSeleccionado.tipo ?? 'Elemento'}
                        </Badge>
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => onSeleccionar(null)}
                            aria-label="Ocultar explicación"
                            className="-mt-1 -mr-1 size-7"
                        >
                            <X className="size-4" />
                        </Button>
                    </div>

                    <div className="space-y-1.5">
                        <h2 className="text-sm leading-snug font-semibold">
                            {pasoSeleccionado.titulo}
                        </h2>
                        <p className="text-xs leading-relaxed text-muted-foreground">
                            {pasoSeleccionado.descripcion}
                        </p>
                    </div>

                    {pasoSeleccionado.consejo && (
                        <div className="flex items-start gap-2 rounded-lg bg-primary/10 px-2.5 py-2 text-xs text-foreground">
                            <Lightbulb className="mt-0.5 size-3.5 shrink-0 text-primary" />
                            <span className="leading-snug">
                                {pasoSeleccionado.consejo}
                            </span>
                        </div>
                    )}

                    <div className="flex items-center justify-end gap-2">
                        <Button
                            type="button"
                            size="sm"
                            onClick={() => onPasarAGuia(pasoSeleccionado.id)}
                        >
                            <Play className="size-3.5" />
                            Continuar paso a paso
                        </Button>
                    </div>
                </div>
            )}

            {/* Barra inferior del modo exploración */}
            <div className="pointer-events-auto fixed inset-x-0 bottom-3 z-[74] flex justify-center px-3">
                <div className="flex flex-wrap items-center justify-center gap-2 rounded-full border bg-popover/95 px-4 py-2 text-xs shadow-lg backdrop-blur">
                    <span className="flex items-center gap-1.5 font-medium">
                        <MousePointerClick className="size-4 text-primary" />
                        Toca cualquier campo o botón para verlo claro y ver qué
                        hace
                    </span>
                    <div className="flex items-center gap-1.5">
                        <Button
                            type="button"
                            size="sm"
                            variant="secondary"
                            onClick={() => onPasarAGuia(pasoSeleccionado?.id)}
                            className="h-7 rounded-full px-3 text-xs"
                        >
                            Paso a paso
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={onCerrar}
                            className="h-7 rounded-full px-2.5 text-xs"
                        >
                            Salir
                        </Button>
                    </div>
                </div>
            </div>
        </div>,
        document.body,
    );
}
