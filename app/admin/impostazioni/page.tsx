import { Avviso, Riquadro, Titolo } from "@/components/Ui";
import { richiediUtente } from "@/lib/auth";
import { leggiImpostazione, tutte, una } from "@/lib/db";
import { emailConfigurata } from "@/lib/email";
import { hubspotConfigurato } from "@/lib/verifica";
import { SCADENZA_TESTO } from "@/lib/testi";
import { caricaIscritti, creaUtente, disattivaUtente, eliminaProve, rimuoviIscritto, salvaImpostazioni } from "../azioni";

export default async function Impostazioni({ searchParams }: { searchParams: Promise<{ salvato?: string; errore?: string; iscritti?: string; cerca?: string }> }) {
  const u = await richiediUtente("admin");
  const { salvato, errore, iscritti: caricati, cerca } = await searchParams;
  const nIscritti = Number((await una<{ n: number }>("SELECT COUNT(*) AS n FROM iscritti"))?.n ?? 0);
  const perProgramma = await tutte<{ programma: string | null; n: number }>("SELECT programma, COUNT(*) AS n FROM iscritti GROUP BY programma ORDER BY n DESC");
  const trovati = cerca ? await tutte<{ email: string; nome: string | null; programma: string | null }>("SELECT email, nome, programma FROM iscritti WHERE email LIKE ? OR nome LIKE ? LIMIT 20", [`%${cerca.toLowerCase()}%`, `%${cerca}%`]) : [];
  const k = async (c: string) => (await leggiImpostazione(c)) ?? "";
  const [totale, fonte, privacy, responsabile, url, auto, aperte] = await Promise.all(
    ["totale_unlimited", "fonte_unlimited", "privacy_url", "email_responsabile", "url_pubblico", "invio_automatico", "candidature_aperte"].map(k),
  );
  const utenti = await tutte<{ id: number; email: string; nome: string; ruolo: string; attivo: number }>("SELECT id, email, nome, ruolo, attivo FROM utenti ORDER BY id");
  const prove = await una<{ n: number }>("SELECT COUNT(*) AS n FROM candidature WHERE prova = 1");
  const hubspot = hubspotConfigurato();
  const forzata = process.env.CANDIDATURE_APERTE === "si";

  return (
    <>
      <Titolo>Impostazioni</Titolo>
      {salvato && <Avviso tipo="ok">Salvato.</Avviso>}
      {errore === "utente" && <Avviso tipo="attenzione">Email obbligatoria e password di almeno 10 caratteri.</Avviso>}
      {errore === "iscritti" && <Avviso tipo="attenzione">Nessuna email valida trovata nel file o nel testo.</Avviso>}
      {errore === "ultimo_admin" && <Avviso tipo="attenzione">Non puoi togliere il ruolo all&apos;ultimo amministratore: il portale resterebbe senza nessuno che possa aprirlo o chiuderlo. Prima nomina un altro amministratore.</Avviso>}
      {caricati && <Avviso tipo="ok">Elenco iscritti aggiornato: {caricati} email caricate.</Avviso>}
      {hubspot
        ? <Avviso tipo="ok">Verifica HubSpot attiva: le email vengono controllate in tempo reale sui Contratti high ticket (esclusi ICMD e Amore da Favola). L&apos;elenco iscritti qui sotto resta come integrazione manuale.</Avviso>
        : <Avviso tipo="attenzione">Verifica HubSpot non configurata (manca la variabile HUBSPOT_TOKEN): vale solo l&apos;elenco iscritti caricato a mano.</Avviso>}
      {forzata && <Avviso tipo="attenzione">Apertura forzata da variabile d&apos;ambiente (CANDIDATURE_APERTE=si): il modulo è aperto anche se la casella qui sotto è spenta. Per chiuderlo va tolta la variabile su Vercel.</Avviso>}
      {!hubspot && nIscritti === 0 && <Avviso tipo="attenzione">Né verifica HubSpot né elenco iscritti: il modulo non può essere aperto finché non configuri HubSpot o carichi l&apos;elenco (sezione in fondo).</Avviso>}
      <div className="grid gap-6 xl:grid-cols-2">
        <Riquadro titolo="Pubblicazione e dati">
          <form action={salvaImpostazioni} className="space-y-4 text-sm">
            <label className="flex items-start gap-3 rounded-xl border border-oro/50 bg-oro-chiaro p-4">
              <input type="checkbox" name="candidature_aperte" defaultChecked={aperte === "si"} className="mt-1 size-5" />
              <span><strong>Candidature aperte al pubblico</strong><br />Scadenza: {SCADENZA_TESTO}, ore 23:59. Servono anche l&apos;informativa privacy e la verifica HubSpot o l&apos;elenco degli iscritti. Finché è spento, il modulo accetta solo invii di PROVA dagli utenti collegati.</span>
            </label>
            <L t="Link informativa privacy (approvata: /privacy)"><input name="privacy_url" defaultValue={privacy || process.env.PRIVACY_URL || "/privacy"} className="campo !py-2" placeholder="/privacy" /></L>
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
            <p className="mt-3 text-xs text-grigio">Gli operatori vedono i dati personali e il CRM; solo gli amministratori inseriscono e validano i dati economici, gestiscono email e impostazioni. Reinserendo un&apos;email che esiste gi&agrave; se ne aggiornano nome, password e ruolo; sulla tua riga il ruolo resta quello che hai, per non chiuderti fuori da solo.</p>
          </Riquadro>
          <Riquadro titolo="Candidature di prova">
            <p className="mb-3 text-sm">Candidature di prova presenti: <strong>{Number(prove?.n ?? 0)}</strong></p>
            <form action={eliminaProve}><button className="btn-linea">Elimina tutte le candidature di prova</button></form>
          </Riquadro>
        </div>
      </div>

      <Riquadro titolo={<span id="iscritti">Iscritti ai programmi high ticket – chi può candidarsi</span>} className="mt-6">
        <p className="mb-4 text-sm">
          Si può candidare chi risulta high ticket su HubSpot{hubspot ? "" : " (non configurato)"} oppure inserisce un&apos;email presente in questo elenco. Iscritti caricati: <strong>{nIscritti}</strong>
          {perProgramma.length > 0 && <> — {perProgramma.map((p) => `${p.programma ?? "senza programma"}: ${p.n}`).join(" · ")}</>}
        </p>
        <form action={caricaIscritti} className="grid gap-3 text-sm md:grid-cols-2">
          <L t="File CSV esportato dalla piattaforma (colonna email obbligatoria; nome e programma se presenti)"><input type="file" name="file" accept=".csv,.txt,text/csv" className="campo !py-2" /></L>
          <L t="Programma da assegnare se il file non ha la colonna programma (es. Unlimited)"><input name="programma" className="campo !py-2" placeholder="Unlimited" /></L>
          <L t="Oppure incolla qui le email (una per riga o separate da virgole)"><textarea name="elenco" rows={3} className="campo" /></L>
          <div className="space-y-2">
            <label className="flex items-center gap-2"><input type="radio" name="modo" value="aggiungi" defaultChecked /> Aggiungi all&apos;elenco esistente</label>
            <label className="flex items-center gap-2"><input type="radio" name="modo" value="sostituisci" /> Sostituisci tutto l&apos;elenco</label>
            <button className="btn-oro !py-2.5">Carica iscritti</button>
          </div>
        </form>
        <form className="mt-6 flex gap-2 text-sm">
          <input name="cerca" defaultValue={cerca} placeholder="Verifica un'email o un nome" className="campo !w-72 !py-2" />
          <button className="btn-linea">Cerca</button>
        </form>
        {cerca && (
          <ul className="mt-3 divide-y divide-linea text-sm">
            {trovati.map((t) => (
              <li key={t.email} className="flex items-center justify-between py-2">
                <span>{t.email} {t.nome && `· ${t.nome}`} · <em>{t.programma ?? "—"}</em></span>
                <form action={rimuoviIscritto}><input type="hidden" name="email" value={t.email} /><button className="text-xs text-red-700 underline">Rimuovi</button></form>
              </li>
            ))}
            {!trovati.length && <li className="py-2 text-grigio">Nessun iscritto trovato in questo elenco{hubspot ? ": potrà candidarsi solo se risulta high ticket su HubSpot." : ": la persona non potrà candidarsi con questa email."}</li>}
          </ul>
        )}
      </Riquadro>
    </>
  );
}

function L({ t, children }: { t: string; children: React.ReactNode }) {
  return <label className="block"><span className="mb-1 block text-xs text-grigio">{t}</span>{children}</label>;
}
