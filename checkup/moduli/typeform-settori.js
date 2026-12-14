// Uso: node typeform-settori.js -> typeform.json (PUT https://api.typeform.com/forms/oVz9RL4v)
const D=require('./dati-settori.js');
// Caricamento file: richiede un piano Typeform che includa «file upload». Attivalo con TF_UPLOAD=1.
const UPLOAD=process.env.TF_UPLOAD==="1";
// Indirizzo a cui i clienti mandano i documenti: variabile DOC_EMAIL (non salvato nel repository, che è pubblico)
const DOC_EMAIL=process.env.DOC_EMAIL||"<email documenti>";
const DOC_TESTO=`Dopo aver inviato il questionario, mandali per email a ${DOC_EMAIL}, scrivendo nell'oggetto il nome dell'azienda.`;
if(!UPLOAD)D.fine.forEach(s=>{s.q=s.q.filter(q=>q.k!=="file");s.q.forEach(q=>{if(q.id==="documenti")q.h=DOC_TESTO;});});
const fields=[];let settoreChoices={};const salti=[];
const condiz=[];
const add=(s,num,pre)=>{const st=`${pre}_s${num}`;fields.push({ref:st,type:"statement",title:`${num}. ${s.t}`,properties:{description:s.d,button_text:"Continua",hide_marks:true}});
 let last=null;s.q.forEach((q,j)=>{const ref=q.id||`${pre}_${num}_${j+1}`;const f={ref,title:q.t,properties:{}};if(q.h)f.properties.description=q.h;
  if(q.k==="testo")f.type="short_text";else if(q.k==="para")f.type="long_text";
  else if(q.k==="scelta"||q.k==="multi"){f.type="multiple_choice";f.properties.choices=q.c.map((c,k)=>({ref:`${ref}_${k+1}`,label:c}));f.properties.allow_multiple_selection=q.k==="multi";f.properties.vertical_alignment=true;if(q.id==="settore")q.c.forEach((c,k)=>settoreChoices[c]=`${ref}_${k+1}`);}
  else if(q.k==="file"){f.type="file_upload";}
  else if(q.k==="scala"){f.type="opinion_scale";f.properties.steps=5;f.properties.start_at_one=true;f.properties.labels={left:q.a,right:q.b};}
  if(q.se)condiz.push({ref,se:q.se});if(q.salta)salti.push({type:"field",ref,actions:[{action:"jump",details:{to:{type:"field",value:`${pre}_s${num+1}`}},condition:q.salta.length===1?{op:"is",vars:[{type:"field",value:ref},{type:"choice",value:`${ref}_${q.c.indexOf(q.salta[0])+1}`}]}:{op:"or",vars:q.salta.map(l=>({op:"is",vars:[{type:"field",value:ref},{type:"choice",value:`${ref}_${q.c.indexOf(l)+1}`}]}))}}]});
  f.validations={required:!!q.r};fields.push(f);last=ref;});return{start:st,last};};
const addQ=(q,ref)=>{const f={ref,title:q.t,properties:{}};if(q.h)f.properties.description=q.h;
  if(q.k==="testo")f.type="short_text";else if(q.k==="para")f.type="long_text";
  else if(q.k==="scelta"||q.k==="multi"){f.type="multiple_choice";f.properties.choices=q.c.map((c,k)=>({ref:`${ref}_${k+1}`,label:c}));f.properties.allow_multiple_selection=q.k==="multi";f.properties.vertical_alignment=true;}
  f.validations={required:!!q.r};fields.push(f);};
