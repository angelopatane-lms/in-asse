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
- Il modulo è **chiuso** finché un amministratore non attiva "Candidature aperte" e imposta il link privacy.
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

## Pubblicazione consigliata

1. **Database**: crea un database su [Turso](https://turso.tech) e metti `DATABASE_URL` e `DATABASE_AUTH_TOKEN`.
2. **Hosting**: importa il repository su [Vercel](https://vercel.com), inserisci le variabili di `.env.example`.
3. **Dominio**: es. `partner.leonemasterschool.it`.
4. Entra in `/accesso`, imposta privacy e numero Unlimited, fai una candidatura di prova, eliminala, apri le candidature.

Per il logo ufficiale basta aggiungere `public/logo.png` (meglio su sfondo trasparente, versione chiara/oro).
