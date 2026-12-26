/* R14: contador basado en la hora del servidor, no en fecha de actividad. */
(() => {
 const clocks=new WeakMap(), anchors=new Map();
 function sync(p){if(!p?.ahora)return;const key=p.ahora;if(!anchors.has(key))anchors.set(key,performance.now());if(anchors.size>250)anchors.delete(anchors.keys().next().value);}
 const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const fmt=t=>new Intl.DateTimeFormat('es-EC',{timeZone:'America/Guayaquil',dateStyle:'short',timeStyle:'short'}).format(t);
 function state(p,now=Date.parse(p?.ahora||'')){
  if(!p)return {type:'',text:''};
  const until=Date.parse(p.vence||'');
  if(Number.isFinite(until)&&Number.isFinite(now)){
   const left=until-now;
   if(left<=0)return {type:'VENCIDO',text:'Plazo finalizado · consulte al docente'};
   const minutes=Math.ceil(left/60000),h=Math.floor(minutes/60),m=minutes%60;
   return {type:left<=43200000?'URGENTE':'VIGENTE',text:(left<=43200000?'Urgente · ':'Disponible · ')+h+' h '+m+' min · hasta '+fmt(until)+(p.revision?' · Corrección en revisión':'')};
  }
  return {type:p.estado,text:({ANTERIOR:'Registro anterior · plazo por verificar',PENDIENTE_ENTREGA:'Pendiente de confirmar entrega al estudiante',REVISION:'Plazo por verificar con el docente',VENCIDO:'Plazo finalizado · consulte al docente'})[p.estado]||''};
 }
 function markup(p){if(!p)return '';const s=state(p);return '<div class="f744-deadline '+escape(s.type)+'" data-f744-deadline="'+escape(JSON.stringify(p))+'">'+escape(s.text)+'</div>';}
 function tick(root=document){
  root.querySelectorAll('[data-f744-deadline]').forEach(el=>{
   try{let a=clocks.get(el);const raw=el.dataset.f744Deadline;if(!a||a.raw!==raw){const p=JSON.parse(raw);sync(p);a={raw,p,start:anchors.get(p.ahora)??performance.now(),now:Date.parse(p.ahora)};clocks.set(el,a);}
    const s=state(a.p,a.now+performance.now()-a.start);el.className='f744-deadline '+s.type;el.textContent=s.text;
    if(s.type==='VENCIDO'){const parent=el.closest('.f743-insumo,.f742-card');const btn=parent?.querySelector('.f743-request,#f742Submit');if(btn)btn.disabled=true;}
   }catch(_){}
  });
 }
 window.F744={state,markup,tick,sync};
 setInterval(()=>tick(),1000);
})();
