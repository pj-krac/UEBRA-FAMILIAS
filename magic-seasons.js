(()=>{'use strict';
const parts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'America/Guayaquil',year:'numeric',month:'numeric',day:'numeric'}).formatToParts(new Date()).map(p=>[p.type,p.value]));const y=+parts.year,m=+parts.month,d=+parts.day;
function sunday(n){return 1+(7-new Date(Date.UTC(y,m-1,1)).getUTCDay())%7+7*(n-1)}
let season=null;
if(m===12&&d===31||m===1&&d<=2)season=['burst','¡Feliz Año Nuevo '+(m===12?y+1:y)+'!','Un nuevo año para crecer y aprender juntos.'];
else if(m===12)season=['snow','¡Felices fiestas!','Que la paz y la alegría acompañen a cada familia.'];
else if(m===2&&d===14)season=['heart','Día de la amistad','Cultivamos el respeto y la amistad.'];
else if(m===3&&d===8)season=['flower','Día Internacional de la Mujer','Reconocemos sus aportes y derechos.'];
else if(m===5&&d===sunday(2))season=['flower','¡Feliz Día de la Madre!','Celebramos su amor y acompañamiento.'];
else if(m===6&&d===1)season=['balloon','¡Feliz Día de la Niñez!','Celebramos su alegría y sus sueños.'];
else if(m===6&&d===sunday(3))season=['star','¡Feliz Día del Padre!','Gracias por acompañar cada paso.'];
if(!season)return;
const key='uebra.magic.seen.'+y+'-'+m+'-'+d, pref='uebra.magic.disabled';let seen=false,disabled=false;try{seen=localStorage.getItem(key)==='1';disabled=localStorage.getItem(pref)==='1'}catch{};
for(const header of document.querySelectorAll('.brand,.family-header')){const g=document.createElement('div');g.className='magic-greeting';const h=document.createElement('strong');h.textContent=season[1];g.append(h,document.createTextNode(season[2]));header.append(g)}
let layer;function stop(){layer?.remove();layer=null}function play(){if(disabled||matchMedia('(prefers-reduced-motion: reduce)').matches)return;stop();layer=document.createElement('div');layer.className='magic-layer';layer.setAttribute('aria-hidden','true');document.body.append(layer);const burst=season[0]==='burst';for(let i=0;i<(burst?64:30);i++){const p=document.createElement('span');p.className=burst?'magic-spark':'magic-particle';const set=(k,v)=>p.style.setProperty('--'+k,v);if(burst){const group=Math.floor(i/16),a=i*Math.PI/8,r=45+i%4*15;set('left',[18,82,28,72][group]+'%');set('top',[22,30,65,70][group]+'%');set('x',Math.cos(a)*r+'px');set('y',Math.sin(a)*r+'px');set('color',['#e9c77e','#fff','#9ec9ee'][i%3]);set('delay',group*.65+'s')}else{p.textContent=({snow:i%3?'•':'❄',heart:'♥',flower:'✿',balloon:'🎈',star:'✦'})[season[0]];set('left',i*37%100+'%');set('size',10+i%13+'px');set('duration',3+i%3+'s');set('delay',i%7*.12+'s');set('drift',i%2?'-35px':'35px')}layer.append(p)}setTimeout(stop,6000)}
const b=document.createElement('button');b.type='button';b.className='magic-toggle';function label(){b.textContent=disabled?'Activar efectos festivos':'Desactivar efectos festivos';b.setAttribute('aria-pressed',String(!disabled))}label();b.addEventListener('click',()=>{disabled=!disabled;try{localStorage.setItem(pref,disabled?'1':'0')}catch{}label();if(disabled)stop();else play()});document.querySelector('main.card')?.append(b);if(!seen&&!disabled&&!matchMedia('(prefers-reduced-motion: reduce)').matches){try{localStorage.setItem(key,'1')}catch{}play()}
})();
