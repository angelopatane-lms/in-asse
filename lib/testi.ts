// Testi approvati da Leonardo Leone. Non modificare senza approvazione.

export const TITOLO_MODULO = "LMS FOUNDING PARTNER – Manifestazione di interesse";

// Scadenza: 30 dicembre 2026, fine giornata (ora di Roma, UTC+1 in inverno).
export const SCADENZA_ISO = "2026-12-30T23:59:59+01:00";
export const SCADENZA_TESTO = "30 dicembre 2026";

export const INTRODUZIONE = [
  "Hai fatto accesso al programma Unlimited, che ti permette, per tutta la vita, di non mettere più limiti alla tua conoscenza e ai risultati che vuoi raggiungere.",
  "Ora hai anche la possibilità di candidarti come Founding Partner per aprire e gestire una scuola a marchio Leone Master School in Italia.",
  "Da gennaio partirà la formazione commerciale di tre mesi per tutti gli Unlimited, durante la quale imparerai a gestire meglio la tua comunicazione e a essere più efficace nel proporre i programmi di fascia alta per recuperare il tuo investimento Unlimited.",
  "Una volta recuperato il tuo investimento, potrai accedere alla fase successiva di selezione per aprire una scuola.",
  "Questo modulo è il primo passo. Per proseguire nella selezione dovrai dimostrare di essere in linea con i nostri valori. Se non sarai in grado di recuperare il tuo investimento attraverso l'attività commerciale, non accederai alla fase successiva della selezione.",
  "La candidatura non è vincolante, non garantisce di essere selezionati e non assegna né riserva una sede o un territorio.",
  "Le domande qui sotto ci aiutano a capire perché vuoi farlo e se possiamo fare insieme un percorso che migliori la tua vita aiutando altre persone a migliorare la loro.",
];

export type TipoDomanda = "breve" | "email" | "telefono" | "citta" | "aperta" | "scelta";

export interface Domanda {
  campo: string;
  numero: number;
  testo: string;
  tipo: TipoDomanda;
  opzioni?: string[];
  aiuto?: string;
}

export const ORE_SETTIMANA = [
  "Meno di 5 ore.",
  "Da 5 a 10 ore.",
  "Da 11 a 20 ore.",
  "Da 21 a 30 ore.",
  "Oltre 30 ore.",
  "Sono disposto a dedicarmi a tempo pieno.",
];

// Valore centrale stimato di ogni fascia, usato solo per la media in dashboard.
export const ORE_STIMA: Record<string, number> = {
  "Meno di 5 ore.": 2.5,
  "Da 5 a 10 ore.": 7.5,
  "Da 11 a 20 ore.": 15.5,
  "Da 21 a 30 ore.": 25.5,
  "Oltre 30 ore.": 35,
  "Sono disposto a dedicarmi a tempo pieno.": 40,
};

export const SEZIONI: { titolo: string; domande: Domanda[] }[] = [
  {
    titolo: "Sezione 1 – Anagrafica e territorio",
    domande: [
      { campo: "nome", numero: 1, testo: "Nome e cognome", tipo: "breve" },
      { campo: "telefono", numero: 2, testo: "Numero di telefono", tipo: "telefono" },
      { campo: "email", numero: 3, testo: "Email", tipo: "email", aiuto: "Usa l'email con cui sei iscritto al tuo programma Leone Master School." },
      { campo: "citta_residenza", numero: 4, testo: "In quale città vivi?", tipo: "citta" },
      { campo: "citta_desiderata", numero: 5, testo: "In quale città vorresti aprire una Leone Master School?", tipo: "citta" },
    ],
  },
  {
    titolo: "Sezione 2 – Esperienza professionale",
    domande: [
      { campo: "professione", numero: 6, testo: "Di cosa ti occupi attualmente?", tipo: "aperta" },
      { campo: "motivazione", numero: 7, testo: "Perché vuoi diventare titolare di una Leone Master School?", tipo: "aperta" },
      { campo: "esp_vendita", numero: 8, testo: "Quali esperienze hai avuto nella vendita?", tipo: "aperta" },
      { campo: "esp_impresa", numero: 9, testo: "Hai mai gestito un'attività imprenditoriale? Se sì, quale?", tipo: "aperta" },
      { campo: "esp_team", numero: 10, testo: "Hai mai gestito un team di persone? Quante?", tipo: "aperta" },
    ],
  },
  {
    titolo: "Sezione 3 – Ambizioni, competenze e disponibilità",
    domande: [
      { campo: "ore_settimana", numero: 11, testo: "Quante ore alla settimana sei disposto a dedicare alla formazione e all'attività commerciale?", tipo: "scelta", opzioni: ORE_SETTIMANA },
      { campo: "obiettivo_economico", numero: 12, testo: "Quale risultato economico vorresti raggiungere nei prossimi tre anni?", tipo: "aperta" },
      { campo: "qualita", numero: 13, testo: "Quali ritieni siano le tue tre principali qualità?", tipo: "aperta" },
      { campo: "competenze", numero: 14, testo: "Quali competenze ritieni di dover ancora sviluppare?", tipo: "aperta" },
      { campo: "perche_te", numero: 15, testo: "Perché dovremmo scegliere proprio te per rappresentare Leone Master School nel tuo territorio?", tipo: "aperta" },
      { campo: "impegno_tre_mesi", numero: 16, testo: "Cosa sei concretamente disposto a fare nei prossimi tre mesi per dimostrare di essere la persona giusta?", tipo: "aperta" },
    ],
  },
];

