import Link from "next/link";
import type { GuideLocale } from "./GuideLocale";

type ArticleHeroProps = {
    locale?: GuideLocale;
    category: string;
    title: string;
    description: string;
    updated: string;
    readingTime: string;
};

export default function ArticleHero({
    locale = "en",
    category,
    title,
    description,
    updated,
    readingTime,
}: ArticleHeroProps) {
    return (
        <section className="mx-auto max-w-4xl px-6 pb-16 pt-20">
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-[var(--accent)]">
                {category}
            </p>

            <h1 className="mt-6 text-4xl font-bold tracking-tight [overflow-wrap:anywhere] sm:text-5xl md:text-6xl">
                {title}
            </h1>

            <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-[var(--muted)]">
                <span>
                    {locale === "es" ? "Actualizado" : "Updated"} {updated}
                </span>
                <span aria-hidden="true">•</span>
                <span>
                    {readingTime} {locale === "es" ? " de lectura" : "read"}
                </span>
            </div>

            <p className="mt-3 text-sm text-[var(--muted)]">
                {locale === "es" ? "Publicado por " : "Published by "}Northward Meridian
                <span aria-hidden="true"> · </span>
                <Link href={locale === "es" ? "/es/acerca-de#founder" : "/about#founder"} className="underline underline-offset-2">{locale === "es" ? "Fundador" : "Founder"}</Link>
                <span aria-hidden="true"> · </span>
                <Link href={locale === "es" ? "/es/acerca-de#methodology" : "/about#methodology"} className="underline underline-offset-2">{locale === "es" ? "Metodología" : "Methodology"}</Link>
            </p>

            <p className="mt-8 max-w-3xl text-xl leading-9 text-[var(--muted)]">
                {description}
            </p>
        </section>
    );
}
