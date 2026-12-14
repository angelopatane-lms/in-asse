// Check-up aziendale con domande per settore. Comune: inizio (azienda, obiettivi, numeri) e fine (cassa, controllo, chiusura).
// Ogni settore ha 5 sezioni: ricavi, prezzi, costi variabili, costi fissi, personale.
const NUM="Scrivi il numero, oppure «non lo so».";
const EUR="In euro. Scrivi il numero, oppure «non lo so».";
const PF="In percentuale sul fatturato. "+NUM;
const DOC="Se sì, mandalo al tuo coach per email o WhatsApp dopo aver inviato il questionario.";
const T=(t,o={})=>({k:"testo",t,...o}),A=(t,o={})=>({k:"para",t,...o}),M=(t,c,o={})=>({k:"scelta",t,c,...o}),C=(t,c,o={})=>({k:"multi",t,c,...o}),SC=(t,a,b,o={})=>({k:"scala",t,a,b,...o});
const SINO=["Sì","No"];
const ULTIMO_AUMENTO=M("Quando avete aumentato i prezzi l'ultima volta?",["Negli ultimi 12 mesi","1–2 anni fa","Più di 2 anni fa","Mai"]);
const COME_PREZZI=M("Come decidete i prezzi?",["Costi più un ricarico","Guardiamo la concorrenza","In base al valore per il cliente","A sensazione"]);
const FORNITORI=[M("Quando avete rinegoziato l'ultima volta con i fornitori principali?",["Nell'ultimo anno","1–3 anni fa","Mai"]),M("Per gli acquisti principali confrontate più fornitori?",["Sempre","A volte","No, sempre gli stessi"])];
const FISSI=(affitto="Affitto e spese della sede al mese",extra=[])=>[
 T("Costi fissi totali al mese (personale escluso)",{h:EUR}),T(affitto,{h:EUR}),T("Energia e utenze al mese",{h:EUR}),
 T("Leasing, noleggi e rate di attrezzature o mezzi al mese",{h:EUR}),T("Commercialista, consulenti e servizi esterni al mese",{h:EUR}),
 T("Software, abbonamenti e telefonia al mese",{h:EUR}),T("Marketing e pubblicità al mese",{h:EUR}),T("Assicurazioni al mese",{h:EUR}),...extra,
 A("Quali costi sono aumentati di più negli ultimi 2 anni?"),A("Ci sono costi che pagate per abitudine e che non portano risultati?")];
const PERS=(divisione,produttivita)=>[
 T("Costo totale del personale in un anno (stipendi, contributi, TFR)",{h:EUR}),A(divisione),
 T("Quante ore lavorate in totale a settimana, sommando tutte le persone?",{h:"Esempio: 20 persone × 40 ore = 800. Scrivi il numero, oppure «non lo so»."}),
 T("Costo degli straordinari in un anno",{h:EUR}),T("Costo di collaboratori esterni, stagionali, interinali o partite IVA in un anno",{h:EUR}),
 M("Negli ultimi 2 anni il costo del personale è cresciuto più del fatturato?",["Sì","No","Non lo so"]),...produttivita,
 M("Qualcuno ha premi o compensi legati ai risultati?",["Sì, legati al margine o all'utile","Sì, legati al fatturato","No"]),
 A("Ci sono ruoli, turni o reparti che costano più di quanto rendono?")];
const S=(t,d,q)=>({t,d,q});

