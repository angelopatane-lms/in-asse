export function Titolo({ children, sotto }: { children: React.ReactNode; sotto?: React.ReactNode }) {
  return (
    <div className="mb-8">
      <h1 className="font-serif text-3xl font-semibold">{children}</h1>
      {sotto && <p className="mt-1 text-sm text-grigio">{sotto}</p>}
    </div>
  );
}

export function Riquadro({ titolo, children, className = "" }: { titolo?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border border-linea bg-white p-5 ${className}`}>
      {titolo && <h2 className="mb-4 text-xs font-semibold uppercase tracking-[0.15em] text-grigio">{titolo}</h2>}
      {children}
    </section>
  );
}

export function Numero({ etichetta, valore, nota, evidenza }: { etichetta: string; valore: React.ReactNode; nota?: React.ReactNode; evidenza?: boolean }) {
  return (
    <div className={`rounded-2xl border p-5 ${evidenza ? "border-nero bg-nero text-white" : "border-linea bg-white"}`}>
      <p className={`text-xs uppercase tracking-[0.12em] ${evidenza ? "text-oro" : "text-grigio"}`}>{etichetta}</p>
      <p className="mt-2 font-serif text-4xl font-semibold [font-variant-numeric:lining-nums_tabular-nums]">{valore}</p>
      {nota && <p className={`mt-1 text-xs ${evidenza ? "text-white/60" : "text-grigio"}`}>{nota}</p>}
    </div>
  );
}

// Barre orizzontali a una sola serie: un colore, valore scritto accanto, dettaglio al passaggio del mouse.
export function Barre({ dati, vuoto = "Nessun dato" }: { dati: { etichetta: string; valore: number; dettaglio?: string }[]; vuoto?: string }) {
  const max = Math.max(1, ...dati.map((d) => d.valore));
  if (!dati.length) return <p className="text-sm text-grigio">{vuoto}</p>;
  return (
    <ul className="space-y-2">
      {dati.map((d) => (
        <li key={d.etichetta} className="group grid grid-cols-[minmax(0,9rem)_1fr_2.5rem] items-center gap-3 text-sm" title={d.dettaglio ?? `${d.etichetta}: ${d.valore}`}>
          <span className="truncate text-carbone">{d.etichetta}</span>
          <span className="h-3 rounded-r-[4px] bg-[#e8edf4]">
            <span className="block h-3 rounded-r-[4px] bg-nero transition-colors group-hover:bg-[#1d4579]" style={{ width: `${(d.valore / max) * 100}%` }} />
          </span>
          <span className="num font-medium">{d.valore}</span>
        </li>
      ))}
    </ul>
  );
}

const COLORI_STATO: Record<string, string> = {
  "Candidatura ricevuta": "bg-white",
  "Da contattare": "bg-amber-50 border-amber-300",
  Contattato: "bg-sky-50 border-sky-200",
  "In formazione": "bg-sky-50 border-sky-200",
  "In attività commerciale": "bg-sky-50 border-sky-200",
  "Requisito economico raggiunto": "bg-oro-chiaro border-oro",
  "Ammesso alla challenge": "bg-oro-chiaro border-oro",
  "In valutazione": "bg-oro-chiaro border-oro",
  Selezionato: "bg-nero text-oro border-nero",
  "Non selezionato": "bg-zinc-100 text-zinc-500",
  Ritirato: "bg-zinc-100 text-zinc-500",
};

export function Stato({ stato }: { stato: string }) {
  return <span className={`etichetta ${COLORI_STATO[stato] ?? ""}`}>{stato}</span>;
}

export function Avviso({ children, tipo = "info" }: { children: React.ReactNode; tipo?: "info" | "attenzione" | "ok" }) {
  const c = tipo === "attenzione" ? "bg-amber-50 border-amber-300 text-amber-900" : tipo === "ok" ? "bg-emerald-50 border-emerald-300 text-emerald-900" : "bg-oro-chiaro border-oro/40 text-oro-scuro";
  return <div className={`mb-6 rounded-xl border px-4 py-3 text-sm ${c}`}>{children}</div>;
}
