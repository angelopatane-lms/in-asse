import Link from "next/link";
import { redirect } from "next/navigation";
import { Logo } from "@/components/Logo";
import { esci, richiediUtente } from "@/lib/auth";

export const dynamic = "force-dynamic";

async function logout() {
  "use server";
  await esci();
  redirect("/accesso");
}

const VOCI = [
  ["/admin", "Dashboard"],
  ["/admin/candidati", "Candidati (CRM)"],
  ["/admin/monitoraggio", "Monitoraggio commerciale"],
  ["/admin/territori", "Mappatura territoriale"],
  ["/admin/risposte", "Risposte originali"],
  ["/admin/messaggi", "Messaggi Unlimited"],
  ["/admin/email", "Email in uscita"],
  ["/admin/impostazioni", "Impostazioni"],
];

export default async function LayoutAdmin({ children }: { children: React.ReactNode }) {
  const u = await richiediUtente();
  return (
    <div className="min-h-screen lg:flex">
      <aside className="bg-nero text-white lg:fixed lg:inset-y-0 lg:w-60">
        <div className="flex items-center justify-between px-5 py-5 lg:block">
          <Logo piccolo />
          <p className="hidden text-center text-[10px] uppercase tracking-[0.3em] text-oro lg:mt-3 lg:block">Founding Partner</p>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 text-sm lg:flex-col lg:pb-0">
          {VOCI.map(([href, testo]) => (
            <Link key={href} href={href} className="whitespace-nowrap rounded-lg px-3 py-2 text-white/80 hover:bg-white/10 hover:text-oro">
              {testo}
            </Link>
          ))}
        </nav>
        <div className="hidden border-t border-white/10 p-5 text-xs text-white/60 lg:absolute lg:bottom-0 lg:block lg:w-full">
          <p>{u.nome}</p>
          <p className="truncate">{u.email} · {u.ruolo}</p>
          <form action={logout}><button className="mt-2 text-oro hover:underline">Esci</button></form>
        </div>
      </aside>
      <main className="flex-1 px-5 py-8 lg:ml-60 lg:px-10">{children}</main>
    </div>
  );
}