const SETTORI=[
{nome:"Ristorazione (ristorante, pizzeria, bar, locale)",sezioni:[
 S("Vendite e clienti","Coperti, scontrino e da dove arriva il fatturato.",[
  T("Quanti posti a sedere avete?",{h:NUM}),T("Quanti giorni all'anno siete aperti?",{h:NUM}),
  M("Quali servizi fate?",["Solo pranzo","Solo cena","Pranzo e cena","Tutto il giorno"]),
  T("Quanti coperti fate in media a settimana?",{h:NUM}),T("Scontrino medio a persona",{h:EUR}),
  T("Quanto pesano le bevande sul fatturato (%)?",{h:NUM}),
  T("Quanto pesano asporto e consegna a domicilio sul fatturato (%)?",{h:NUM}),
  M("Usate piattaforme di consegna (Glovo, Deliveroo, Just Eat…)?",["Sì","No"]),T("Se sì: quanto pagate di commissioni, in % sull'ordinato?",{h:NUM}),
  A("Quali sono i giorni e le fasce orarie più forti e più deboli?"),
  M("Il calo o la crescita del fatturato è dovuto a…",["Meno coperti","Scontrino più basso","Entrambi","Non lo so","Il fatturato non è calato"])]),
 S("Menù e prezzi","Cosa vendete e quanto guadagnate su ogni piatto.",[
  T("Quante voci ha il menù?",{h:NUM}),ULTIMO_AUMENTO,COME_PREZZI,
  M("Avete le schede ricetta con il costo di ogni piatto?",["Sì, per tutti","Solo per alcuni","No"]),
  A("Quali sono i 5 piatti o prodotti più venduti?"),A("Su quali piatti guadagnate di più e su quali di meno?"),
  M("Fate menù fissi, promozioni o convenzioni?",["Sì, spesso","Ogni tanto","No"]),T("Sconti e omaggi sul fatturato (%)",{h:NUM})]),
 S("Food e bevande","Il costo di quello che servite.",[
  T("Food cost: costo del cibo sul fatturato del cibo (%)",{h:NUM}),T("Beverage cost: costo delle bevande sul fatturato delle bevande (%)",{h:NUM}),
  M("Come calcolate il food cost?",["Sugli acquisti","Sui consumi, con l'inventario","Non lo calcoliamo"]),
  M("Ogni quanto fate l'inventario?",["Ogni settimana","Ogni mese","Raramente","Mai"]),
  SC("Quanto pesano sprechi, avanzi e prodotti buttati?","Per niente","Moltissimo"),
  T("Imballi e contenitori per asporto al mese",{h:EUR}),...FORNITORI]),
 S("I costi fissi","I costi che pagate anche a locale vuoto.",FISSI("Affitto del locale al mese",[T("Manutenzioni di cucina e attrezzature in un anno",{h:EUR})])),
 S("Il costo del personale","Quanto costano le persone e quanto rendono.",PERS("Come sono divise le persone? Quante in sala, quante in cucina, quante in pizzeria o al banco, quante in ufficio",[
  M("I turni sono organizzati sui coperti previsti per giorno e fascia oraria?",["Sì","Più o meno","No, sono sempre uguali"]),
  T("Fatturato per ora lavorata (se lo sapete)",{h:EUR})]))]},
{nome:"Negozio o commercio al dettaglio",sezioni:[
 S("Vendite e clienti","Ingressi, scontrini e da dove arriva il fatturato.",[
  T("Quanti punti vendita avete?",{h:NUM}),T("Superficie di vendita totale (mq)",{h:NUM}),
  T("Quanti scontrini fate in media a settimana?",{h:NUM}),T("Scontrino medio",{h:EUR}),
  T("Su 100 persone che entrano, quante comprano?",{h:NUM}),
  T("Quanto pesa la vendita online sul fatturato (%)?",{h:NUM}),
  A("Quali sono le 5 categorie di prodotto più vendute e quanto pesano?"),
  M("Avete una carta fedeltà o un elenco clienti che usate?",["Sì e la usiamo","Sì ma non la usiamo","No"]),
  M("Il calo o la crescita del fatturato è dovuto a…",["Meno clienti","Scontrino più basso","Entrambi","Non lo so","Il fatturato non è calato"])]),
 S("Ricarichi e prezzi","Quanto guadagnate su quello che vendete.",[
  T("Ricarico medio sul prezzo d'acquisto (%)",{h:NUM}),ULTIMO_AUMENTO,COME_PREZZI,
  A("Su quali categorie guadagnate di più e su quali di meno?"),
  T("Quanta parte del fatturato fate in saldi e promozioni (%)?",{h:NUM}),T("Sconto medio (%)",{h:NUM}),
  M("Chi può fare sconti alla cassa?",["Solo io","I commessi, entro un limite","Chiunque, senza limiti"])]),
 S("Merce e magazzino","Il costo della merce e quanto resta ferma.",[
  T("Costo della merce venduta sul fatturato (%)",{h:NUM}),T("Valore del magazzino oggi",{h:EUR}),
  T("In quanti mesi vendete tutto il magazzino, più o meno?",{h:NUM}),
  T("Merce invenduta, scaduta o fuori stagione in un anno",{h:EUR}),
  T("Furti, ammanchi e rotture in un anno",{h:EUR}),
  M("Sapete quali articoli non si vendono da più di 6 mesi?",["Sì","Più o meno","No"]),...FORNITORI]),
 S("I costi fissi","I costi che pagate anche se non vendete nulla.",FISSI("Affitto dei negozi al mese")),
 S("Il costo del personale","Quanto costano le persone e quanto rendono.",PERS("Come sono divise le persone? Quante in negozio, quante in magazzino, quante in ufficio",[
  M("Gli orari del personale seguono gli ingressi dei clienti?",["Sì","Più o meno","No"]),
  T("Fatturato per commesso all'anno (se lo sapete)",{h:EUR})]))]},
{nome:"E-commerce o vendita online",sezioni:[
 S("Vendite e clienti","Visite, ordini e clienti.",[
  T("Visite al sito al mese",{h:NUM}),T("Su 100 visite al sito, quante diventano ordini?",{h:NUM}),T("Valore medio di un ordine",{h:EUR}),
  T("Ordini al mese",{h:NUM}),T("Che percentuale degli ordini arriva da clienti che hanno già comprato?",{h:NUM}),
  T("Quanto pesano i marketplace (Amazon, eBay, Zalando…) sul fatturato (%)?",{h:NUM}),
  C("Da dove arrivano le visite?",["Google (ricerca)","Pubblicità Google","Pubblicità Meta (Facebook, Instagram)","TikTok","Email e newsletter","Influencer","Marketplace","Diretto"]),
  A("Quali sono i 5 prodotti più venduti e quanto pesano?")]),
 S("Prezzi e pubblicità","Quanto costa vendere.",[
  ULTIMO_AUMENTO,COME_PREZZI,T("Spesa in pubblicità al mese",{h:EUR}),
  T("Per ogni euro di pubblicità, quanti euro di vendite (ROAS)?",{h:NUM}),
  T("Quanto vi costa acquisire un nuovo cliente?",{h:EUR}),
  T("Codici sconto e promozioni sul fatturato (%)",{h:NUM}),
  A("Su quali prodotti guadagnate di più e su quali di meno, dopo pubblicità e spedizione?")]),
 S("Costi per ordine","Quello che spendete per ogni ordine.",[
  T("Costo del prodotto sul prezzo di vendita (%)",{h:NUM}),T("Costo medio di spedizione per ordine",{h:EUR}),
  M("La spedizione la paga…",["Il cliente","Noi","Gratis sopra una soglia"]),
  T("Imballo e preparazione per ordine",{h:EUR}),T("Commissioni di pagamento e marketplace (%)",{h:NUM}),
  T("Resi: su 100 ordini quanti tornano?",{h:NUM}),T("Valore del magazzino oggi",{h:EUR}),
  T("Merce ferma da più di 6 mesi",{h:EUR}),...FORNITORI]),
 S("I costi fissi","I costi che pagate anche se non vendete nulla.",FISSI("Magazzino e uffici al mese",[T("Piattaforma del sito, app e plugin al mese",{h:EUR})])),
 S("Il costo del personale","Quanto costano le persone e quanto rendono.",PERS("Come sono divise le persone? Quante in magazzino e spedizioni, quante nel servizio clienti, quante in marketing, quante in ufficio",[
  T("Ordini evasi per persona di magazzino al giorno",{h:NUM})]))]},
{nome:"Servizi alle aziende (agenzia, consulenza, software, studio professionale)",sezioni:[
 S("Ricavi e clienti","Chi vi paga e come.",[
  T("Quanti clienti attivi avete?",{h:NUM}),M("Quanto pesa il cliente più grande sul fatturato?",["Meno del 10%","10–20%","20–40%","Più del 40%"]),
  T("Quanto pesano i primi 5 clienti sul fatturato (%)?",{h:NUM}),
  T("Quanto fatturato è ricorrente (canoni, abbonamenti, contratti annuali) (%)?",{h:NUM}),
  T("Quanti clienti perdete in un anno?",{h:NUM}),
  C("Da dove arrivano i nuovi clienti?",["Passaparola","Clienti che tornano","LinkedIn","Pubblicità online","Sito e Google","Eventi e fiere","Contatto diretto","Partner","Gare e bandi"]),
  T("Su 100 preventivi, quanti diventano contratti?",{h:NUM}),A("Quali sono i 3–5 servizi principali e quanto pesano?")]),
 S("Tariffe e preventivi","Come fate pagare il vostro tempo.",[
  M("Come fate pagare?",["A ore o giornate","A progetto, prezzo fisso","Canone mensile","Un mix"]),
  T("Tariffa oraria o giornaliera media",{h:EUR}),ULTIMO_AUMENTO,
  M("Prima del preventivo stimate le ore necessarie?",["Sempre","A occhio","No"]),
  SC("Quanto spesso un progetto richiede più ore del previsto?","Mai","Quasi sempre"),
  M("Le richieste extra del cliente vengono fatturate?",["Sempre","A volte","Quasi mai"]),
  T("Sconto medio sui preventivi (%)",{h:NUM})]),
 S("Costi diretti","I costi che dipendono dai progetti.",[
  T("Fornitori e collaboratori esterni sui progetti (%)",{h:PF}),T("Licenze, strumenti o materiali rivenduti ai clienti (%)",{h:PF}),
  T("Provvigioni a commerciali o segnalatori (%)",{h:PF}),T("Trasferte e viaggi in un anno",{h:EUR}),
  M("Sapete quanto guadagnate su ogni progetto o cliente a fine lavoro?",["Sì, sempre","Solo per alcuni","No"]),
  A("Ci sono clienti o progetti su cui pensate di perdere soldi? Perché li tenete?")]),
 S("I costi fissi","I costi che pagate anche senza clienti.",FISSI("Affitto degli uffici al mese")),
 S("Il costo del personale","Il vostro costo principale: le ore.",PERS("Come sono divise le persone? Quante lavorano sui progetti dei clienti, quante nelle vendite, quante in amministrazione",[
  M("Registrate le ore lavorate per cliente o progetto?",["Sì, tutti","Solo alcuni","No"]),
  T("Su 100 ore pagate, quante sono fatturate ai clienti?",{h:NUM})]))]},
{nome:"Servizi alla persona (estetica, parrucchiere, palestra, studio medico o dentistico)",sezioni:[
 S("Clienti e agenda","Appuntamenti, clienti e da dove arriva il fatturato.",[
  T("Quante postazioni, cabine o poltrone avete?",{h:NUM}),T("Appuntamenti o ingressi a settimana",{h:NUM}),
  T("Su 100 posti disponibili in agenda, quanti sono occupati?",{h:NUM}),T("Spesa media per visita",{h:EUR}),
  T("Clienti attivi (venuti almeno una volta negli ultimi 12 mesi)",{h:NUM}),
  T("Su 100 nuovi clienti, quanti tornano?",{h:NUM}),T("Quanto pesano abbonamenti e pacchetti sul fatturato (%)?",{h:NUM}),
  T("Quanto pesa la vendita di prodotti sul fatturato (%)?",{h:NUM}),T("Appuntamenti saltati senza preavviso (%)",{h:NUM}),
  C("Da dove arrivano i nuovi clienti?",["Passaparola","Social","Pubblicità online","Google e Maps","Convenzioni","Portali di prenotazione"])]),
 S("Listino e prezzi","Quanto fate pagare e quanto guadagnate.",[
  ULTIMO_AUMENTO,COME_PREZZI,A("Quali sono i 5 trattamenti o servizi più richiesti?"),
  A("Su quali servizi guadagnate di più e su quali di meno?"),T("Sconti, omaggi e promozioni sul fatturato (%)",{h:NUM})]),
 S("Costi variabili","Prodotti e materiali usati per ogni servizio.",[
  T("Prodotti e materiali consumati per i servizi (%)",{h:PF}),T("Costo dei prodotti rivenduti sul loro prezzo di vendita (%)",{h:NUM}),
  T("Laboratori o fornitori esterni (es. odontotecnico) (%)",{h:PF}),T("Commissioni di portali e pagamenti (%)",{h:PF}),...FORNITORI]),
 S("I costi fissi","I costi che pagate anche con l'agenda vuota.",FISSI("Affitto del locale al mese")),
 S("Il costo del personale","Quanto costano le persone e quanto rendono.",PERS("Come sono divise le persone? Quante lavorano sui clienti, quante alla reception, quante in ufficio",[
  M("Gli operatori hanno una parte di compenso legata a quanto fatturano?",["Sì","No"]),
  T("Fatturato medio per operatore all'anno",{h:EUR})]))]},
{nome:"Edilizia, impianti, installazioni",sezioni:[
 S("Commesse e clienti","Lavori, preventivi e clienti.",[
  T("Quante commesse fate in un anno?",{h:NUM}),T("Valore medio di una commessa",{h:EUR}),
  M("I vostri clienti sono soprattutto…",["Privati","Imprese","Pubblica amministrazione","Altre imprese edili (subappalto)"]),
  T("Su 100 preventivi, quanti diventano lavori?",{h:NUM}),T("Valore dei lavori già acquisiti e ancora da fare (portafoglio ordini)",{h:EUR}),
  T("Quanto pesa il lavoro da bonus o incentivi statali sul fatturato (%)?",{h:NUM}),
  M("Quanto pesa il cliente più grande sul fatturato?",["Meno del 10%","10–20%","20–40%","Più del 40%"])]),
 S("Preventivi e margini di commessa","Il punto dove di solito si perde l'utile.",[
  M("Come fate i preventivi?",["Computo metrico con prezzi aggiornati","Prezzario e ricarico","A corpo, a esperienza"]),
  M("A fine lavoro confrontate i costi reali con il preventivo?",["Sempre","A volte","Mai"]),
  SC("Quanto spesso una commessa costa più del previsto?","Mai","Quasi sempre"),
  T("Di quanto sforate in media (%)?",{h:NUM}),
  M("Le varianti richieste dal cliente vengono pagate?",["Sempre","A volte","Quasi mai"]),
  ULTIMO_AUMENTO,A("Su quali tipi di lavoro guadagnate di più e su quali di meno?")]),
 S("Costi di cantiere","Materiali, subappalti e mezzi.",[
  T("Materiali sul fatturato (%)",{h:NUM}),T("Subappalti sul fatturato (%)",{h:NUM}),T("Noleggi a giornata per i cantieri (gru, ponteggi, mezzi) sul fatturato (%)",{h:"Solo i noleggi legati ai singoli lavori: i leasing e le rate fisse li chiediamo dopo. "+NUM}),
  T("Carburante e trasferte in un anno",{h:EUR}),SC("Quanto pesano sprechi, materiale avanzato e lavori da rifare?","Per niente","Moltissimo"),
  M("Le ore di ogni operaio sono registrate per cantiere?",["Sì","In parte","No"]),...FORNITORI]),
 S("I costi fissi","I costi che pagate anche senza cantieri.",FISSI("Affitto di sede e magazzino al mese",[T("Manutenzione dei mezzi aziendali al mese",{h:"Rate e assicurazioni escluse: le chiediamo a parte. "+EUR})])),
 S("Il costo del personale","Quanto costano le persone e quanto rendono.",PERS("Come sono divise le persone? Quanti operai, quanti capisquadra, quanti tecnici e impiegati",[
  T("Su 100 ore pagate agli operai, quante sono lavorate in cantiere?",{h:NUM}),
  A("Quanto tempo si perde in spostamenti, attese e materiale mancante?")]))]},
{nome:"Produzione e manifattura",sezioni:[
 S("Vendite e clienti","Cosa producete e per chi.",[
  A("Quali sono le 3–5 linee di prodotto principali e quanto pesano?"),T("Quanti clienti attivi avete?",{h:NUM}),
  M("Quanto pesa il cliente più grande sul fatturato?",["Meno del 10%","10–20%","20–40%","Più del 40%"]),
  T("Quanto pesano i primi 5 clienti sul fatturato (%)?",{h:NUM}),
  M("Producete soprattutto…",["Su commessa, su misura","A catalogo, a magazzino","Per conto terzi","Un mix"]),
  T("Quanto pesa l'export sul fatturato (%)?",{h:NUM}),M("Avete agenti o rivenditori?",SINO),
  T("Su 100 offerte, quante diventano ordini?",{h:NUM})]),
 S("Prezzi e costi di prodotto","Quanto costa davvero ogni prodotto.",[
  M("Avete la distinta base e il ciclo di lavoro con il costo di ogni prodotto?",["Sì, aggiornati","Sì, ma vecchi","No"]),
  M("Il costo orario di reparti e macchine è calcolato?",["Sì","Più o meno","No"]),
  ULTIMO_AUMENTO,COME_PREZZI,M("Avete listini o contratti a prezzo bloccato?",["Sì","No"]),
  T("Sconto medio (%)",{h:NUM}),A("Su quali prodotti o clienti guadagnate di più e su quali di meno?")]),
 S("Materiali e produzione","I costi che crescono con quello che producete.",[
  T("Materie prime e componenti sul fatturato (%)",{h:NUM}),T("Lavorazioni esterne sul fatturato (%)",{h:NUM}),
  T("Energia per la produzione in un anno",{h:EUR}),T("Provvigioni ad agenti (%)",{h:PF}),T("Trasporti e imballi (%)",{h:PF}),
  T("Scarti e rilavorazioni (%)",{h:NUM}),T("Su 100 ore disponibili, quante ore lavorano davvero le macchine principali?",{h:NUM}),
  T("Valore del magazzino (materie prime, semilavorati, finiti)",{h:EUR}),...FORNITORI]),
 S("I costi fissi","I costi che pagate anche se le macchine sono ferme.",FISSI("Affitto del capannone al mese",[T("Manutenzione di impianti e macchine in un anno",{h:EUR})])),
 S("Il costo del personale","Quanto costano le persone e quanto rendono.",PERS("Come sono divise le persone? Quante in produzione, quante in magazzino e logistica, quante in ufficio tecnico, vendite e amministrazione",[
  M("Misurate i pezzi prodotti per ora o l'efficienza dei reparti?",["Sì","Ogni tanto","No"]),
  T("Su 100 ore pagate in produzione, quante sono produttive?",{h:NUM})]))]},
{nome:"Commercio all'ingrosso e distribuzione",sezioni:[
 S("Vendite e clienti","Chi compra e quanto.",[
  T("Quanti clienti attivi avete?",{h:NUM}),M("Quanto pesa il cliente più grande sul fatturato?",["Meno del 10%","10–20%","20–40%","Più del 40%"]),
  T("Quanto pesano i primi 10 clienti sul fatturato (%)?",{h:NUM}),T("Valore medio di un ordine",{h:EUR}),
  T("Quanti articoli avete a catalogo?",{h:NUM}),T("Quanti articoli fanno l'80% del fatturato?",{h:NUM}),
  M("Chi vende?",["Agenti","Venditori interni","Online o portale B2B","Un mix"])]),
 S("Ricarichi e prezzi","Quanto resta su ogni vendita.",[
  T("Ricarico medio (%)",{h:NUM}),ULTIMO_AUMENTO,COME_PREZZI,T("Sconto medio ai clienti (%)",{h:NUM}),
  M("Chi può fare sconti?",["Solo io","Agenti e venditori, entro un limite","Chiunque, senza limiti"]),
  T("Premi e contributi dai fornitori in un anno",{h:EUR}),A("Su quali articoli o clienti guadagnate di più e su quali di meno?")]),
 S("Merce, logistica e vendita","I costi che crescono con il venduto.",[
  T("Costo della merce sul fatturato (%)",{h:NUM}),T("Provvigioni agli agenti (%)",{h:PF}),T("Trasporti e consegne (%)",{h:PF}),
  T("Valore del magazzino oggi",{h:EUR}),T("In quanti mesi ruota il magazzino?",{h:NUM}),
  T("Merce ferma da più di 6 mesi",{h:EUR}),T("Crediti non pagati (insoluti) in un anno",{h:EUR}),...FORNITORI]),
 S("I costi fissi","I costi che pagate anche se non vendete.",FISSI("Affitto di magazzino e uffici al mese",[T("Mezzi di consegna: carburante e manutenzione al mese",{h:"Rate e assicurazioni escluse: le chiediamo a parte. "+EUR})])),
 S("Il costo del personale","Quanto costano le persone e quanto rendono.",PERS("Come sono divise le persone? Quante in magazzino, quante autisti, quante vendite, quante in ufficio",[
  T("Righe d'ordine preparate per persona di magazzino al giorno",{h:NUM})]))]},
{nome:"Hotel, B&B e turismo",sezioni:[
 S("Camere e ospiti","Occupazione, prezzi e canali.",[
  T("Quante camere avete?",{h:NUM}),T("Quanti giorni all'anno siete aperti?",{h:NUM}),
  T("Occupazione media delle camere (%)",{h:NUM}),T("Prezzo medio a camera a notte",{h:EUR}),
  T("Quanto pesano le prenotazioni dirette (sito, telefono) (%)?",{h:NUM}),
  T("Commissioni medie delle OTA (Booking, Expedia…) (%)",{h:NUM}),
  T("Quanto pesano ristorante, bar e servizi extra sul fatturato (%)?",{h:NUM}),
  T("Durata media del soggiorno (notti)",{h:NUM}),A("Quali sono i mesi forti e i mesi vuoti?")]),
 S("Prezzi","Come decidete le tariffe.",[
  M("Le tariffe cambiano in base alla domanda?",["Sì, ogni giorno","Per stagione","No, sono fisse"]),
  M("Usate un software di revenue management?",SINO),COME_PREZZI,
  T("Sconti, convenzioni e gratuità sul fatturato (%)",{h:NUM})]),
 S("Costi variabili","I costi che crescono con gli ospiti.",[
  T("Lavanderia e biancheria in un anno",{h:EUR}),T("Colazioni e cortesie per notte venduta",{h:EUR}),
  T("Food e beverage del ristorante sul suo fatturato (%)",{h:NUM}),T("Commissioni di OTA e pagamenti in un anno",{h:EUR}),...FORNITORI]),
 S("I costi fissi","I costi che pagate anche con le camere vuote.",FISSI("Affitto della struttura al mese",[T("Manutenzioni e ristrutturazioni in un anno",{h:EUR})])),
 S("Il costo del personale","Quanto costano le persone e quanto rendono.",PERS("Come sono divise le persone? Quante al ricevimento, quante ai piani, quante in cucina e sala, quante in manutenzione",[
  M("Il personale segue l'occupazione prevista?",["Sì","Più o meno","No, è sempre uguale"]),
  T("Costo del personale per camera occupata",{h:EUR})]))]},
{nome:"Altro",sezioni:[
 S("I ricavi","Da dove arriva il fatturato.",[
  A("Quali sono i 3–5 prodotti o servizi principali e quanto pesano sul fatturato, più o meno?"),T("Quanti clienti attivi avete in un anno?",{h:NUM}),
  M("Quanto pesa il cliente più grande sul fatturato?",["Meno del 10%","10–20%","20–40%","Più del 40%"]),
  T("Valore medio di una vendita",{h:EUR}),T("Che percentuale del fatturato arriva da clienti che riacquistano?",{h:NUM}),
  M("Il fatturato è stagionale?",["No, è costante","Un po'","Molto"]),
  C("Da dove arrivano i nuovi clienti?",["Passaparola","Clienti che tornano","Social","Pubblicità online","Sito e Google","Agenti o rivenditori","Fiere ed eventi","Contatto diretto","Gare e bandi"])]),
 S("Prezzi e sconti","Come si decide quanto far pagare.",[
  ULTIMO_AUMENTO,COME_PREZZI,M("Prima di fare un preventivo calcolate i costi?",["Sempre, con un calcolo preciso","A occhio","No"]),
  T("Sconto medio concesso (%)",{h:NUM}),M("Gli obiettivi di chi vende sono sul fatturato o sul margine?",["Sul fatturato","Sul margine","Su tutti e due","Non ci sono obiettivi"])]),
 S("I costi variabili","I costi che crescono con le vendite.",[
  T("Materie prime o merce acquistata",{h:PF}),T("Lavorazioni esterne e subappalti",{h:PF}),T("Provvigioni",{h:PF}),T("Trasporti e imballi",{h:PF}),
  M("Sai quanto guadagni su ogni prodotto o servizio?",["Sì, per tutti","Solo per alcuni","No"]),
  A("Su quali prodotti o clienti pensi di guadagnare poco o perdere soldi?"),
  SC("Quanto spesso un lavoro costa più del previsto?","Mai","Quasi sempre"),...FORNITORI]),
 S("I costi fissi","I costi che pagate anche se non vendete nulla.",FISSI()),
 S("Il costo del personale","Quanto costano le persone e quanto rendono.",PERS("Come sono divise le persone tra produzione o servizio, vendite e uffici?",[
  T("Su 100 ore pagate, quante sono produttive o fatturate?",{h:NUM})]))]}
];

