import { Logo } from "@/components/Logo";
import { IngressoCandidatura } from "@/components/IngressoCandidatura";
import { utenteCorrente } from "@/lib/auth";
import { CHIUSURA, FIRMA, INTRODUZIONE, SCADENZA_TESTO, SEZIONI, DICHIARAZIONI } from "@/lib/testi";
import { statoModulo } from "./azioni-candidatura";

export const dynamic = "force-dynamic";

export default async function Pagina() {
  const stato = await statoModulo();
  const utente = await utenteCorrente();
  const anteprima = !stato.aperto;

  return (
    <main className="min-h-screen">
      <header className="sfondo-lms text-white">
        <div className="mx-auto max-w-2xl px-5 pb-12 pt-10 text-center">
          <Logo />
          <div className="mx-auto my-8 h-px w-16 bg-oro" />
          <h1 className="font-serif text-4xl font-semibold leading-tight sm:text-5xl">
            LMS <span className="text-oro">Founding Partner</span>
          </h1>
          <p className="mt-3 text-sm uppercase tracking-[0.3em] text-white/70">Manifestazione di interesse</p>
          <p className="mt-6 inline-block rounded-full border border-oro/50 px-4 py-1.5 text-sm text-oro">
            Candidature entro il {SCADENZA_TESTO}
          </p>
        </div>
      </header>

      {anteprima && (
        <div className="bg-oro-chiaro px-5 py-3 text-center text-sm text-oro-scuro">
          {stato.scaduto
            ? "Il termine per le candidature è scaduto."
            : utente
              ? "Anteprima: le candidature non sono ancora aperte. Un invio da qui viene salvato come PROVA."
              : "Le candidature non sono ancora aperte."}
        </div>
      )}

      <section className="mx-auto max-w-2xl px-5 py-10">
        <div className="space-y-4 text-[17px] leading-relaxed text-carbone">
          {INTRODUZIONE.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>

        {(!anteprima || utente) && (
          <IngressoCandidatura sezioni={SEZIONI} dichiarazioni={DICHIARAZIONI} privacyUrl={stato.privacy} prova={anteprima} />
        )}

        <footer className="mt-16 border-t border-linea pt-10 text-center">
          <p className="font-serif text-2xl font-semibold leading-snug">{CHIUSURA}</p>
          <p className="mt-4 font-serif text-xl italic text-oro-scuro">{FIRMA}</p>
        </footer>
      </section>
    </main>
  );
}
