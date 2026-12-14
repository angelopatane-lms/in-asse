import Link from "next/link";
import { Avviso, Riquadro, Titolo } from "@/components/Ui";
import { euro, num, pct } from "@/lib/calcoli";
import { caricaCandidati } from "@/lib/dati";

export default async function Monitoraggio() {
  const c = await caricaCandidati();
  return (
    <>
      <Titolo sotto="I dati si inseriscono dalla scheda di ogni candidato (solo amministratori). Le colonne calcolate si aggiornano da sole.">
        Monitoraggio commerciale
      </Titolo>
      <Avviso>
        Il criterio esatto per il recupero dell&apos;investimento deve essere validato da LMS. Il recupero si calcola solo sull&apos;<strong>importo riconosciuto</strong>,
        mai sul fatturato. Un candidato risulta “recuperato” solo dopo la validazione di un amministratore.
      </Avviso>
      <Riquadro className="overflow-x-auto !p-0">
        <table className="tabella">
          <thead>
            <tr>
              <th>ID</th><th>Nome e cognome</th><th className="num">Investimento</th><th className="num">Venduti</th><th className="num">Incassati</th>
              <th className="num">Valore vendite</th><th className="num">Compensi maturati</th><th className="num">Liquidati</th><th className="num">Storni</th>
              <th className="num">Riconosciuto</th><th className="num">Da recuperare</th><th className="num">% recupero</th><th className="num">Formazione</th>
              <th className="num">Contatti</th><th className="num">Appunt.</th><th className="num">Contratti</th><th className="num">Conversione</th><th>Qualificazione</th>
            </tr>
          </thead>
          <tbody>
            {c.map((x) => (
              <tr key={x.codice}>
                <td><Link className="text-oro-scuro underline" href={`/admin/candidati/${x.codice}#monitoraggio`}>{x.codice}</Link></td>
                <td className="whitespace-nowrap">{x.nome}</td>
                <td className="num">{euro(x.investimento)}</td><td className="num">{num(x.programmi_venduti)}</td><td className="num">{num(x.programmi_incassati)}</td>
                <td className="num">{euro(x.valore_vendite)}</td><td className="num">{euro(x.compensi_maturati)}</td><td className="num">{euro(x.compensi_liquidati)}</td>
                <td className="num">{euro(x.storni)}</td>
                <td className="num font-semibold">{euro(x.importo_riconosciuto)}</td>
                <td className="num">{euro(x.residuo)}</td>
                <td className="num">
                  {x.percentuale == null ? "—" : (
                    <span className="inline-flex items-center gap-2">
                      <span className="h-1.5 w-14 rounded-full bg-oro-chiaro"><span className="block h-1.5 rounded-full bg-oro-scuro" style={{ width: `${Math.min(100, x.percentuale * 100)}%` }} /></span>
                      {pct(x.percentuale)}
                    </span>
                  )}
                </td>
                <td className="num">{pct(x.formazione_pct)}</td><td className="num">{num(x.contatti)}</td><td className="num">{num(x.appuntamenti)}</td>
                <td className="num">{num(x.contratti)}</td><td className="num">{pct(x.conversione)}</td>
                <td>
                  <span className={`etichetta ${x.qualificazione === "Requisito raggiunto (validato)" ? "border-nero bg-nero text-oro" : x.qualificazione === "Da validare" ? "border-amber-300 bg-amber-50" : ""}`}>
                    {x.qualificazione}
                  </span>
                </td>
              </tr>
            ))}
            {!c.length && <tr><td colSpan={18} className="text-grigio">Nessun candidato.</td></tr>}
          </tbody>
        </table>
      </Riquadro>
      <p className="mt-3 text-right"><a className="btn-linea" href="/admin/esporta?tipo=monitoraggio">Esporta CSV</a></p>
    </>
  );
}