const addProblemi=()=>D.problemi.map((p,i)=>{p.q.forEach((q,j)=>addQ(q,`pb${i+1}_${j+1}`));return{scelta:p.scelta,start:`pb${i+1}_1`,last:`pb${i+1}_${p.q.length}`};});
let n=0;let pb=[];const ini=D.inizio.map((s,i)=>{const r=add(s,++n,"c");if(i===0)pb=addProblemi();return r;});const nIni=n;
const blocchi=D.settori.map((st,i)=>{let m=nIni;const secs=st.sezioni.map(s=>add(s,++m,"x"+i));return{nome:st.nome,start:secs[0].start,last:secs[secs.length-1].last,n:m};});
let m=blocchi[0].n;const fin=D.fine.map(s=>add(s,++m,"f"));
const probRef=l=>{const q=D.inizio[0].q.find(x=>x.id==="problema");const k=q.c.indexOf(l);if(k<0)throw new Error("problema senza scelta: "+l);return `problema_${k+1}`;};
const jump=(to,c)=>({action:"jump",details:{to:{type:"field",value:to}},condition:c});
const logic=[{type:"field",ref:ini[ini.length-1].last,actions:[...blocchi.map(b=>jump(b.start,{op:"is",vars:[{type:"field",value:"settore"},{type:"choice",value:settoreChoices[b.nome]}]})),jump(blocchi[blocchi.length-1].start,{op:"always",vars:[]})]},
 ...blocchi.map(b=>({type:"field",ref:b.last,actions:[jump(fin[0].start,{op:"always",vars:[]})]})),...salti,
 // smistamento in base al problema: da «provato» (se No) e da «provatoCome»
 {type:"field",ref:"provato",actions:pb.map((b,i)=>jump(b.start,{op:"and",vars:[{op:"is",vars:[{type:"field",value:"provato"},{type:"choice",value:"provato_2"}]},{op:"is",vars:[{type:"field",value:"problema"},{type:"choice",value:probRef(b.scelta)}]}]}))},
 {type:"field",ref:"provatoCome",actions:[...pb.map(b=>jump(b.start,{op:"is",vars:[{type:"field",value:"problema"},{type:"choice",value:probRef(b.scelta)}]})),jump("c_s2",{op:"always",vars:[]})]},
 ...pb.map(b=>({type:"field",ref:b.last,actions:[jump("c_s2",{op:"always",vars:[]})]}))];
// caricamenti: si mostra solo il campo dei documenti scelti
const gruppi={};condiz.forEach(c=>(gruppi[c.se.id]=gruppi[c.se.id]||[]).push(c));
for(const [src,lista] of Object.entries(gruppi)){
 const qsrc=fields.find(f=>f.ref===src);const cref=l=>{const c=qsrc.properties.choices.find(x=>x.label===l);if(!c)throw new Error("scelta mancante "+l);return c.ref;};
 const dopo=fields[fields.findIndex(f=>f.ref===lista[lista.length-1].ref)+1].ref;
 const catena=(da,k)=>({type:"field",ref:da,actions:[...lista.slice(k).map(c=>jump(c.ref,{op:"is",vars:[{type:"field",value:src},{type:"choice",value:cref(c.se.c)}]})),jump(dopo,{op:"always",vars:[]})]});
 logic.push(catena(src,0));lista.forEach((c,i)=>logic.push(catena(c.ref,i+1)));
}
// Notifica email a ogni compilazione: EMAIL_NOTIFICHE=<indirizzo> node typeform-settori.js
// (senza la variabile il JSON non contiene le notifiche: quando aggiorni il modulo, copia settings.notifications da quello pubblicato)
const NOTIFICHE={self:{enabled:true,recipients:[process.env.EMAIL_NOTIFICHE],subject:"Nuovo check-up compilato: {{field:c_1_1}}",message:"È arrivato un nuovo check-up aziendale.\n\nAzienda: {{field:c_1_1}}\nReferente: {{field:c_1_2}}\nContatto: {{field:c_1_3}}\nSettore: {{field:settore}}\nProblema principale: {{field:problema}}\nDocumenti indicati: {{field:documenti}}\n\nTutte le risposte e i file caricati: https://admin.typeform.com/form/oVz9RL4v/results\n\n{{form:all_answers}}"}};
const form={title:D.titolo+" – Leone Consulting",type:"form",theme:{href:"https://api.typeform.com/themes/Gz6XM8aF"},settings:{language:"it",...(process.env.EMAIL_NOTIFICHE?{notifications:NOTIFICHE}:{}),progress_bar:"proportion",show_progress_bar:true,is_public:true,meta:{allow_indexing:false}},
 welcome_screens:[{ref:"benvenuto",title:D.titolo,attachment:{type:"image",href:"https://images.typeform.com/images/GSFqETzRdGHk"},properties:{description:D.descrizione,show_button:true,button_text:"Inizia"}}],
 thankyou_screens:[{ref:"grazie",title:"Grazie! Il tuo coach leggerà le risposte prima del vostro incontro.",properties:{show_button:false,share_icons:false,description:`Ricordati di mandare i documenti che hai indicato a ${DOC_EMAIL}, con il nome dell'azienda nell'oggetto.`}}],
 fields,logic};
require('fs').writeFileSync(__dirname+'/typeform.json',JSON.stringify(form));
const perSettore=blocchi.map(b=>b.nome.split(" ")[0]+": "+D.settori.find(s=>s.nome===b.nome).sezioni.reduce((a,s)=>a+s.q.length,0)).join(", ");
const comuni=D.inizio.concat(D.fine).reduce((a,s)=>a+s.q.length,0);
console.log("campi",fields.length,"comuni",comuni,"per settore",perSettore);
