"use client";

import { useEffect, useRef, useState } from "react";
import { FormCandidatura } from "@/components/FormCandidatura";
import type { Domanda } from "@/lib/testi";

// PRIMA L'EMAIL, POI IL MODULO.
// Chi arriva vede solo una casella: inserisce l'email e, se risulta iscritto,
// gli si apre il modulo con l'email già compilata. Chi non è iscritto lo scopre
// subito, senza vedere sedici domande che non potrà inviare.
// Il controllo vero resta sul server all'invio: questo è solo l'ingresso.

const MESSAGGIO_NON_ISCRITTO =
  "Questa email non risulta tra gli iscritti ai programmi Leone Master School. Usa l'email con cui ti sei iscritto al tuo programma oppure contatta il tuo consulente.";

type Stato = "inizio" | "controllo" | "non_idoneo" | "aperto";

interface Props {
  sezioni: { titolo: string; domande: Domanda[] }[];
  dichiarazioni: { campo: string; testo: string }[];
  privacyUrl: string;
  prova: boolean;
}

export function IngressoCandidatura(props: Props) {
  const [email, setEmail] = useState("");
  const [stato, setStato] = useState<Stato>("inizio");
  const [errore, setErrore] = useState("");
  const [verificata, setVerificata] = useState<string | undefined>(undefined);
  const modulo = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (stato === "aperto") modulo.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [stato]);

  const verifica = async (e: React.FormEvent) => {
    e.preventDefault();
    const pulita = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(pulita)) {
      setErrore("Inserisci un indirizzo email valido.");
      return;
    }
    setErrore("");
    setStato("controllo");
    let esito = "non_disponibile";
    try {
      const r = await fetch("/api/idoneita", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: pulita }),
      });
      esito = ((await r.json()) as { stato?: string }).stato ?? "non_disponibile";
    } catch {
      /* servizio non raggiungibile: si lascia proseguire, all'invio si ricontrolla */
    }
    if (esito === "non_idoneo") {
      setStato("non_idoneo");
      return;
    }
    // idoneo, oppure verifica momentaneamente muta: un corsista in regola non va fermato per un guasto nostro
    setVerificata(esito === "idoneo" ? pulita : undefined);
    setStato("aperto");
  };

  if (stato === "aperto") {
    return (
      <div ref={modulo} className="scroll-mt-6">
        <div className="mt-12 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-oro/50 bg-oro-chiaro px-4 py-3 text-sm text-oro-scuro">
          <span>
            {verificata ? <>Email verificata: <strong>{verificata}</strong>. Puoi compilare la tua manifestazione di interesse.</> : "Compila la tua manifestazione di interesse."}
          </span>
          <button type="button" className="underline" onClick={() => { setStato("inizio"); setVerificata(undefined); }}>
            Cambia email
          </button>
        </div>
        <FormCandidatura {...props} emailIniziale={verificata ?? email.trim()} emailVerificata={!!verificata} />
      </div>
    );
  }

  return (
    <form onSubmit={verifica} className="mt-12 rounded-2xl border border-oro/50 bg-white p-6 text-center shadow-sm sm:p-8" noValidate>
      <h2 className="font-serif text-2xl font-semibold">Sei un corsista Unlimited?</h2>
      <p className="mx-auto mt-2 max-w-md text-[15px] leading-relaxed text-grigio">
        Inserisci qui la tua email per fare la tua manifestazione di interesse. Usa l&apos;email con cui sei iscritto al tuo programma Leone Master School.
      </p>
      <div className="mx-auto mt-6 flex max-w-md flex-col gap-3 sm:flex-row">
        <label htmlFor="email_ingresso" className="sr-only">La tua email</label>
        <input
          id="email_ingresso"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="La tua email"
          className="campo flex-1"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (stato === "non_idoneo") setStato("inizio");
            setErrore("");
          }}
          aria-invalid={errore || stato === "non_idoneo" ? true : undefined}
        />
        <button className="btn-oro whitespace-nowrap disabled:opacity-50" disabled={stato === "controllo"}>
          {stato === "controllo" ? "Verifica in corso…" : "Verifica e continua"}
        </button>
      </div>
      {errore && <p className="mt-3 text-sm text-red-700">{errore}</p>}
      {stato === "non_idoneo" && (
        <div className="mx-auto mt-4 max-w-md text-sm">
          <p className="rounded-lg bg-red-50 p-3 text-red-800">{MESSAGGIO_NON_ISCRITTO}</p>
          {props.prova && (
            <button type="button" className="mt-3 text-grigio underline" onClick={() => { setVerificata(undefined); setStato("aperto"); }}>
              Apri comunque il modulo (solo prova, sei collegato)
            </button>
          )}
        </div>
      )}
    </form>
  );
}
