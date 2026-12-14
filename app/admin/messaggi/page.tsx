import { Copia } from "@/components/Copia";
import { Avviso, Riquadro, Titolo } from "@/components/Ui";
import { leggiImpostazione } from "@/lib/db";
import { messaggioUnlimited } from "@/lib/testi";

export default async function Messaggi() {
  const url = await leggiImpostazione("url_pubblico");
  const aperte = (await leggiImpostazione("candidature_aperte")) === "si";
  const link = url || "[INSERIRE LINK AL MODULO]";
  const whatsapp = messaggioUnlimited(link);
  const oggetto = "Vuoi diventare Founding Partner di Leone Master School?";
  const corpoEmail = whatsapp.replace(/^VUOI DIVENTARE FOUNDING PARTNER DI LEONE MASTER SCHOOL\?\n\n/, "");
  return (
    <>
      <Titolo sotto="Testi pronti da inviare agli Unlimited. Nessun messaggio parte da qui: li copi e li invii tu.">Messaggi agli Unlimited</Titolo>
      {!url && <Avviso tipo="attenzione">Imposta l&apos;indirizzo pubblico del modulo in Impostazioni: verrà inserito qui al posto del segnaposto.</Avviso>}
      {!aperte && <Avviso>Le candidature non sono ancora aperte: inviare i messaggi solo dopo l&apos;apertura.</Avviso>}
      <div className="grid gap-6 xl:grid-cols-2">
        <Riquadro titolo="WhatsApp">
          <pre className="whitespace-pre-wrap rounded-xl bg-[#e7f6e0] p-4 font-sans text-sm leading-relaxed">{whatsapp.replace(/^(VUOI.*\?)/, "*$1*")}</pre>
          <div className="mt-3"><Copia testo={whatsapp.replace(/^(VUOI.*\?)/, "*$1*")} /></div>
        </Riquadro>
        <Riquadro titolo="Email">
          <p className="mb-2 text-sm"><span className="text-grigio">Oggetto:</span> {oggetto}</p>
          <pre className="whitespace-pre-wrap rounded-xl bg-carta p-4 font-sans text-sm leading-relaxed">{corpoEmail}</pre>
          <div className="mt-3 flex gap-2"><Copia testo={oggetto} etichetta="Copia oggetto" /><Copia testo={corpoEmail} etichetta="Copia testo" /></div>
        </Riquadro>
      </div>
    </>
  );
}
