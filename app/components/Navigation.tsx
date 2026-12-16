"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { languageDestination, localeForPath } from "@/lib/locales";

import LogoMark from "./LogoMark";

export default function Navigation() {
    const pathname = usePathname();
    const spanish = localeForPath(pathname) === "es";
    const language = languageDestination(pathname);

    return (
        <nav lang={spanish ? "es" : "en"} aria-label={spanish ? "Navegación principal" : "Main navigation"} className="sticky top-0 z-50 border-b border-[var(--border)] bg-[var(--background)]/95 backdrop-blur">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3 sm:flex-nowrap sm:px-6 sm:py-5">
                <Link
                    href={spanish ? "/es" : "/"} prefetch={false}
                    className="flex min-w-0 items-center gap-3 text-[var(--foreground)] transition-colors hover:text-[var(--accent)]"
                >
                    <LogoMark />
                    <span className="truncate text-lg font-semibold tracking-tight sm:text-xl">
                        Northward Meridian
                    </span>
                </Link>

                <div className="flex w-full flex-wrap items-center gap-x-4 gap-y-2 text-sm font-medium sm:ml-auto sm:w-auto sm:shrink-0 sm:gap-5 sm:pl-3">
                    <Link
                        href={spanish ? "/es/guias" : "/guides"} prefetch={false}
                        className="text-[var(--muted)] transition-colors hover:text-[var(--accent)]"
                    >
                        {spanish ? "Guías" : "Guides"}
                    </Link>

                    <Link href={spanish ? "/es/herramientas" : "/tools"} prefetch={false} className="text-[var(--muted)] transition-colors hover:text-[var(--accent)]">
                        {spanish ? "Herramientas" : "Tools"}
                    </Link>

                    <Link
                        href={spanish ? "/es/acerca-de" : "/about"} prefetch={false}
                        className="text-[var(--muted)] transition-colors hover:text-[var(--accent)]"
                    >
                        {spanish ? "Acerca de" : "About"}
                    </Link>
                    <Link href={language.href} prefetch={false} lang={language.lang} hrefLang={language.lang} data-nm-language-switch className="text-[var(--muted)] transition-colors hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-[var(--accent)]">
                        {language.label}
                    </Link>
                </div>
            </div>
        </nav>
    );
}
