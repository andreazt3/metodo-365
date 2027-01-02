// Regole del metodo. Funzioni pure: nessun accesso alla pagina.
const L=(()=>{
const T0=Date.UTC(2027,0,1),G=864e5;
const key=i=>new Date(T0+i*G).toISOString().slice(0,10);
const idx=k=>Math.round((Date.parse(k+'T00:00:00Z')-T0)/G);
const oggi=()=>{const d=new Date();return Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-T0)/G)};
// Gennaio serve a capire gli obiettivi. Il primo ciclo parte il 1° febbraio e dura 8 settimane, gli altri 12.
const INI=31,SCELTA=24,sett=c=>c>0?12:8;
// giorno -> {c: ciclo 0-3 (-1 scoperta), w: settimana (12 = reset; nella scoperta 0-3, -1 avvio), g: 0 lunedì}
const dove=i=>{if(i<INI)return{c:-1,w:Math.floor((i-3)/7),g:(i+4)%7};if(i<94)return{c:0,w:i<87?Math.floor((i-INI)/7):12,g:(i-3)%7};const j=i-3;return{c:Math.floor(j/91),w:Math.floor(j%91/7),g:j%7}};
const inizio=(c,w)=>(c>0?3+c*91:INI)+w*7;
const tema=i=>i<3?0:1+Math.floor((i-3)/7);
const TIPI=[['Piano',3],['Scrittura',5],['Azione',5],['Attenzione',3],['Persone',5],['Passeggiata',0],['Bilancio',10]];
const SCOP=[10,5,10,10,5,0,10, 10,10,10,5,5,0,10, 10,25,5,25,5,25,10, 10,10,10,10,10,0,10];
const tipo=i=>{const p=dove(i);return i<3?['Avvio',5]:p.c<0?[SCOP[i-3]==25?'Assaggio':SCOP[i-3]?'Scoperta':'Passeggiata',SCOP[i-3]]:p.w==12?['Reset',5]:TIPI[p.g]};
const PIANO={goal:'',azione:'',mantra:'',perche:'',giorni:[0,2,3],ora:'',luogo:'',se:'',idee:''};
const piano=(D,c)=>{for(let k=Math.max(c,0);k>=0;k--)if(D['piano-'+k])return{...PIANO,...D['piano-'+k],...(k<c?{goal:'',azione:'',ereditato:true}:{})};return{...PIANO}};
const matt=(D,i)=>{const d=D[key(i)];return d&&d.min>=10?d.min:0};
const previsto=(D,i)=>{const p=dove(i);return p.c>=0&&i<365&&p.w<12&&piano(D,p.c).giorni.includes(p.g)};
// Rientro: primo mattone dopo una sessione prevista e saltata, nello stesso ciclo.
const rientro=(D,i)=>{const p=dove(i);if(!matt(D,i)||p.c<0||p.w>11)return false;for(let k=i-1;k>=inizio(p.c,0);k--){if(matt(D,k))return false;if(previsto(D,k))return true}return false};
const JOLLY=3;
function ciclo(D,c,t){
  const P=piano(D,c),q=P.giorni.length,s=[];let att=0,jol=0,rie=0,prog=0,met=0,sf=0,extra=0,riv=[];
  for(let w=0;w<sett(c);w++){
    const a=inizio(c,w);let n=0,x=0;
    for(let g=0;g<7;g++){const i=a+g,d=D[key(i)]||{};if(i>t)break;
      const m=matt(D,i);if(m){n++;prog+=m;if(rientro(D,i))rie++}
      if(previsto(D,i)&&(i<t||m))att++;
      if(d.fatta&&g<6){sf++;x+=2;met+=TIPI[g][1]}
      if(d.bil){met+=10;x+=10;riv.push({w,...d.bil})}}
    const j=jol<JOLLY&&!!(D[key(a+6)]||{}).jolly&&n==q-1;if(j)jol++;
    const u=Math.min(n,q);if(n)extra+=x; // senza mattoni, sfide e bilancio non danno punti
    s.push({w,n,u,j,ok:n>=q||j,chiusa:a+6<t,corso:a<=t&&t<=a+6});
  }
  const posati=s.reduce((x,y)=>x+y.u,0),centrate=s.filter(x=>x.ok).length,tot=sett(c)*q,meta=Math.ceil(tot*.8);
  const ade=att?Math.min(1,posati/att):null,costo=prog+met?met/(prog+met):null;
  const punti=posati*10+extra+centrate*10+rie*5-jol*5;
  return{P,q,s,posati,tot,meta,att,ade,rie,prog,met,costo,centrate,jol,sf,riv,punti};
}
function anno(D,t){const C=[0,1,2,3].map(c=>ciclo(D,c,t)),tot=C.reduce((a,c)=>a+c.posati,0),meta=C.reduce((a,c)=>a+c.meta,0);let sc=0;for(let i=0;i<INI&&i<=t;i++)if((D[key(i)]||{}).fatta)sc+=2;
  return{C,tot,meta,punti:C.reduce((a,c)=>a+c.punti,sc),liv:Math.min(10,Math.floor(10*tot/meta+1e-9))}}
