import { Avviso, Riquadro, Titolo } from "@/components/Ui";
import { richiediUtente } from "@/lib/auth";
import { leggiImpostazione, tutte, una } from "@/lib/db";
import { emailConfigurata } from "@/lib/email";
import { SCADENZA_TESTO } from "@/lib/testi";
import { creaUtente, disattivaUtente, eliminaProve, salvaImpostazioni } from "../azioni";

export default async function Impostazioni({ searchParams }: { searchParams: Promise<{ salvato?: string; errore?: string }> }) {
  const u = await richiediUtente("admin");
  const { salvato, errore } = await searchParams;
  const k = async (c: string) => (await leggiImpostazione(c)) ?? "";
  const [totale, fonte, privacy, responsabile, url, auto, aperte] = await Promise.all(
    ["totale_unlimited", "fonte_unlimited", "privacy_url", "email_responsabile", "url_pubblico", "invio_automatico", "candidature_aperte"].map(k),
  );
  const utenti = await tutte<{ id: number; email: string; nome: string; ruolo: string; attivo: number }>("SELECT id, email, nome, ruolo, attivo FROM utenti ORDER BY id");
  const prove = await una<{ n: number }>("SELECT COUNT(*) AS n FROM candidature WHERE prova = 1");

  return (
    <>
      <Titolo>Impostazioni</Titolo>
      {salvato && <Avviso tipo="ok">Salvato.</Avviso>}
      {errore === "utente" && <Avviso tipo="attenzione">Email obbligatoria e password di almeno 10 caratteri.</Avviso>}
      <div className="grid gap-6 xl:grid-cols-2">
        <Riquadro titolo="Pubblicazione e dati">
          <form action={salvaImpostazioni} className="space-y-4 text-sm">
            <label className="flex items-start gap-3 rounded-xl border border-oro/50 bg-oro-chiaro p-4">
              <input type="checkbox" name="candidature_aperte" defaultChecked={aperte === "si"} className="mt-1 size-5" />
              <span><strong>Candidature aperte al pubblico</strong><br />Scadenza: {SCADENZA_TESTO}, ore 23:59. Serve anche il link all&apos;informativa privacy. Finché è spento, il modulo accetta solo invii di PROVA dagli utenti collegati.</span>
            </label>
            <L t="Link informativa privacy (obbligatorio per aprire)"><input name="privacy_url" type="url" defaultValue={privacy || process.env.PRIVACY_URL || ""} className="campo !py-2" placeholder="https://..." /></L>
            <L t="Indirizzo pubblico del modulo (per i messaggi)"><input name="url_pubblico" type="url" defaultValue={url} className="campo !py-2" placeholder="https://..." /></L>
            <div className="grid grid-cols-2 gap-3">
              <L t="Numero totale Unlimited"><input name="totale_unlimited" inputMode="numeric" defaultValue={totale} className="campo !py-2" /></L>
              <L t="Fonte del dato"><input name="fonte_unlimited" defaultValue={fonte} className="campo !py-2" placeholder="es. export piattaforma LMS del ..." /></L>
            </div>
            <L t="Email del responsabile LMS per le notifiche"><input name="email_responsabile" type="email" defaultValue={responsabile} className="campo !py-2" /></L>
            <label className="flex items-start gap-3">
              <input type="checkbox" name="invio_automatico" defaultChecked={auto === "si"} className="mt-1 size-5" />
              <span><strong>Invio automatico delle email</strong> (conferma al candidato e notifica al responsabile). {emailConfigurata() ? "" : "Servizio di invio non ancora configurato."}</span>
            </label>
            <button className="btn-oro !py-2.5">Salva impostazioni</button>
          </form>
        </Riquadro>

        <div className="space-y-6">
          <Riquadro titolo="Collaboratori autorizzati">
            <ul className="mb-4 divide-y divide-linea text-sm">
              {utenti.map((x) => (
                <li key={x.id} className="flex items-center justify-between py-2">
                  <span className={Number(x.attivo) ? "" : "text-zinc-400 line-through"}>{x.nome} · {x.email} · <em>{x.ruolo}</em></span>
                  {Number(x.attivo) === 1 && Number(x.id) !== u.id && (
                    <form action={disattivaUtente.bind(null, Number(x.id))}><button className="text-xs text-red-700 underline">Disattiva</button></form>
                  )}
                </li>
              ))}
            </ul>
            <form action={creaUtente} className="grid grid-cols-2 gap-2 text-sm">
              <input name="nome" placeholder="Nome" className="campo !py-2" />
              <input name="email" type="email" placeholder="Email" className="campo !py-2" required />
              <input name="password" type="password" placeholder="Password (min 10)" className="campo !py-2" required minLength={10} />
              <select name="ruolo" className="campo !py-2"><option value="operatore">Operatore (CRM e territori)</option><option value="admin">Amministratore (tutto)</option></select>
              <button className="btn-linea col-span-2">Aggiungi o aggiorna collaboratore</button>
            </form>
            <p className="mt-3 text-xs text-grigio">Gli operatori vedono i dati personali e il CRM; solo gli amministratori inseriscono e validano i dati economici, gestiscono email e impostazioni.</p>
          </Riquadro>
          <Riquadro titolo="Candidature di prova">
            <p className="mb-3 text-sm">Candidature di prova presenti: <strong>{Number(prove?.n ?? 0)}</strong></p>
            <form action={eliminaProve}><button className="btn-linea">Elimina tutte le candidature di prova</button></form>
          </Riquadro>
        </div>
      </div>
    </>
  );
}

function L({ t, children }: { t: string; children: React.ReactNode }) {
  return <label className="block"><span className="mb-1 block text-xs text-grigio">{t}</span>{children}</label>;
}
