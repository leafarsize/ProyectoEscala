import { Head, Link } from '@inertiajs/react';
import { ChevronRight, Compass, Play, Route, X } from 'lucide-react';
import { useState } from 'react';
import { useAsistente } from '@/components/asistente-guia';
import { Seccion } from '@/components/seccion';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useMenuPrincipal } from '@/hooks/use-menu-principal';
import { toUrl } from '@/lib/utils';
import { dashboard } from '@/routes';

const CLAVE_BIENVENIDA_OCULTA = 'escala:asistente:bienvenida_oculta';

function slugServicio(titulo: string): string {
    return `servicio-${titulo
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')}`;
}

export default function Dashboard() {
    const { iniciarGuiaPantalla, iniciarRecorridoCompleto } = useAsistente();
    const [bienvenidaOculta, setBienvenidaOculta] = useState(() => {
        if (typeof window === 'undefined') {
            return false;
        }
        return window.localStorage.getItem(CLAVE_BIENVENIDA_OCULTA) === '1';
    });

    const ocultarBienvenida = () => {
        setBienvenidaOculta(true);
        if (typeof window !== 'undefined') {
            window.localStorage.setItem(CLAVE_BIENVENIDA_OCULTA, '1');
        }
    };

    // Los mosaicos son el mismo menú del rol, sin el propio Dashboard
    const servicios = useMenuPrincipal().filter(
        (item) => toUrl(item.href) !== toUrl(dashboard()),
    );

    return (
        <>
            <Head title="Inicio" />
            <div className="flex flex-col gap-8 p-5 md:p-10">
                <h1 className="text-center text-2xl font-bold tracking-tight text-primary uppercase">
                    Bienvenido(a)
                </h1>

                {!bienvenidaOculta && (
                    <Card className="border-primary/25 bg-primary/[0.04]">
                        <CardContent className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
                            <div className="flex items-start gap-3">
                                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                    <Compass className="size-5" />
                                </span>
                                <div className="space-y-1">
                                    <p className="text-sm font-semibold">
                                        ¿Necesitas ayuda para usar el programa?
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        El asistente enfoca cada campo y botón
                                        paso a paso para explicarte cómo
                                        funciona cada sección.
                                    </p>
                                </div>
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                                <Button
                                    type="button"
                                    size="sm"
                                    onClick={iniciarRecorridoCompleto}
                                >
                                    <Route className="size-4" />
                                    Recorrido completo
                                </Button>
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    onClick={() => iniciarGuiaPantalla()}
                                >
                                    <Play className="size-4" />
                                    Guiar esta pantalla
                                </Button>
                                <Button
                                    type="button"
                                    size="icon"
                                    variant="ghost"
                                    onClick={ocultarBienvenida}
                                    aria-label="Ocultar aviso de tutorial"
                                    title="Ocultar"
                                >
                                    <X className="size-4" />
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                )}

                <Seccion titulo="Servicios">
                    <ul
                        data-asistente="dashboard-servicios"
                        className="grid gap-3 pt-2 sm:grid-cols-2"
                    >
                        {servicios.map((item) => (
                            <li key={item.title}>
                                <Link
                                    href={item.href}
                                    data-asistente={slugServicio(item.title)}
                                    className="group flex items-center gap-4 rounded-lg border bg-card px-4 py-3.5 transition-colors hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
                                >
                                    {item.icon && (
                                        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                            <item.icon className="size-5" />
                                        </span>
                                    )}
                                    <span className="flex-1 text-sm font-semibold text-slate-700 dark:text-slate-200">
                                        {item.title}
                                    </span>
                                    <ChevronRight className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                                </Link>
                            </li>
                        ))}
                    </ul>
                </Seccion>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Inicio',
            href: dashboard(),
        },
    ],
};
