/* R13: progreso por parcial. Solo datos del RPC autorizado. */
(() => {
 'use strict';
 let token=0,lastOwner='',term=2,view='partial',requestedPartial=null;
 const host=()=>document.getElementById('gradesList');
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const owner=()=>currentFamily?.id&&currentStudent?.id?currentFamily.id+':'+currentStudent.id:'';
 const numeric=v=>v!==null&&v!==undefined&&v!==''&&Number.isFinite(Number(v))&&Number(v)>=0&&Number(v)<=10;
 const note=v=>numeric(v)?Number(v).toFixed(2).replace('.',','):'Pendiente';
 const date=v=>v?String(v).slice(0,10).split('-').reverse().join('/'):'';
 const currentTerm=()=>{const d=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Guayaquil',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());const p=Object.fromEntries(d.map(x=>[x.type,x.value]));const iso=p.year+'-'+p.month+'-'+p.day;return iso<'2026-12-02'?1:iso<'2027-03-15'?2:3;};
 const currentPartial=(cal,today)=>cal.find(p=>p.inicio<=today&&today<=p.fin)?.numero||[...cal].reverse().find(p=>p.inicio<=today)?.numero||1;
 const messages={SIN_CALENDARIO:'El calendario de este trimestre aún no está disponible.',SIN_MOTOR_ACTIVO:'Las notas por parcial aún no están habilitadas en este grado.',SIN_CURSO_ACTIVO:'No hay un curso activo para consultar.',ANIO_NO_VIGENTE:'La consulta corresponde al año lectivo 2026–2027.'};
 function clear(){++token;host()?.replaceChildren();document.getElementById('specialGrades')?.replaceChildren();}
 function open(){const o=owner();if(!o)return;if(o!==lastOwner){lastOwner=o;term=currentTerm();view=term===1?'summary':'partial';requestedPartial=null;}render();}
 function render(){
  const h=host(),o=owner(),my=++token;if(!h||!o)return;
  const activeTerm=term;
  h.innerHTML='<div class="progress-periods" role="group" aria-label="Trimestre">'+[1,2,3].map(n=>'<button type="button" data-f743-term="'+n+'" aria-pressed="'+(n===term)+'">Trimestre '+n+'</button>').join('')+'</div>'+
   (term===1?'':'<div class="f743-views" role="group" aria-label="Tipo de información"><button type="button" data-f743-view="partial" aria-pressed="'+(view==='partial')+'">Notas por parcial</button><button type="button" data-f743-view="summary" aria-pressed="'+(view==='summary')+'">Resultado trimestral</button></div>')+'<div id="f743Content" aria-live="polite"></div>';
  const content=h.querySelector('#f743Content');
  const live=()=>my===token&&owner()===o&&content.isConnected&&!document.getElementById('gradesTab').classList.contains('hidden');
  h.querySelectorAll('[data-f743-term]').forEach(b=>b.onclick=()=>{term=Number(b.dataset.f743Term);view=term===1?'summary':'partial';requestedPartial=null;render();});
  h.querySelectorAll('[data-f743-view]').forEach(b=>b.onclick=()=>{view=b.dataset.f743View;render();});
  document.getElementById('specialGrades')?.replaceChildren();
  if(term===1||view==='summary'){void loadGradeSummary(term,content);return;}
  content.innerHTML='<div class="loading">Consultando notas por parcial…</div>';
  (async()=>{
   try{
    const res=await db.rpc('v743_family_partials',{p_student:currentStudent.id,p_term:activeTerm});
    if(!live())return;
    if(res.error||!res.data)throw Error('No disponible');
    const data=res.data;for(const subject of (data.asignaturas||[])){for(const i of (subject.insumos||[]))F744.sync(i.plazo);F744.sync(subject.proyecto?.plazo);}
    if(!data.disponible){content.innerHTML='<div class="empty-state">'+esc(messages[data.motivo]||'Notas por parcial no disponibles.')+'</div>';return;}
    if(!Array.isArray(data.parciales)||!Array.isArray(data.asignaturas))throw Error('Respuesta inválida');
    let partial=requestedPartial||currentPartial(data.parciales,data.hoy);
    function showPartial(){
     if(!live())return;
     const p=data.parciales.find(x=>x.numero===partial);
     if(!p)throw Error('Parcial no disponible');
     const items=data.asignaturas;
     const group=(subject)=>{
      const activities=Array.isArray(subject.insumos)?subject.insumos.filter(i=>Number(i.parcial)===partial):[];
      const project=partial===3&&!subject.nap?subject.proyecto:null;
      const num=activities.filter(i=>numeric(i.nota)||numeric(i.original)).length+(numeric(project?.nota)?1:0);
      const total=activities.length+(project?1:0);
      const summary=subject.nap?'':'<div class="f743-result"><span>'+ (partial===3&&subject.nivel==='NUMERIC'?'Resultado sumativo':'Resultado del parcial')+'</span><strong>'+note(subject['p'+partial])+'</strong></div>'+
       (partial===3&&subject.nivel==='NUMERIC'&&numeric(subject.p3_formativa)?'<div class="f743-result"><span>Promedio formativo P3</span><strong>'+note(subject.p3_formativa)+'</strong></div>':'');
      const activity=(i,isProject=false)=>{
       const title=isProject?'Proyecto de evaluación':(i.nombre||'Evaluación');
       const kind=isProject?'Proyecto · Sumativa':(i.naturaleza==='S'?'Sumativa':'Formativa')+(i.tipo?' · '+i.tipo:'')+(i.fecha?' · '+date(i.fecha):'');
       const n=numeric(i.nota)?i.nota:i.original;
       const previous=numeric(i.original)&&numeric(i.nota)&&Number(i.original)!==Number(i.nota)?'<div class="f743-original">Original: '+note(i.original)+'</div>':numeric(i.original)&&!numeric(i.nota)?'<div class="f743-original">Resultado definitivo en revisión</div>':'';
       const action=i.target&&numeric(n)&&i.plazo?.estado!=='VENCIDO'?'<button type="button" class="f743-request" data-f743-target="'+esc(i.target)+'">Solicitar mejora</button>':i.solicitada?'<button type="button" class="f743-history" data-f743-history>Ver solicitud</button>':'';
       return '<div class="f743-insumo"><div class="f743-insumo-desc"><strong>'+esc(title)+'</strong><small>'+esc(kind)+'</small>'+previous+'</div><div class="f743-insumo-end"><strong class="f743-note'+(numeric(n)&&Number(n)<7?' f743-low':'')+'">'+note(n)+'</strong>'+action+'</div>'+(!i.solicitada&&i.plazo?F744.markup(i.plazo):'')+'</div>';
      };
      const content=activities.map(i=>activity(i)).join('')+(project?activity(project,true):'');
      return '<details class="f743-subject"'+(num||numeric(project?.nota)?' open':'')+'><summary><span><strong>'+esc(subject.asignatura)+'</strong><small>'+(total?num+' de '+total+' evaluaciones calificadas':'Sin insumos registrados')+'</small></span><span class="f743-arrow" aria-hidden="true">⌄</span></summary><div class="f743-subject-body">'+summary+(content||'<p class="f743-empty">Aún no hay insumos registrados en este parcial.</p>')+'</div></details>';
     };
     content.innerHTML='<div class="f743-partials" role="group" aria-label="Parcial">'+data.parciales.map(x=>'<button type="button" data-f743-partial="'+x.numero+'" aria-pressed="'+(x.numero===partial)+'"><strong>Parcial '+x.numero+'</strong><small>'+esc(date(x.inicio))+' – '+esc(date(x.fin))+'</small></button>').join('')+'</div>'+
      '<div class="f743-toolbar"><p>Las notas se actualizan conforme el docente registra las evaluaciones. Los resultados del parcial son preliminares mientras esté en curso.</p><button type="button" class="secondary" id="f743Refresh">Actualizar</button></div>'+
      '<div class="f743-grid">'+(items.length?items.map(group).join(''):'<div class="empty-state">No hay asignaturas con evaluación por parcial.</div>')+'</div>';
     content.querySelectorAll('[data-f743-partial]').forEach(b=>b.onclick=()=>{partial=Number(b.dataset.f743Partial);requestedPartial=partial;showPartial();});
     content.querySelector('#f743Refresh').onclick=()=>render();
     content.querySelectorAll('[data-f743-target],[data-f743-history]').forEach(b=>b.onclick=()=>{if(!live())return;const target=b.dataset.f743Target||null;activateTab('familyImprovement');void F742.open(activeTerm,target,true);document.getElementById('familyImprovementTab')?.scrollIntoView({block:'start',behavior:'smooth'});});
     F744.tick(content);
    }
    showPartial();
   }catch(e){if(live()){content.innerHTML='<div class="empty-state" role="status">No fue posible consultar las notas de este parcial. <button type="button" class="secondary" id="f743Retry">Reintentar</button></div>';content.querySelector('#f743Retry').onclick=()=>render();}}
  })();
 }
 window.F743={open,clear};
})();
