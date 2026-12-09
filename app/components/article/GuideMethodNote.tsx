import Link from "next/link";
import { getGuideBySlug } from "@/lib/guides";

export default function GuideMethodNote({ method, related = [] }: { method: string; related?: readonly string[] }) {
    const links = related.map(getGuideBySlug).filter(g => g?.published);
    return <aside className="mx-auto max-w-4xl px-6 pb-8" aria-label="Method and next steps">
        <div className="rounded-xl border border-[var(--border)] bg-white p-5 text-sm leading-6">
            <p className="font-semibold">How this tool works</p>
            <p className="mt-2 text-[var(--muted)]">{method}</p>
            <p className="mt-3"><Link className="font-semibold text-[var(--accent)] underline" href="/about#methodology">Research and testing methodology</Link></p>
            {links.length ? <><p className="mt-4 font-semibold">Useful next steps</p><ul className="mt-2 space-y-2">{links.map(g => g ? <li key={g.slug}><Link href={g.href} className="font-semibold text-[var(--accent)] underline underline-offset-2 [overflow-wrap:anywhere]">{g.title}</Link></li> : null)}</ul></> : null}
        </div>
    </aside>;
}
