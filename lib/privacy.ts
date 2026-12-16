// Informativa privacy specifica per la selezione Founding Partner.
// BOZZA da far validare al consulente privacy di LMS prima di collegarla al modulo.

export const PRIVACY_VERSIONE = "Versione 1.0 del 16/12/2026";
export const PRIVACY_TITOLO = "Informativa sul trattamento dei dati personali – Selezione LMS Founding Partner";

export const PRIVACY_SEZIONI: { titolo: string; paragrafi: string[]; elenco?: string[]; dopo?: string[] }[] = [
  {
    titolo: "Premessa",
    paragrafi: [
      "La presente informativa è resa ai sensi dell'art. 13 del Regolamento (UE) 2016/679 (\"GDPR\") a chi, in qualità di partecipante al programma Unlimited, compila la manifestazione di interesse per diventare Founding Partner di Leone Master School e prende parte al successivo percorso di selezione. Integra, per questa specifica finalità, l'informativa generale pubblicata su leonemasterschool.it.",
    ],
  },
  {
    titolo: "1. Titolare del trattamento",
    paragrafi: [
      "Il Titolare del trattamento è Leone Master School S.r.l. (\"LMS\" o \"Titolare\"), con sede legale in Via Ostiense 131, 00154 Roma (RM), P.IVA 17680571001.",
      "Contatti: e-mail info@leonemasterschool.it – PEC leonemasterschool@legalmail.it.",
    ],
  },
  {
    titolo: "2. Quali dati trattiamo",
    paragrafi: ["Trattiamo le seguenti categorie di dati personali:"],
    elenco: [
      "Dati anagrafici e di contatto: nome e cognome, numero di telefono, indirizzo e-mail, città di residenza e città in cui vorresti aprire una scuola (con provincia e regione ricavate da quest'ultima).",
      "Informazioni professionali e motivazionali che ci fornisci nel modulo: attività attuale, esperienze nella vendita, nell'impresa e nella gestione di team, disponibilità settimanale, obiettivi economici, qualità, competenze da sviluppare, motivazioni e impegni.",
      "Dichiarazioni rese nel modulo, con data e ora di accettazione.",
      "Dati relativi al percorso di selezione, a partire dalla formazione commerciale Unlimited: partecipazione alla formazione, contatti commerciali, appuntamenti e contratti conclusi, programmi venduti e incassati, valore delle vendite, compensi maturati e liquidati, storni e rettifiche, importo riconosciuto ai fini del recupero dell'investimento Unlimited, nonché valutazioni, note e stato della candidatura redatti dal personale LMS.",
      "Dati tecnici strettamente necessari al funzionamento e alla sicurezza del portale (ad esempio indirizzo IP e log di accesso), trattati per prevenire abusi.",
    ],
    dopo: [
      "Non ti chiediamo dati appartenenti a categorie particolari (ad esempio dati relativi alla salute, alle convinzioni religiose o politiche) né dati relativi a condanne penali: ti invitiamo a non inserirli nei campi a risposta libera.",
    ],
  },
  {
    titolo: "3. Finalità e basi giuridiche",
    paragrafi: ["I tuoi dati sono trattati per le seguenti finalità:"],
    elenco: [
      "Ricevere e gestire la tua manifestazione di interesse e ricontattarti in merito alla selezione. Base giuridica: esecuzione di misure precontrattuali adottate su tua richiesta (art. 6, par. 1, lett. b GDPR).",
      "Valutare la tua candidatura e seguire il tuo percorso di selezione, inclusa la verifica del requisito di recupero dell'investimento Unlimited attraverso l'attività commerciale. Base giuridica: misure precontrattuali su tua richiesta e, per i dati relativi all'attività commerciale già svolta nell'ambito del programma Unlimited, esecuzione del relativo contratto (art. 6, par. 1, lett. b GDPR).",
      "Pianificare l'apertura delle scuole e lo sviluppo della rete territoriale attraverso statistiche e mappature, anche aggregate, delle candidature. Base giuridica: legittimo interesse del Titolare all'organizzazione della propria rete (art. 6, par. 1, lett. f GDPR).",
      "Adempiere a obblighi di legge, ad esempio di natura amministrativa e fiscale. Base giuridica: obbligo legale (art. 6, par. 1, lett. c GDPR).",
      "Accertare, esercitare o difendere un diritto del Titolare. Base giuridica: legittimo interesse (art. 6, par. 1, lett. f GDPR).",
    ],
    dopo: [
      "I dati raccolti per la selezione non sono utilizzati per finalità di marketing e non sono ceduti a terzi per loro finalità autonome.",
    ],
  },
  {
    titolo: "4. Natura del conferimento",
    paragrafi: [
      "Il conferimento dei dati richiesti nel modulo è necessario per partecipare alla selezione: senza di essi non possiamo prendere in considerazione la tua candidatura. La candidatura non è vincolante, non garantisce la selezione e non assegna né riserva alcuna sede o territorio.",
    ],
  },
  {
    titolo: "5. Modalità del trattamento e decisioni",
    paragrafi: [
      "I dati sono trattati con strumenti elettronici, nel rispetto dei principi di liceità, correttezza, trasparenza e minimizzazione, e conservati su un portale ad accesso riservato al solo personale LMS autorizzato, con profili di accesso differenziati, registro delle modifiche e comunicazioni cifrate.",
      "Il portale calcola in automatico alcuni indicatori (ad esempio la percentuale di recupero dell'investimento), ma ogni valutazione e ogni decisione sulla selezione è presa da persone del team LMS: non sono adottate decisioni basate unicamente su un trattamento automatizzato ai sensi dell'art. 22 GDPR.",
    ],
  },
  {
    titolo: "6. Destinatari dei dati",
    paragrafi: ["I tuoi dati possono essere conosciuti, nei limiti delle finalità indicate, da:"],
    elenco: [
      "personale e collaboratori di LMS autorizzati al trattamento e coinvolti nella selezione, inclusi i responsabili territoriali;",
      "fornitori che trattano dati per conto di LMS in qualità di responsabili del trattamento ai sensi dell'art. 28 GDPR, tra cui i fornitori di hosting del portale (Vercel Inc.), del database (Turso), della piattaforma di formazione e degli eventuali servizi di invio e-mail;",
      "consulenti professionali (ad esempio commercialisti e legali) vincolati al segreto professionale, ove necessario;",
      "autorità pubbliche, nei casi previsti dalla legge.",
    ],
    dopo: ["I dati non sono diffusi. L'elenco aggiornato dei responsabili del trattamento può essere richiesto al Titolare."],
  },
  {
    titolo: "7. Trasferimento verso Paesi extra UE",
    paragrafi: [
      "Alcuni fornitori possono trattare dati anche al di fuori dello Spazio Economico Europeo, in particolare negli Stati Uniti. In tal caso il trasferimento avviene sulla base del Data Privacy Framework UE-USA, per i fornitori certificati, o delle Clausole Contrattuali Standard approvate dalla Commissione europea, con le eventuali misure supplementari necessarie.",
    ],
  },
  {
    titolo: "8. Periodo di conservazione",
    paragrafi: ["Conserviamo i tuoi dati per il tempo necessario alle finalità indicate:"],
    elenco: [
      "se non sei selezionato o ritiri la candidatura: fino a 24 mesi dalla conclusione della selezione, per poterti eventualmente ricontattare in successive fasi di apertura della rete, salvo tua richiesta di cancellazione anticipata;",
      "se sei selezionato: per la durata del rapporto con LMS e, successivamente, per i termini previsti dalla legge (in generale 10 anni per la documentazione contrattuale, contabile e fiscale);",
      "i dati economici relativi all'attività commerciale Unlimited: per i termini previsti dalla normativa contabile e fiscale.",
    ],
    dopo: ["Decorsi tali termini i dati sono cancellati o resi anonimi."],
  },
  {
    titolo: "9. I tuoi diritti",
    paragrafi: [
      "Puoi esercitare in qualsiasi momento i diritti previsti dagli artt. 15–22 GDPR: accesso, rettifica, cancellazione, limitazione del trattamento, portabilità e opposizione al trattamento basato sul legittimo interesse. Puoi inoltre ritirare in qualsiasi momento la tua candidatura.",
      "Per esercitare i tuoi diritti scrivi a info@leonemasterschool.it: ti risponderemo senza ingiustificato ritardo e comunque entro 30 giorni.",
      "Hai inoltre il diritto di proporre reclamo al Garante per la protezione dei dati personali (www.garanteprivacy.it).",
    ],
  },
  {
    titolo: "10. Aggiornamenti",
    paragrafi: [
      "La presente informativa può essere aggiornata. La versione in vigore è sempre consultabile su questa pagina; la versione accettata al momento dell'invio della candidatura resta registrata insieme alla candidatura stessa.",
    ],
  },
];

