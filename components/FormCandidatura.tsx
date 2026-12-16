"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { inviaCandidatura, type EsitoInvio } from "@/app/azioni-candidatura";
import type { Domanda } from "@/lib/testi";

// L'esito della verifica dell'email, mentre si compila.
// "non_disponibile" NON blocca: se il servizio tace, un avviso sbagliato su una
// persona in regola farebbe più danno del silenzio, e all'invio si ricontrolla.
type StatoEmail = "ignoto" | "controllo" | "idoneo" | "non_idoneo" | "non_disponibile";

const MESSAGGIO_NON_ISCRITTO =
  "Questa email non risulta tra gli iscritti ai programmi Leone Master School. Usa l'email con cui ti sei iscritto al tuo programma oppure contatta il tuo consulente.";

interface Props {
  sezioni: { titolo: string; domande: Domanda[] }[];
  dichiarazioni: { campo: string; testo: string }[];
  privacyUrl: string;
  prova: boolean;
  /** Email già inserita nell'ingresso: precompila il campo. */
  emailIniziale?: string;
  /** true se l'ingresso l'ha già verificata come idonea: non si ricontrolla finché non cambia. */
  emailVerificata?: boolean;
}

export function FormCandidatura({ sezioni, dichiarazioni, privacyUrl, prova, emailIniziale, emailVerificata }: Props) {
  const [esito, azione, inAttesa] = useActionState<EsitoInvio, FormData>(inviaCandidatura, {});
  const err = esito.errori ?? {};
  const val = esito.valori ?? {};
  const [statoEmail, setStatoEmail] = useState<StatoEmail>(emailVerificata ? "idoneo" : "ignoto");
  // Le candidature di PROVA degli utenti collegati sono esentate anche sul server.
  const bloccato = statoEmail === "non_idoneo" && !prova;

  return (
    <form action={azione} className="mt-12 space-y-12" noValidate>
      <input type="text" name="sito_web" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <p className="text-sm text-grigio">Tutte le domande sono obbligatorie.</p>

      {sezioni.map((s) => (
        <fieldset key={s.titolo} className="space-y-7">
          <legend className="mb-6 w-full border-b border-oro/40 pb-3 font-serif text-2xl font-semibold">{s.titolo}</legend>
          {s.domande.map((d) => (
            <div key={d.campo}>
              <label htmlFor={d.campo} className="mb-2 block font-medium">
                <span className="mr-1 text-oro-scuro">{d.numero}.</span> {d.testo}
              </label>
              {d.aiuto && <p className="-mt-1 mb-2 text-sm text-grigio">{d.aiuto}</p>}
              {d.tipo === "email" ? (
                <CampoEmail
                  d={d}
                  valore={val[d.campo] ?? emailIniziale}
                  verificata={emailVerificata ? emailIniziale : undefined}
                  errore={err[d.campo]}
                  stato={statoEmail}
                  setStato={setStatoEmail}
                />
              ) : (
                <Campo d={d} valore={val[d.campo]} errore={err[d.campo]} />
              )}
              {err[d.campo] && <p className="mt-1.5 text-sm text-red-700">{err[d.campo]}</p>}
            </div>
          ))}
        </fieldset>
      ))}

      <fieldset className="space-y-4">
        <legend className="mb-6 w-full border-b border-oro/40 pb-3 font-serif text-2xl font-semibold">Sezione 4 – Dichiarazioni finali</legend>
        {dichiarazioni.map((d) => (
          <label key={d.campo} className="flex cursor-pointer gap-3 rounded-xl border border-linea bg-white p-4 has-[:checked]:border-nero">
            <input type="checkbox" name={d.campo} defaultChecked={val[d.campo] === "on"} className="mt-1 size-5 shrink-0 accent-[#132e55]" required />
            <span className="text-[15px] leading-relaxed">
              {d.testo}
              {d.campo === "dich_privacy" && privacyUrl && (
                <>
                  {" "}
                  <a href={privacyUrl} target="_blank" rel="noopener noreferrer" className="font-medium text-oro-scuro underline">
                    Leggi l&apos;informativa
                  </a>
                </>
              )}
              {err[d.campo] && <span className="mt-1 block text-sm text-red-700">{err[d.campo]}</span>}
            </span>
          </label>
        ))}
        {!privacyUrl && (
          <p className="text-sm text-red-700">Link all&apos;informativa privacy non ancora impostato (Impostazioni).</p>
        )}
      </fieldset>

      {esito.messaggio && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{esito.messaggio}</p>}

      <div className="text-center">
        {bloccato && (
          <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-800">
            Non puoi inviare la candidatura: {MESSAGGIO_NON_ISCRITTO}
          </p>
        )}
        <button
          type="submit"
          className="btn-oro w-full disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
          disabled={inAttesa || bloccato}
        >
          {inAttesa ? "Invio in corso…" : prova ? "INVIA CANDIDATURA DI PROVA" : "INVIA LA CANDIDATURA"}
        </button>
      </div>
    </form>
  );
}

