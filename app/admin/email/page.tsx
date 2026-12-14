import { Avviso, Riquadro, Titolo } from "@/components/Ui";
import { utenteCorrente } from "@/lib/auth";
import { dataOraIt } from "@/lib/calcoli";
import { leggiImpostazione, tutte } from "@/lib/db";
import { emailConfigurata } from "@/lib/email";
import { approvaEmail, scartaEmail } from "../azioni";

export default async function Email() {
  const u = await utenteCorrente();
  const righe = await tutte<{ id: number; creata_il: string; tipo: string; destinatario: string; oggetto: string; testo: string; stato: string; errore: string | null }>(
    "SELECT * FROM email_uscita ORDER BY id DESC LIMIT 200",
  );
  const automatico = (await leggiImpostazione("invio_automatico")) === "si";
  return (
    <>
      <Titolo sotto="Conferme ai candidati e notifiche al responsabile.">Email in uscita</Titolo>
      {!emailConfigurata() && <Avviso tipo="attenzione">Nessun servizio di invio configurato (RESEND_API_KEY e EMAIL_MITTENTE): le email restano qui e non partono.</Avviso>}
      <Avviso>{automatico ? "Invio automatico ATTIVO: le nuove email partono subito." : "Invio automatico SPENTO: ogni email parte solo se un amministratore la approva."}</Avviso>
      <Riquadro className="overflow-x-auto !p-0">
        <table className="tabella">
          <thead><tr><th>Creata</th><th>Tipo</th><th>Destinatario</th><th>Oggetto e testo</th><th>Stato</th><th></th></tr></thead>
          <tbody>
            {righe.map((e) => (
              <tr key={e.id}>
                <td className="whitespace-nowrap">{dataOraIt(e.creata_il)}</td><td>{e.tipo}</td><td>{e.destinatario}</td>
                <td><details><summary className="cursor-pointer">{e.oggetto}</summary><pre className="mt-2 whitespace-pre-wrap font-sans text-xs">{e.testo}</pre></details></td>
                <td><span className="etichetta">{e.stato}</span>{e.errore && <p className="mt-1 text-xs text-red-700">{e.errore}</p>}</td>
                <td className="whitespace-nowrap">
                  {u?.ruolo === "admin" && e.stato === "In attesa di approvazione" && (
                    <div className="flex gap-2">
                      <form action={approvaEmail.bind(null, Number(e.id))}><button className="btn-linea !py-1" disabled={!emailConfigurata()}>Approva e invia</button></form>
                      <form action={scartaEmail.bind(null, Number(e.id))}><button className="btn-linea !py-1">Scarta</button></form>
                    </div>
                  )}
                </td>
              </tr>
            ))}
            {!righe.length && <tr><td colSpan={6} className="text-grigio">Nessuna email.</td></tr>}
          </tbody>
        </table>
      </Riquadro>
    </>
  );
}
