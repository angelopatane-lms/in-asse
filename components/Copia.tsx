"use client";
import { useState } from "react";

export function Copia({ testo, etichetta = "Copia testo" }: { testo: string; etichetta?: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      type="button"
      className="btn-linea"
      onClick={async () => {
        await navigator.clipboard.writeText(testo);
        setOk(true);
        setTimeout(() => setOk(false), 1500);
      }}
    >
      {ok ? "Copiato ✓" : etichetta}
    </button>
  );
}
