# LMS Founding Partner – Portale di selezione

Portale per raccogliere le manifestazioni di interesse degli Unlimited e seguire il percorso di selezione
dei Founding Partner di Leone Master School: candidatura, CRM, monitoraggio commerciale, mappatura
territoriale e dashboard direzionale.

## Cosa c'è

| Pagina | Chi la vede | A cosa serve |
|---|---|---|
| `/` | Pubblico | Modulo di candidatura (16 domande + 4 dichiarazioni), ottimizzato per smartphone |
| `/grazie` | Pubblico | Messaggio di conferma |
| `/accesso` | Team | Accesso all'area riservata |
| `/admin` | Team | Dashboard direzionale |
| `/admin/candidati` | Team | CRM: stato, responsabile, follow-up, note, duplicati |
| `/admin/candidati/[ID]` | Team | Scheda: CRM, monitoraggio economico, risposte originali, storico |
| `/admin/monitoraggio` | Team (modifica solo admin) | Recupero dell'investimento, vendite, conversione |
| `/admin/territori` | Team | Regioni / province / città, responsabili territoriali, priorità |
| `/admin/risposte` | Team | Risposte originali non modificabili |
| `/admin/messaggi` | Team | Messaggi WhatsApp ed email per gli Unlimited, da copiare |
| `/admin/email` | Admin | Email in uscita da approvare |
| `/admin/impostazioni` | Admin | Apertura candidature, privacy, utenti, eliminazione prove |

## Regole già applicate

- Scadenza candidature: **30 dicembre 2026, ore 23:59** (`lib/testi.ts`).
- Il modulo è **chiuso** finché un amministratore non attiva "Candidature aperte" (oppure la variabile
  `CANDIDATURE_APERTE=si`), c'è il link privacy e c'è almeno una verifica degli iscritti (HubSpot o elenco caricato).
- Possono candidarsi solo gli iscritti ai programmi **high ticket**: verifica in tempo reale su HubSpot
  (oggetto "Contratti", esclusi ICMD e Amore da Favola) oppure elenco iscritti caricato in Impostazioni.
  Da chiuso, solo gli utenti collegati possono inviare candidature di **prova** (ID `PROVA-…`), escluse dalle statistiche.
- ID univoco `LMS-FP-0001`, segnalazione duplicati per email o telefono.
- Provincia e regione ricavate dal comune (elenco ISTAT); i comuni non riconosciuti vengono segnalati.
- Il recupero dell'investimento si calcola **solo** sull'importo riconosciuto (mai sul fatturato) e conta
  solo dopo la **validazione** di un amministratore. Se cambiano gli importi, la validazione decade.
- **Nessuna email parte** senza approvazione: restano in "Email in uscita" finché non si attiva l'invio automatico.
- Nessun territorio viene assegnato automaticamente.
- Ogni modifica è registrata nello storico (chi, quando, cosa).

## Avvio in locale

```bash
npm install
cp .env.example .env.local   # poi compila SESSION_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
npm run dev
```

## Pubblicazione su Vercel

1. Su vercel.com: **Add New → Project → Import** del repository `me192/in-asse`.
2. Nel progetto: **Storage → Turso** (crea il database): le variabili `TURSO_DATABASE_URL` e `TURSO_AUTH_TOKEN` vengono aggiunte da sole.
3. **Settings → Environment Variables**: `SESSION_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `HUBSPOT_TOKEN`,
   `CANDIDATURE_APERTE` (e, se serve, `RESEND_API_KEY`, `EMAIL_MITTENTE`). Poi **Redeploy**.
4. Entra in `/accesso`, imposta privacy e numero Unlimited, fai una candidatura di prova, eliminala, apri le candidature.

## Variabili d'ambiente

| Variabile | A cosa serve |
|---|---|
| `DATABASE_URL` / `DATABASE_AUTH_TOKEN` (o `TURSO_*`) | Database (file in locale, Turso in produzione) |
| `SESSION_SECRET` | Chiave delle sessioni (almeno 32 caratteri casuali) |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Primo amministratore |
| `PRIVACY_URL` | Link all'informativa (predefinito `/privacy`) |
| `RESEND_API_KEY` / `EMAIL_MITTENTE` | Invio email (facoltativo) |
| `HUBSPOT_TOKEN` | Verifica in tempo reale degli iscritti high ticket su HubSpot (vedi sotto) |
| `CANDIDATURE_APERTE` | `si` apre il modulo senza passare dall'area riservata |
| `HUBSPOT_API_BASE` | Solo per i test: server HubSpot finto (predefinito `https://api.hubapi.com`) |

### Verifica HubSpot

Un super amministratore HubSpot crea un'**app privata** (Impostazioni → Integrazioni → App private → Crea),
ad esempio "Portale Unlimited", con gli scope **`crm.objects.custom.read`** e **`crm.schemas.custom.read`**,
e copia il token in `HUBSPOT_TOKEN` su Vercel. Il portale cerca l'email nell'oggetto personalizzato
"Contratti" (`2-197925802`) e accetta chi ha almeno un contratto con un prodotto diverso da quelli esclusi
(ICMD in tutte le versioni e Amore da Favola: elenco in `lib/hubspot.ts`). I programmi trovati vengono salvati
nella candidatura. Se HubSpot non risponde e l'email non è nell'elenco manuale, il candidato vede
"Verifica momentaneamente non disponibile, riprova tra qualche minuto" e non perde quanto ha scritto.
L'elenco iscritti in Impostazioni resta come integrazione (es. chi si è iscritto con un'altra email).

## Collegamento a Leone Master School

- **Sottodominio** (consigliato): in Vercel → Settings → Domains aggiungi `unlimited.leonemasterschool.it`;
  poi, nel DNS di leonemasterschool.it (Cloudflare), un record `CNAME unlimited → cname.vercel-dns.com`.
- **Dentro la piattaforma LMS (LearnWorlds)**: il modulo pubblico può essere incorporato in una pagina con un
  blocco "Embed"/codice personalizzato:
  `<iframe src="https://unlimited.leonemasterschool.it" style="width:100%;height:4200px;border:0"></iframe>`.
  L'area riservata non è incorporabile per sicurezza.

Per il logo ufficiale basta aggiungere `public/logo.png` (meglio su sfondo trasparente, versione chiara/oro).
