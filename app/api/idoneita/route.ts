import { cercaHighTicket } from "@/lib/verifica";
import { una } from "@/lib/db";

// LA VERIFICA MENTRE SI COMPILA, non solo all'invio.
//
// Senza questo, chi non è iscritto lo scopre dopo aver risposto a sedici
// domande: venti minuti di scrittura per sentirsi dire che non può candidarsi.
// Molti chiudono la pagina e non riprovano nemmeno con l'email giusta.
// Qui l'avviso arriva appena esce dal campo Email. Il controllo all'invio resta
// dov'è: questo avvisa, quello decide.
//
// FUORI ESCE SOLO L'ESITO, mai il programma né il nome: questo indirizzo è
// pubblico come il modulo, e meno dice meglio è. Il tetto per indirizzo IP
// serve a impedire che qualcuno lo usi per setacciare email a migliaia.

const ultime = new Map<string, number[]>();
const TETTO = 20;
const FINESTRA = 600_000;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "locale";
  const ora = Date.now();
  const recenti = (ultime.get(ip) ?? []).filter((t) => ora - t < FINESTRA);
  if (recenti.length >= TETTO) return Response.json({ stato: "non_disponibile" });
  ultime.set(ip, [...recenti, ora]);

  const dati = (await request.json().catch(() => null)) as { email?: unknown } | null;
  const email = typeof dati?.email === "string" ? dati.email.trim().toLowerCase() : "";
  if (!email || !EMAIL.test(email)) return Response.json({ stato: "non_disponibile" });

  // L'ELENCO CARICATO A MANO VIENE PRIMA, come fa il controllo all'invio.
  // Serve a chi e' iscritto con un'altra email: se qui non lo guardassimo,
  // il modulo spegnerebbe il pulsante a una persona che l'invio accetta.
  const iscritto = await una<{ email: string }>("SELECT email FROM iscritti WHERE email = ?", [email]);
  if (iscritto) return Response.json({ stato: "idoneo" });

  const esito = await cercaHighTicket(email);
  // Se la verifica non risponde si tace: un avviso sbagliato su una persona in
  // regola fa più danno del silenzio, e all'invio il controllo si rifà.
  if ("errore" in esito) return Response.json({ stato: "non_disponibile" });
  return Response.json({ stato: esito.trovato ? "idoneo" : "non_idoneo" });
}