function Campo({ d, valore, errore }: { d: Domanda; valore?: string; errore?: string }) {
  const comuni = { id: d.campo, name: d.campo, defaultValue: valore, "aria-invalid": errore ? true : undefined, required: true };
  if (d.tipo === "aperta") return <textarea {...comuni} rows={4} className="campo" />;
  if (d.tipo === "scelta")
    return (
      <div className="space-y-2" role="radiogroup">
        {d.opzioni!.map((o) => (
          <label key={o} className="flex cursor-pointer items-center gap-3 rounded-xl border border-linea bg-white px-4 py-3 has-[:checked]:border-nero has-[:checked]:bg-oro-chiaro">
            <input type="radio" name={d.campo} value={o} defaultChecked={valore === o} className="size-5 accent-[#132e55]" required />
            <span>{o}</span>
          </label>
        ))}
      </div>
    );
  if (d.tipo === "citta") return <CampoCitta {...comuni} />;
  return (
    <input
      {...comuni}
      className="campo"
      type={d.tipo === "email" ? "email" : d.tipo === "telefono" ? "tel" : "text"}
      autoComplete={d.tipo === "email" ? "email" : d.tipo === "telefono" ? "tel" : d.campo === "nome" ? "name" : "off"}
      inputMode={d.tipo === "email" ? "email" : d.tipo === "telefono" ? "tel" : undefined}
    />
  );
}

function CampoCitta(props: { id: string; name: string; defaultValue?: string; required: boolean; "aria-invalid"?: boolean }) {
  const [testo, setTesto] = useState(props.defaultValue ?? "");
  const [proposte, setProposte] = useState<{ nome: string; sigla: string; regione: string }[]>([]);
  const [aperto, setAperto] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (timer.current) clearTimeout(timer.current);
    if (testo.trim().length < 2) return;
    timer.current = setTimeout(async () => {
      const r = await fetch(`/api/comuni?q=${encodeURIComponent(testo)}`);
      if (r.ok) setProposte(await r.json());
    }, 180);
  }, [testo]);

  const visibili = aperto && testo.trim().length >= 2 ? proposte.filter((p) => p.nome.toLowerCase() !== testo.trim().toLowerCase()) : [];

  return (
    <div className="relative">
      <input
        {...props}
        value={testo}
        onChange={(e) => {
          setTesto(e.target.value);
          setAperto(true);
        }}
        onBlur={() => setTimeout(() => setAperto(false), 150)}
        className="campo"
        autoComplete="off"
        placeholder="Scrivi il nome del comune"
      />
      {visibili.length > 0 && (
        <ul className="absolute z-10 mt-1 w-full overflow-hidden rounded-xl border border-linea bg-white shadow-lg">
          {visibili.map((p) => (
            <li key={`${p.nome}-${p.sigla}`}>
              <button
                type="button"
                className="flex w-full justify-between px-4 py-2.5 text-left hover:bg-oro-chiaro"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  setTesto(p.nome);
                  setAperto(false);
                }}
              >
                <span>{p.nome}</span>
                <span className="text-sm text-grigio">
                  {p.sigla} · {p.regione}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/**
 * Il campo Email che si verifica da solo.
 *
 * La verifica parte quando si esce dal campo, non a ogni tasto: a ogni tasto
 * sarebbero decine di interrogazioni al CRM per una sola persona.
 *
 * IL NUMERO DI GIRO SERVE A NON MOSTRARE UNA RISPOSTA VECCHIA. Se uno corregge
 * l'email ed esce due volte di seguito, le due risposte possono tornare in
 * ordine inverso: senza il contatore, la risposta della prima email
 * sovrascriverebbe quella della seconda, e il modulo direbbe la cosa sbagliata.
 */
function CampoEmail({
  d,
  valore,
  verificata,
  errore,
  stato,
  setStato,
}: {
  d: Domanda;
  valore?: string;
  verificata?: string;
  errore?: string;
  stato: StatoEmail;
  setStato: (s: StatoEmail) => void;
}) {
  const [testo, setTesto] = useState(valore ?? "");
  const giro = useRef(0);
  const ultimaChiesta = useRef<string>(verificata?.trim().toLowerCase() ?? "");

  const verifica = async (email: string) => {
    const pulita = email.trim().toLowerCase();
    if (!pulita || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(pulita)) {
      setStato("ignoto");
      ultimaChiesta.current = "";
      return;
    }
    if (pulita === ultimaChiesta.current) return;
    ultimaChiesta.current = pulita;

    const mio = ++giro.current;
    setStato("controllo");
    try {
      const r = await fetch("/api/idoneita", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: pulita }),
      });
      const dati = (await r.json()) as { stato?: StatoEmail };
      if (mio !== giro.current) return;
      setStato(dati.stato === "idoneo" || dati.stato === "non_idoneo" ? dati.stato : "non_disponibile");
    } catch {
      if (mio === giro.current) setStato("non_disponibile");
    }
  };

  return (
    <>
      <input
        id={d.campo}
        name={d.campo}
        type="email"
        inputMode="email"
        autoComplete="email"
        required
        aria-invalid={errore || stato === "non_idoneo" ? true : undefined}
        className="campo"
        value={testo}
        onChange={(e) => {
          setTesto(e.target.value);
          // Mentre si scrive l'esito di prima non vale più.
          if (stato !== "ignoto") setStato("ignoto");
        }}
        onBlur={(e) => verifica(e.target.value)}
      />
      {/* Si parla solo per dire di no. Chi e' in regola non deve leggere nulla:
          una conferma non gli serve, e il modulo resta pulito come prima. */}
      {stato === "non_idoneo" && <p className="mt-1.5 text-sm text-red-700">{MESSAGGIO_NON_ISCRITTO}</p>}
    </>
  );
}