// Domande in più in base al problema principale (dopo la sezione 1)
const DOCS=["Bilanci degli ultimi 2 anni", "Situazione contabile dell'anno in corso", "Vendite per prodotto o per cliente (dal gestionale o dalla cassa)", "Listino prezzi o menù", "Elenco dei costi fissi", "Estratti conto degli ultimi 6 mesi", "Altro documento utile"];
const PROBLEMI=[
 {scelta:"Scarsità di utile",q:[
  C("Secondo te, dove si perde l'utile?",["Prezzi troppo bassi","Costi di acquisto o materie prime","Costo del personale","Costi fissi (affitto, utenze, leasing)","Sconti e promozioni","Sprechi, scarti o resi","Prodotti o servizi che non rendono","Non lo so"],{h:"Puoi scegliere più risposte."}),
  M("Secondo te, l'utile è calato più per i ricavi scesi o per i costi saliti?",["Ricavi scesi","Costi saliti","Tutti e due","L'utile è sempre stato basso","Non lo so"]),
  M("Negli ultimi 2 anni i vostri prezzi sono saliti più o meno dei costi?",["Più dei costi","Più o meno uguale","Meno dei costi","Non lo so"]),
  M("Se la situazione non cambia, per quanto l'azienda può andare avanti così?",["Meno di 6 mesi","Da 6 a 12 mesi","Più di un anno","Non lo so"])]},
 {scelta:"Fatturato basso",q:[
  C("Secondo te, perché il fatturato è basso o è calato?",["Pochi clienti nuovi","I clienti comprano meno di prima","I clienti non tornano","Prezzi più alti della concorrenza","Concorrenza nuova o più forte","Mercato in calo","Siamo al massimo: non riusciamo a servire più clienti","Non lo so"],{h:"Puoi scegliere più risposte."}),
  A("Il calo riguarda tutto o solo alcuni prodotti, servizi o tipi di cliente? Quali?"),
  C("Chi si occupa di vendere?",["Il titolare","Venditori interni","Agenti o procacciatori esterni","Nessuno in modo specifico"],{h:"Puoi scegliere più risposte."}),
  M("Ricontattate le richieste e i preventivi che non diventano vendite?",["Sempre","A volte","Mai"]),
  A("Quanti clienti importanti avete perso nell'ultimo anno, e perché?")]},
 {scelta:"Costi troppo alti",q:[
  C("Quali costi pesano di più?",["Acquisti di merce o materie prime","Personale","Affitto e spese della sede","Energia e utenze","Fornitori e lavorazioni esterne","Consulenti e servizi","Interessi e rate","Altro"],{h:"Puoi scegliere più risposte."}),
  M("Negli ultimi 2 anni i costi totali sono cresciuti più del fatturato?",["Sì","Più o meno uguale","No","Non lo so"]),
  M("Chi approva le spese in azienda?",["Solo il titolare","Ogni responsabile per la sua area, con un tetto","Chiunque, senza regole precise"]),
  A("Quali costi pensi di non poter toccare, e perché?")]},
 {scelta:"Ricerca del personale",q:[
  T("Quali ruoli state cercando, e quante persone?"),
  M("Da quanto tempo cercate?",["Meno di 1 mese","1–3 mesi","3–6 mesi","Più di 6 mesi"]),
  C("Come cercate?",["Passaparola","Annunci online","Agenzie per il lavoro","Social","Scuole o università","Altro"],{h:"Puoi scegliere più risposte."}),
  T("Quanto costa all'azienda in un anno una persona in quel ruolo (lordo più contributi)?",{h:EUR}),
  A("Cosa succede mentre manca questa persona? Quanto fatturato perdete o rifiutate?")]},
 {scelta:"Gestione del personale",q:[
  C("Qual è il problema principale con le persone?",["Poca produttività","Errori e lavoro da rifare","Assenze","Persone che se ne vanno","Poca responsabilità","Conflitti","Tutto passa dal titolare","Altro"],{h:"Puoi scegliere più risposte."}),
  T("Quante persone sono uscite negli ultimi 12 mesi?"),
  M("Ognuno ha compiti e obiettivi scritti e misurabili?",["Sì, per tutti","Solo per alcuni","No"]),
  M("Ogni quanto parlate uno a uno con i collaboratori dei loro risultati?",["Ogni settimana","Ogni mese","Qualche volta all'anno","Mai"]),
  A("Quanto vi costa questo problema in un anno, secondo te? (straordinari, errori, persone da sostituire, clienti persi)")]},
 {scelta:"Mancanza di tempo libero della proprietà",q:[
  T("Quante ore lavori in una settimana normale?"),
  A("Quali attività fai tu che potrebbe fare qualcun altro?"),
  M("Se manchi per due settimane, l'azienda va avanti?",["Sì, senza problemi","Con qualche difficoltà","No, si ferma"]),
  M("C'è qualcuno che può prendere decisioni al posto tuo?",["Sì","In parte","No"]),
  T("Quanto costerebbe in un anno una persona che faccia parte del tuo lavoro?",{h:EUR})]}];