export const DOMANDE: Domanda[] = SEZIONI.flatMap((s) => s.domande);

export const DICHIARAZIONI = [
  { campo: "dich_recupero", testo: "Sono consapevole che il recupero del mio investimento attraverso l'attività commerciale è un requisito necessario per accedere alla fase successiva della selezione." },
  { campo: "dich_selezione", testo: "Sono consapevole che la selezione avverrà sulla base delle mie azioni, delle mie competenze, dei risultati ottenuti e della coerenza con i valori LMS." },
  { campo: "dich_territorio", testo: "Sono consapevole che questa candidatura non garantisce l'apertura di una scuola e non mi riserva alcun territorio." },
  { campo: "dich_privacy", testo: "Dichiaro di aver preso visione dell'informativa sul trattamento dei dati personali." },
];

export const CHIUSURA = "TI SELEZIONERÒ PER LE TUE AZIONI, NON PER LE TUE PAROLE.";
export const FIRMA = "Leonardo Leone";

export const CONFERMA = [
  "Abbiamo ricevuto la tua manifestazione di interesse per diventare Founding Partner di Leone Master School.",
  "Hai compiuto il primo passo.",
  "Da gennaio inizierà il percorso di formazione commerciale Unlimited. Saranno le tue azioni, il tuo impegno e i tuoi risultati a determinare la possibilità di accedere alle successive fasi di selezione.",
  "Insieme possiamo migliorare la nostra vita aiutando altre persone a migliorare la loro.",
];

export const STATI_CANDIDATURA = [
  "Candidatura ricevuta",
  "Da contattare",
  "Contattato",
  "In formazione",
  "In attività commerciale",
  "Requisito economico raggiunto",
  "Ammesso alla challenge",
  "In valutazione",
  "Selezionato",
  "Non selezionato",
  "Ritirato",
];

export const VALUTAZIONI_ESPERIENZA = ["Da valutare", "Sì", "No"];

export function messaggioUnlimited(link: string) {
  return `VUOI DIVENTARE FOUNDING PARTNER DI LEONE MASTER SCHOOL?

Come ti ho anticipato durante ICMD, aver scelto Unlimited ti dà anche la possibilità di candidarti per aprire e gestire una scuola Leone Master School nel tuo territorio.

Da gennaio inizieremo insieme un percorso di formazione commerciale di tre mesi, durante il quale acquisirai competenze che ti aiuteranno a recuperare il tuo investimento e che saranno fondamentali per il tuo futuro imprenditoriale.

Se vuoi diventare parte attiva di questo grande progetto, compila la manifestazione di interesse entro il ${SCADENZA_TESTO.replace(" 2026", "")}.

${link}

Ricorda: ti selezionerò per le tue azioni, non per le tue parole.

Insieme possiamo migliorare la nostra vita aiutando migliaia di persone a migliorare la loro.

Leonardo Leone`;
}
