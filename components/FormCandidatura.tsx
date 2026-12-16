"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { inviaCandidatura, type EsitoInvio } from "@/app/azioni-candidatura";
import type { Domanda } from "@/lib/testi";

interface Props {
  sezioni: { titolo: string; domande: Domanda[] }[];
  dichiarazioni: { campo: string; testo: string }[];
  privacyUrl: string;
  prova: boolean;
}

export function FormCandidatura({ sezioni, dichiarazioni, privacyUrl, prova }: Props) {
  const [esito, azione, inAttesa] = useActionState<EsitoInvio, FormData>(inviaCandidatura, {});
  const err = esito.errori ?? {};
  const val = esito.valori ?? {};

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
              <Campo d={d} valore={val[d.campo]} errore={err[d.campo]} />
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
        <button type="submit" className="btn-oro w-full sm:w-auto" disabled={inAttesa}>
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
