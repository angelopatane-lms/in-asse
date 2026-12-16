import { redirect } from "next/navigation";
import { Logo } from "@/components/Logo";
import { accedi, utenteCorrente } from "@/lib/auth";

async function entra(fd: FormData) {
  "use server";
  const ok = await accedi(String(fd.get("email") ?? ""), String(fd.get("password") ?? ""));
  redirect(ok ? "/admin" : "/accesso?errore=1");
}

export default async function Accesso({ searchParams }: { searchParams: Promise<{ errore?: string }> }) {
  if (await utenteCorrente()) redirect("/admin");
  const { errore } = await searchParams;
  return (
    <main className="sfondo-lms flex min-h-screen items-center justify-center px-5">
      <form action={entra} className="w-full max-w-sm space-y-4">
        <div className="mb-8"><Logo /></div>
        <p className="text-center text-sm uppercase tracking-[0.25em] text-white/60">Area riservata</p>
        <input name="email" type="email" placeholder="Email" className="campo" required autoComplete="username" />
        <input name="password" type="password" placeholder="Password" className="campo" required autoComplete="current-password" />
        {errore && <p className="text-sm text-red-400">Credenziali non valide.</p>}
        <button className="btn-chiaro w-full">Entra</button>
      </form>
    </main>
  );
}
