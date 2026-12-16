import Link from "next/link";
import { Logo } from "@/components/Logo";
import { CONFERMA, FIRMA } from "@/lib/testi";

export default async function Grazie({ searchParams }: { searchParams: Promise<{ prova?: string }> }) {
  const { prova } = await searchParams;
  return (
    <main className="sfondo-lms flex min-h-screen flex-col text-white">
      <div className="mx-auto flex max-w-xl flex-1 flex-col justify-center px-6 py-16 text-center">
        <Logo />
        <div className="mx-auto my-8 h-px w-16 bg-oro" />
        {prova && <p className="mb-6 rounded-full bg-oro/15 px-4 py-1.5 text-sm text-oro">Candidatura di PROVA salvata</p>}
        <p className="font-serif text-3xl font-semibold leading-snug">{CONFERMA[0]}</p>
        <p className="mt-6 font-serif text-2xl text-oro">{CONFERMA[1]}</p>
        <div className="mt-8 space-y-4 text-white/80">
          {CONFERMA.slice(2).map((p, i) => <p key={i}>{p}</p>)}
        </div>
        <p className="mt-10 font-serif text-xl italic text-oro">{FIRMA}</p>
        {prova && <Link href="/admin/candidati" className="mt-10 text-sm text-white/60 underline">Torna all&apos;area riservata</Link>}
      </div>
    </main>
  );
}
