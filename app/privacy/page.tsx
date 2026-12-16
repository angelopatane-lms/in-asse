import type { Metadata } from "next";
import { Logo } from "@/components/Logo";
import { PRIVACY_SEZIONI, PRIVACY_TITOLO, PRIVACY_VERSIONE } from "@/lib/privacy";

export const metadata: Metadata = { title: "Informativa privacy – LMS Founding Partner" };

export default function Privacy() {
  return (
    <main className="min-h-screen">
      <header className="sfondo-lms text-white">
        <div className="mx-auto max-w-3xl px-5 py-10 text-center">
          <Logo />
          <h1 className="mt-8 font-serif text-3xl font-semibold leading-tight sm:text-4xl">{PRIVACY_TITOLO}</h1>
          <p className="mt-3 text-sm text-white/70">Resa ai sensi dell&apos;art. 13 del Regolamento (UE) 2016/679 · {PRIVACY_VERSIONE}</p>
        </div>
      </header>
      <article className="mx-auto max-w-3xl space-y-8 px-5 py-10 text-[16px] leading-relaxed">
        {PRIVACY_SEZIONI.map((s) => (
          <section key={s.titolo}>
            <h2 className="mb-3 font-serif text-2xl font-semibold text-nero">{s.titolo}</h2>
            <div className="space-y-3">
              {s.paragrafi.map((p, i) => <p key={i}>{p}</p>)}
              {s.elenco && (
                <ul className="list-disc space-y-2 pl-5">
                  {s.elenco.map((p, i) => <li key={i}>{p}</li>)}
                </ul>
              )}
              {s.dopo?.map((p, i) => <p key={`d${i}`}>{p}</p>)}
            </div>
          </section>
        ))}
        <p className="border-t border-linea pt-6 text-sm text-grigio">
          Leone Master School S.r.l. — Via Ostiense 131, 00154 Roma (RM) — P.IVA 17680571001 — info@leonemasterschool.it
        </p>
      </article>
    </main>
  );
}
