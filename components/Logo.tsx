import { existsSync } from "node:fs";
import path from "node:path";

// Se esiste public/logo.png viene usato il logo ufficiale, altrimenti una scritta provvisoria.
export function Logo({ piccolo = false }: { piccolo?: boolean }) {
  const ufficiale = existsSync(path.join(process.cwd(), "public", "logo.png"));
  if (ufficiale) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src="/logo.png" alt="Leone Master School" className={`mx-auto ${piccolo ? "h-8 w-auto" : "h-14 w-auto sm:h-16"}`} />;
  }
  return (
    <div className="text-center leading-none">
      <div className={`font-serif font-semibold tracking-[0.25em] text-oro ${piccolo ? "text-base" : "text-2xl"}`}>LEONE</div>
      <div className={`mt-1 tracking-[0.35em] text-white/80 ${piccolo ? "text-[9px]" : "text-[11px]"}`}>MASTER SCHOOL</div>
    </div>
  );
}
