import { notFound } from "next/navigation";
import { Avviso, Riquadro, Stato, Titolo } from "@/components/Ui";
import { utenteCorrente } from "@/lib/auth";
import { dataOraIt, euro, pct } from "@/lib/calcoli";
import { caricaCandidato } from "@/lib/dati";
import { tutte } from "@/lib/db";
import { DICHIARAZIONI, DOMANDE, STATI_CANDIDATURA, VALUTAZIONI_ESPERIENZA } from "@/lib/testi";
import { aggiornaCrm, aggiornaMonitoraggio, aggiornaVoto, eliminaCandidatura } from "../../azioni";

export default async function Scheda({ params, searchParams }: { params: Promise<{ codice: string }>; searchParams: Promise<{ salvato?: string }> }) {
  const { codice } = await params;
  const { salvato } = await searchParams;
  const c = await caricaCandidato(codice);
  if (!c) notFound();
  const u = await utenteCorrente();
  const admin = u?.ruolo === "admin";
  const registro = await tutte<{ quando: string; utente: string; azione: string; dettagli: string }>(
    "SELECT quando, utente, azione, dettagli FROM registro WHERE candidatura_id = ? ORDER BY id DESC LIMIT 30",
    [c.id],
  );
  const v = (n: number | null | undefined) => (n == null ? "" : String(n));

  return (
    <>
      <Titolo sotto={<>{c.codice} · candidatura del {dataOraIt(c.creata_il)} · iscritto a: <strong>{c.programma ?? "—"}</strong> · <Stato stato={c.stato} /></>}>{c.nome}</Titolo>
      {salvato && <Avviso tipo="ok">Modifiche salvate.</Avviso>}
      {Number(c.prova) === 1 && <Avviso>Questa è una candidatura di PROVA: non compare in dashboard e statistiche.</Avviso>}
      {c.duplicati.length > 0 && <Avviso tipo="attenzione">Possibile duplicato: stessa email o telefono di {c.duplicati.join(", ")}.</Avviso>}

      <Riquadro titolo="Valutazione" className="mb-6">
        <div className="grid gap-6 md:grid-cols-2">
          <form action={aggiornaVoto.bind(null, c.codice)} className="text-sm">
            <p className="text-xs uppercase tracking-wider text-grigio">Voto del team</p>
            <p className="mt-1 font-serif text-3xl font-semibold">{c.voto != null ? `${c.voto}/10` : "—"}</p>
            {c.voto != null && <p className="text-xs text-grigio">Dato da {c.voto_da ?? "—"} il {dataOraIt(c.voto_il)}</p>}
            <div className="mt-3 flex items-end gap-2">
              <label className="block">
                <span className="mb-1 block text-xs text-grigio">Voto da 1 a 10 (vuoto = nessun voto)</span>
                <select name="voto" defaultValue={c.voto == null ? "" : String(c.voto)} className="campo !w-40 !py-2">
                  <option value="">Nessun voto</option>
                  {Array.from({ length: 10 }, (_, i) => 10 - i).map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
              </label>
              <button className="btn-oro !py-2.5">Salva voto</button>
            </div>
            <p className="mt-2 text-xs text-grigio">Il voto del team scavalca il punteggio automatico nell&apos;ordine della lista.</p>
          </form>
          <div className="text-sm">
            <p className="text-xs uppercase tracking-wider text-grigio">Punteggio automatico</p>
            <p className="mt-1 font-serif text-3xl font-semibold">{c.punteggio.totale}<span className="text-base text-grigio">/100</span></p>
            <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1">
              <li>Ore settimanali: <strong>{c.punteggio.ore}</strong>/25</li>
              <li>Esperienza: <strong>{c.punteggio.esperienza}</strong>/45</li>
              <li>Concretezza risposte: <strong>{c.punteggio.concretezza}</strong>/20</li>
              <li>Territorio: <strong>{c.punteggio.territorio}</strong>/10</li>
            </ul>
            <p className="mt-2 text-xs text-grigio">Indicativo, calcolato dalle risposte: la decisione resta del responsabile.</p>
            {c.esclusoDalVoto && <p className="mt-1 text-xs text-amber-800">Candidatura di prova: fuori dall&apos;ordine per voto.</p>}
          </div>
        </div>
      </Riquadro>

      <div className="grid gap-6 xl:grid-cols-2">
        <Riquadro titolo="Gestione (CRM)">
          <form action={aggiornaCrm.bind(null, c.codice)} className="grid grid-cols-2 gap-3 text-sm">
            <Campo l="Stato candidatura" className="col-span-2">
              <select name="stato" defaultValue={c.stato} className="campo !py-2">{STATI_CANDIDATURA.map((s) => <option key={s}>{s}</option>)}</select>
            </Campo>
            <Campo l="Responsabile LMS assegnato"><input name="responsabile" defaultValue={c.responsabile ?? ""} className="campo !py-2" /></Campo>
            <Campo l="Data ultimo contatto"><input type="date" name="ultimo_contatto" defaultValue={c.ultimo_contatto ?? ""} className="campo !py-2" /></Campo>
            <Campo l="Prossima azione"><input name="prossima_azione" defaultValue={c.prossima_azione ?? ""} className="campo !py-2" /></Campo>
            <Campo l="Data prossima azione"><input type="date" name="data_prossima_azione" defaultValue={c.data_prossima_azione ?? ""} className="campo !py-2" /></Campo>
            <Campo l="Provincia"><input name="provincia" defaultValue={c.provincia ?? ""} className="campo !py-2" /></Campo>
            <Campo l="Sigla / Regione">
              <div className="flex gap-2">
                <input name="sigla" defaultValue={c.sigla ?? ""} className="campo !w-16 !py-2" maxLength={2} />
                <input name="regione" defaultValue={c.regione ?? ""} className="campo !py-2" />
              </div>
            </Campo>
            {(["val_vendita", "val_impresa", "val_team"] as const).map((k, i) => (
              <Campo key={k} l={["Esperienza commerciale", "Esperienza imprenditoriale", "Gestione team"][i]}>
                <select name={k} defaultValue={c[k]} className="campo !py-2">{VALUTAZIONI_ESPERIENZA.map((s) => <option key={s}>{s}</option>)}</select>
              </Campo>
            ))}
            <Campo l="Note interne" className="col-span-2"><textarea name="note" defaultValue={c.note ?? ""} rows={4} className="campo" /></Campo>
            <div className="col-span-2"><button className="btn-oro !py-2.5">Salva</button></div>
          </form>
          {!Number(c.comune_riconosciuto) && <p className="mt-3 text-xs text-amber-800">Comune non riconosciuto automaticamente: completa provincia e regione a mano.</p>}
        </Riquadro>

        <Riquadro titolo={<span id="monitoraggio">Monitoraggio commerciale {admin ? "" : "(sola lettura)"}</span>}>
          <div className="mb-4 grid grid-cols-3 gap-3 text-center">
            <Mini l="Recupero" v={pct(c.percentuale)} />
            <Mini l="Ancora da recuperare" v={euro(c.residuo)} />
            <Mini l="Qualificazione" v={c.qualificazione} />
          </div>
          <form action={aggiornaMonitoraggio.bind(null, c.codice)} className="grid grid-cols-2 gap-3 text-sm">
            <fieldset disabled={!admin} className="contents">
              <Campo l="Investimento Unlimited da recuperare (€)"><input name="investimento" defaultValue={v(c.investimento)} inputMode="decimal" className="campo !py-2" /></Campo>
              <Campo l="Importo riconosciuto ai fini del recupero (€)"><input name="importo_riconosciuto" defaultValue={v(c.importo_riconosciuto)} inputMode="decimal" className="campo !py-2 !border-oro" /></Campo>
              <Campo l="Programmi venduti"><input name="programmi_venduti" defaultValue={v(c.programmi_venduti)} inputMode="numeric" className="campo !py-2" /></Campo>
              <Campo l="Programmi effettivamente incassati"><input name="programmi_incassati" defaultValue={v(c.programmi_incassati)} inputMode="numeric" className="campo !py-2" /></Campo>
              <Campo l="Valore complessivo vendite (€)"><input name="valore_vendite" defaultValue={v(c.valore_vendite)} inputMode="decimal" className="campo !py-2" /></Campo>
              <Campo l="Compensi maturati (€)"><input name="compensi_maturati" defaultValue={v(c.compensi_maturati)} inputMode="decimal" className="campo !py-2" /></Campo>
              <Campo l="Compensi effettivamente liquidati (€)"><input name="compensi_liquidati" defaultValue={v(c.compensi_liquidati)} inputMode="decimal" className="campo !py-2" /></Campo>
              <Campo l="Storni e rettifiche (€)"><input name="storni" defaultValue={v(c.storni)} inputMode="decimal" className="campo !py-2" /></Campo>
              <Campo l="Partecipazione formazione (%)"><input name="formazione_pct" defaultValue={c.formazione_pct == null ? "" : String(Math.round(c.formazione_pct * 100))} inputMode="numeric" className="campo !py-2" /></Campo>
              <Campo l="Contatti commerciali generati"><input name="contatti" defaultValue={v(c.contatti)} inputMode="numeric" className="campo !py-2" /></Campo>
              <Campo l="Appuntamenti effettuati"><input name="appuntamenti" defaultValue={v(c.appuntamenti)} inputMode="numeric" className="campo !py-2" /></Campo>
              <Campo l="Contratti conclusi"><input name="contratti" defaultValue={v(c.contratti)} inputMode="numeric" className="campo !py-2" /></Campo>
              <p className="col-span-2 text-xs text-grigio">
                Il valore delle vendite (fatturato) non conta per il recupero: conta solo l&apos;importo riconosciuto, secondo il criterio validato da LMS.
                Tasso di conversione: {pct(c.conversione)}.
              </p>
              <label className="col-span-2 flex items-center gap-2"><input type="checkbox" name="valida" /> Ho verificato i dati: valida l&apos;importo riconosciuto</label>
              {c.validato_il && <p className="col-span-2 text-xs text-emerald-800">Validato da {c.validato_da} il {dataOraIt(c.validato_il)}. Cambiando investimento o importo la validazione decade.</p>}
              {admin && <div className="col-span-2"><button className="btn-oro !py-2.5">Salva monitoraggio</button></div>}
            </fieldset>
          </form>
        </Riquadro>
      </div>

      <Riquadro titolo="Risposte originali (non modificabili)" className="mt-6">
        <dl className="grid gap-x-8 gap-y-5 md:grid-cols-2">
          {DOMANDE.map((d) => (
            <div key={d.campo}>
              <dt className="text-xs font-semibold text-grigio">{d.numero}. {d.testo}</dt>
              <dd className="mt-1 whitespace-pre-wrap">{String(c[d.campo as keyof typeof c] ?? "")}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-6 border-t border-linea pt-4 text-xs text-grigio">
          {DICHIARAZIONI.map((d) => (
            <p key={d.campo}>✓ {d.testo} — accettata il {dataOraIt(String(c[d.campo as keyof typeof c]))}</p>
          ))}
          {c.privacy_url && <p className="mt-1">Informativa in vigore all&apos;invio: {c.privacy_url}</p>}
        </div>
      </Riquadro>

      <Riquadro titolo="Storico attività" className="mt-6">
        <ul className="space-y-1 text-sm">
          {registro.map((r, i) => (
            <li key={i}><span className="text-grigio">{dataOraIt(r.quando)} · {r.utente}</span> — {r.azione} {r.dettagli && <span className="text-grigio">({r.dettagli})</span>}</li>
          ))}
        </ul>
      </Riquadro>

      {admin && (
        <form action={eliminaCandidatura.bind(null, c.codice)} className="mt-6 text-right">
          <button className="text-xs text-red-700 underline">Elimina definitivamente questa candidatura (es. richiesta di cancellazione GDPR)</button>
        </form>
      )}
    </>
  );
}

function Campo({ l, children, className = "" }: { l: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1 block text-xs text-grigio">{l}</span>
      {children}
    </label>
  );
}

function Mini({ l, v }: { l: string; v: string }) {
  return (
    <div className="rounded-xl bg-carta p-3">
      <p className="text-[10px] uppercase tracking-wider text-grigio">{l}</p>
      <p className="mt-1 font-semibold">{v}</p>
    </div>
  );
}