const media=a=>a.reduce((x,y)=>x+y,0)/a.length;
// Un solo consiglio alla volta, dal problema più grave.
function verdetto(k){
  if(k.att<3)return['Troppo presto per giudicare','Servono almeno tre sessioni previste. Fino ad allora conta solo cominciare.'];
  if(k.ade<.5)return['Il piano è troppo pesante','Hai fatto meno di metà delle sessioni previste. Togli un giorno dal piano o usa la versione da dieci minuti.'];
  if(k.costo>.2)return['Il metodo ti ruba tempo','Più di un quinto del tempo va in sfide e bilanci. Salta le sfide per una settimana e tieni solo mattoni e bilancio.'];
  const r=k.riv.slice(-3);
  if(r.length==3&&r[2].prog<=r[0].prog)return['Lavori, ma il progetto non avanza','Il voto al progresso è fermo da tre bilanci. Non aggiungere ore: cambia la prossima azione o chiedi un parere.'];
  if(r.length==3&&media(r.map(x=>x.utile))<=4)return['Il metodo ti serve poco','Gli dai un voto basso da tre settimane. Elimina la parte che ti pesa di più e riprova.'];
  if(k.ade<.8)return['Ci sei quasi','Sei sotto l\'80% delle sessioni. Guarda quale giorno salti più spesso e spostalo.'];
  return['Il ritmo tiene','Non cambiare nulla questa settimana. Porta avanti la prossima azione.'];
}
// File calendario: eventi ripetuti con avviso, orari locali. Solo i promemoria accesi.
const AVVISI={suono:true,lampo:true,vibra:true,tono:0,anticipo:0,sessione:{on:true,ora:'20:45'},sfida:{on:false,ora:'13:00'},bilancio:{on:true,ora:'18:00'},push:{sessione:false,sfida:false,bilancio:false}};
const avvisi=D=>{const a=D.avvisi||{};return{...AVVISI,...a,push:{...AVVISI.push,...a.push},...Object.fromEntries(['sessione','sfida','bilancio'].map(k=>[k,{...AVVISI[k],...a[k]}]))}};
// Orario di una push nel formato delle attività programmate, meno l'anticipo.
function cron(D,k,c){const A=avvisi(D),[h,m]=A[k].ora.split(':').map(Number),x=Math.max(0,h*60+m-A.anticipo),g=k=='sessione'?piano(D,c).giorni.map(d=>(d+1)%7).sort():k=='sfida'?[1,2,3,4,5,6]:[0];return `CRON_TZ=Europe/Rome ${x%60} ${Math.floor(x/60)} * * ${g.join(',')}`}
// Nel calendario vanno solo i promemoria che non arrivano già come push.
function ics(D,dur){const A=avvisi(D);for(const k of['sessione','sfida','bilancio'])A[k].on=A[k].on&&!A.push[k];const BY=['MO','TU','WE','TH','FR','SA','SU'],g=i=>key(i).replace(/-/g,''),ev=[];
  const add=(id,i,fine,by,o,nome,min)=>ev.push('BEGIN:VEVENT','UID:'+id+'@metodo365','DTSTAMP:20261228T000000Z',`DTSTART:${g(i)}T${o.replace(':','')}00`,`DURATION:PT${min}M`,`RRULE:FREQ=WEEKLY;BYDAY=${by.map(x=>BY[x]).join(',')};UNTIL=${g(fine)}T235959`,'SUMMARY:'+nome,'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+nome,`TRIGGER:-PT${A.anticipo}M`,'END:VALARM','END:VEVENT');
  for(let c=0;c<4;c++){const q=piano(D,c).giorni,a=inizio(c,0),z=inizio(c,sett(c)-1)+6;if(A.sessione.on)add('sessione-'+c,a+q[0],z,q,A.sessione.ora,'Metodo 365: posa un mattone',dur);if(A.bilancio.on)add('bilancio-'+c,a+6,z,[6],A.bilancio.ora,'Metodo 365: bilancio della settimana',10)}
  // A gennaio non ci sono mattoni: all'ora della sessione arriva la domanda del giorno.
  if(A.sessione.on&&!A.sfida.on)add('scoperta',0,INI-1,[0,1,2,3,4,5],A.sessione.ora,'Metodo 365: la domanda di oggi',10);
  if(A.bilancio.on)add('riepilogo',2,INI-1,[6],A.bilancio.ora,'Metodo 365: riepilogo della settimana',10);
  if(A.sfida.on)add('sfida',0,364,[0,1,2,3,4,5],A.sfida.ora,'Metodo 365: sfida del giorno',5);
  return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Metodo 365//IT','CALSCALE:GREGORIAN','X-WR-CALNAME:Metodo 365',...ev,'END:VCALENDAR',''].join('\r\n')}
// Obiettivi: idee, tre candidate con i voti, una scelta. Il punteggio vale solo dopo la prova.
const VOTI=['conta','mio','voglia'];
const bussola=D=>{const b=D.bussola;if(b)return{idee:b.idee||[],scelta:b.scelta||null};const g=(D['piano-0']||{}).goal;return{idee:g?[{id:'i0',t:g}]:[],scelta:null}};
const punteggio=x=>x.prova?VOTI.reduce((a,k)=>a+((x.v||{})[k]??5),0):null;
return{INI,SCELTA,sett,VOTI,bussola,punteggio,avvisi,cron,ics,key,idx,oggi,dove,inizio,tema,tipo,piano,matt,previsto,rientro,ciclo,anno,verdetto,JOLLY,PIANO};
})();
if(typeof module!='undefined')module.exports=L;