module.exports={
titolo:"Check-up aziendale",
descrizione:"Un check-up dell'azienda per migliorare processi e risultati.",
settori:SETTORI,
problemi:PROBLEMI,
inizio:[
 S("L'azienda","Partiamo dalle basi.",[
  T("Nome dell'azienda",{r:1}),T("Il tuo nome e il tuo ruolo",{r:1}),T("Email o telefono per ricontattarti",{r:1}),
  M("Qual è il settore principale?",SETTORI.map(s=>s.nome),{r:1,id:"settore",h:"Se fate più attività, scegli quella che pesa di più sul fatturato: le domande successive si adattano a questa risposta."}),
  A("Cosa vendete, in una frase"),T("Da quanti anni è attiva l'azienda?"),T("Quanti dipendenti avete?"),T("Quanti titolari o soci lavorano in azienda?"),
  M("Qual è il problema principale che vuoi risolvere?",["Scarsità di utile","Fatturato basso","Costi troppo alti","Ricerca del personale","Gestione del personale","Mancanza di tempo libero della proprietà","Nessuno nello specifico"],{r:1,id:"problema",salta:["Nessuno nello specifico"]}),
  A("Note sul problema (facoltativo)",{id:"problemaNote"}),
  M("Quando è emerso il problema?",["Da 0 a 1 mese","Da 1 a 3 mesi","Da 3 a 6 mesi","Circa 1 anno","Più di 1 anno","Da sempre"],{id:"quando"}),
  M("Hai già provato a risolverlo?",["Sì","No"],{id:"provato"}),
  A("Come hai provato a risolverlo e con quali risultati?",{id:"provatoCome"})]),
 S("Obiettivi","Dove vuoi arrivare nei prossimi 12 mesi.",[
  T("Quanto utile vuoi fare tra 12 mesi, prima delle tasse?",{h:EUR}),T("Quanto fatturato vuoi fare tra 12 mesi?",{h:EUR}),T("Quanto vuoi prendere tu dall'azienda in un anno?",{h:EUR})]),
 S("I numeri degli ultimi anni","Usa il bilancio o il conto economico. Scrivi le perdite con il segno meno (per esempio -50.000).",[
  T("Fatturato dell'ultimo anno chiuso",{h:"Senza IVA. "+EUR}),T("Fatturato dell'anno precedente",{h:EUR}),T("Fatturato di due anni fa",{h:EUR}),
  T("Risultato prima delle tasse dell'ultimo anno (utile o perdita)",{h:EUR}),T("Risultato prima delle tasse dell'anno precedente",{h:EUR}),T("Risultato prima delle tasse di due anni fa",{h:EUR}),
  T("Fatturato previsto per quest'anno",{h:EUR}),T("Risultato previsto per quest'anno",{h:EUR}),
  T("Quanto prende il titolare in un anno (compenso più prelievi)?",{h:EUR}),
  M("Avete il bilancio o il conto economico degli ultimi due anni?",SINO,{h:"Serve il documento più vicino possibile alla realtà. "+DOC}),
  M("Ci sono ricavi o costi che non passano dal bilancio?",["Sì","No","Preferisco parlarne a voce"])])],
fine:[
 S("Cassa e debiti","I soldi che entrano, escono e quanto costano.",[
  T("Liquidità disponibile oggi",{h:EUR}),T("Debiti finanziari totali (mutui, finanziamenti, fidi utilizzati)",{h:EUR}),
  T("Quanto pagate di interessi e commissioni bancarie in un anno?",{h:EUR}),
  T("Crediti da incassare dai clienti oggi",{h:EUR}),T("Di questi, quanti sono già scaduti?",{h:EUR}),
  T("In media dopo quanti giorni incassate una vendita?",{h:NUM}),T("In media dopo quanti giorni pagate i fornitori?",{h:NUM}),
  M("Avete debiti scaduti con fisco, contributi o fornitori?",["No","Sì, pochi","Sì, importanti","Preferisco parlarne a voce"])]),
 S("Controllo dei numeri","Come vengono tenuti sotto controllo i conti.",[
  M("Ogni quanto guardi i numeri dell'azienda?",["Ogni settimana","Ogni mese","Ogni tre mesi","Solo a fine anno con il commercialista","Quasi mai"]),
  M("Chi tiene i conti?",["Il commercialista","Un'amministrazione interna","Io personalmente","Nessuno in modo preciso"]),
  M("Sai quanto dovete fatturare ogni mese per andare in pareggio?",["Sì, con precisione","Più o meno","No"]),
  M("Sapete dividere i costi tra fissi e variabili?",["Sì","Più o meno","No"]),
  M("Fate un budget annuale?",["Sì, e lo controlliamo durante l'anno","Sì, ma non lo controlliamo","No"]),
  M("Avete una situazione contabile aggiornata durante l'anno?",["Ogni mese","Ogni tre mesi","Solo a fine anno"]),
  M("Usate un gestionale o un software di cassa da cui estrarre i dati?",["Sì e lo usiamo bene","Sì ma poco","No, usiamo fogli Excel","No, niente"]),
  A("Quali numeri controllate regolarmente?")]),
 S("Per finire","Il tuo punto di vista.",[
  A("Qual è il miglior risultato che avete avuto? Quando, e cosa c'era di diverso?"),
  A("Cosa sei disposto a cambiare da subito?"),A("C'è qualcosa che non vuoi assolutamente cambiare?"),
  C("Quali documenti puoi condividere con il coach?",DOCS,{id:"documenti",h:"Nelle prossime schermate puoi caricarli (PDF, Excel, foto; massimo 10 MB ciascuno). Se non li hai a portata di mano, potrai mandarli anche dopo per email o WhatsApp."}),
  ...DOCS.map((d,i)=>({k:"file",t:"Carica: "+d,h:"Facoltativo. Un file per volta; se sono più file, uniscili in un PDF o mandali al coach.",se:{id:"documenti",c:d},id:"doc"+(i+1)})),
  A("Vuoi aggiungere qualcosa?")])]
};