export const NOTE_CONSULENTE = [
  "Basi giuridiche: verificare la scelta dell'art. 6.1.b (misure precontrattuali) per la candidatura e per i dati dell'attività commerciale Unlimited, rispetto all'alternativa del legittimo interesse con relativo bilanciamento (LIA).",
  "Dati economici da gennaio 2027: confermare che i dati su vendite e compensi provengano dal contratto Unlimited già in essere e che l'informativa di quel contratto ne preveda l'uso per la selezione; altrimenti integrare.",
  "Responsabili del trattamento: sottoscrivere/verificare i DPA con Vercel Inc. (hosting), Turso (database) ed eventuale fornitore e-mail (es. Resend); indicare la piattaforma LearnWorlds se i dati della formazione verranno importati da lì.",
  "Localizzazione dei dati: si consiglia di impostare in Vercel la regione di esecuzione in UE (es. Francoforte) e di creare il database Turso in una regione UE, riducendo i trasferimenti extra SEE.",
  "Tempi di conservazione: confermare i 24 mesi per i non selezionati.",
  "Valutare se la selezione con punteggi e note costituisca profilazione da menzionare espressamente; il portale non prende decisioni automatizzate.",
  "Verificare la coerenza con il regolamento della selezione e con i futuri contratti Founding Partner (e con la normativa sull'affiliazione commerciale, L. 129/2004).",
];
