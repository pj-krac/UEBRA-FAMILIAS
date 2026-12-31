/* UEBRA Familias R12. Solicitudes escritas, sin mostrar calificaciones. */
(() => {
 let run=0;
 const host=()=>document.getElementById('familyImprovementTab');
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const states={RECIBIDA:'Solicitud recibida',EN_REVISION:'En revisión',PROGRAMADA:'Evaluación programada',REALIZADA:'Mejora realizada',NO_PROCEDE:'No procede'};
 const modes={DIRECTA:'Mejora directa',REFUERZO:'Mejora con refuerzo',REVISAR:'Revisión institucional'};
 const kind={F:'Formativa',S:'Sumativa'};
 const date=v=>v?String(v).slice(0,10).split('-').reverse().join('/'):'—';
 const rpc=async(name,args)=>{const {data,error}=await db.rpc(name,args);if(error)throw Error(error.message||'No fue posible completar la solicitud.');return data;};
 function clear(){++run;host()?.replaceChildren();}
 async function open(term=2,preferredTarget=null,fromGrades=false){
  const parent=host(),student=currentStudent?.id,family=currentFamily?.id,token=++run;
  if(!parent||!student||!family)return;
  const live=()=>token===run&&currentStudent?.id===student&&currentFamily?.id===family&&!parent.classList.contains('hidden');
  parent.innerHTML='<div class="f742">'+(fromGrades?'<button type="button" class="secondary" id="f743BackToGrades">← Volver a notas</button>':'')+'<div class="f742-head"><h3>Solicitar mejora de calificaciones</h3><p>Seleccione la evaluación y envíe su solicitud al docente.</p></div><aside class="f749-quota" aria-label="Cupos de mejora"><h3>Cupos anuales de mejora sumativa</h3><p>Por estudiante, durante todo el año lectivo y entre todas las asignaturas:</p><div class="f749-quota-grid"><div><strong>6</strong> Con refuerzo</div><div><strong>3</strong> Directas</div></div><p>Además, en cada asignatura puede aplicar como máximo <b>2 con refuerzo y 1 directa</b> en el año, sin superar los totales anteriores.</p><p>Enviar o programar una solicitud no consume un cupo: se contabilizan las mejoras aplicadas. Las formativas tienen reglas distintas: máximo 2 directas por asignatura y trimestre; las de refuerzo no tienen este límite anual.</p></aside><label>Trimestre<select id="f742Term"><option value="2">Segundo trimestre</option><option value="3">Tercer trimestre</option></select></label><div id="f742Form" role="status">Consultando evaluaciones…</div><h3>Mis solicitudes</h3><div id="f742List" role="status">Consultando…</div><button class="secondary" id="f742Refresh" type="button">Actualizar</button></div>';
  const q=x=>parent.querySelector(x);q('#f742Term').value=String(term);q('#f742Term').onchange=()=>open(Number(q('#f742Term').value),null,fromGrades);q('#f742Refresh').onclick=()=>open(term,null,fromGrades);
  if(fromGrades)q('#f743BackToGrades').onclick=()=>{if(!live())return;activateTab('grades');F743.open();document.getElementById('gradesTab')?.scrollIntoView({block:'start',behavior:'smooth'});};
  try{
   const [options,rows]=await Promise.all([rpc('v742_options',{p_student:student,p_term:term,p_family:true}),rpc('v742_list',{p_student:student,p_term:term,p_family:true})]);if(!live())return;
   await V750.attach(db,rows,term,{student,family:true});if(!live())return;
   const form=q('#f742Form'),list=q('#f742List');options.forEach(x=>F744.sync(x.plazo));
   if(!options.length)form.textContent='Por ahora no hay evaluaciones disponibles para solicitar una mejora. Si necesita ayuda, comuníquese con el docente.';
   else {
    const subjects=[...new Set(options.map(x=>x.asignatura))].sort((a,b)=>a.localeCompare(b,'es'));
    form.innerHTML='<div class="f742-card"><label>Asignatura<select id="f742Subject"><option value="">Seleccione…</option>'+subjects.map(x=>'<option value="'+esc(x)+'">'+esc(x)+'</option>').join('')+'</select></label><label>Evaluación<select id="f742Target" disabled><option value="">Seleccione una asignatura</option></select></label><div id="f742Kind" class="f742-small"></div><div id="f744FormDeadline"></div><label>Solicitud<textarea id="f742Message" rows="3" maxlength="600">Solicito una oportunidad de mejora de calificación para mi representado.</textarea></label><label class="f742-check"><input id="f742Confirm" type="checkbox"> Confirmo que mi representado solicita esta mejora.</label><p class="f742-small">Su pedido quedará registrado. El docente verificará el respaldo escrito, los plazos y la fecha de la evaluación. Formativas: 48 horas desde el registro de la nota. Sumativas: dos días hábiles desde la entrega confirmada al estudiante.</p><button id="f742Submit" type="button" disabled>Enviar solicitud</button><div id="f742MessageStatus" role="status"></div></div>';
    const sub=q('#f742Subject'),target=q('#f742Target'),btn=q('#f742Submit'),check=q('#f742Confirm');
    const refresh=()=>{const item=options.find(x=>x.target===target.value);q('#f742Kind').textContent=item?kind[item.naturaleza]+' · '+modes[item.modalidad]+(item.cupo?'':' · Cupo o modalidad por verificar con el docente'):'';const pane=q('#f744FormDeadline');if(pane.dataset.target!==target.value){pane.dataset.target=target.value;pane.innerHTML=F744.markup(item?.plazo);}btn.disabled=!item||!check.checked||!q('#f742Message').value.trim()||pane.querySelector('.VENCIDO')!==null;F744.tick(pane);};
    sub.onchange=()=>{target.innerHTML='<option value="">Seleccione evaluación…</option>'+options.filter(x=>x.asignatura===sub.value).map(x=>'<option value="'+esc(x.target)+'">P'+esc(x.parcial)+' · '+esc(x.actividad)+'</option>').join('');target.disabled=!sub.value;refresh();};
    target.onchange=refresh;check.onchange=refresh;q('#f742Message').oninput=refresh;
    if(preferredTarget){
     const chosen=options.find(x=>x.target===preferredTarget);
     if(chosen){sub.value=chosen.asignatura;sub.onchange();target.value=chosen.target;refresh();}
     else {q('#f742MessageStatus').textContent='Esta evaluación ya no está disponible para solicitar. Revise sus solicitudes o seleccione otra evaluación.';}
    }

    btn.onclick=async()=>{if(!live()||btn.disabled)return;btn.disabled=true;const msg=q('#f742MessageStatus');msg.textContent='Enviando…';
     try{const id=await rpc('v742_submit',{p_student:student,p_term:term,p_target:target.value,p_origin:'FAMILIA',p_message:q('#f742Message').value.trim(),p_received:null});if(!live())return;await open(term,null,fromGrades);if(currentStudent?.id===student&&currentFamily?.id===family&&!parent.classList.contains('hidden')){const notice=document.createElement('div');notice.className='f742-success';notice.setAttribute('role','status');notice.textContent='Solicitud enviada correctamente. Guarde esta referencia: '+id;parent.querySelector('.f742-head').after(notice);}}
     catch(e){if(live()){msg.textContent='No se pudo enviar. '+e.message;msg.className='f742-error';refresh();}}
    };
   }
   if(!rows.length)list.textContent='Aún no hay solicitudes registradas en este trimestre.';
   else list.innerHTML=rows.map(r=>'<article class="f742-card"><div class="f742-top"><b>'+esc(r.asignatura)+'</b><span class="f742-state '+esc(r.estado)+'">'+esc(states[r.estado]||r.estado)+'</span></div><div>'+esc(r.actividad)+' · Parcial '+esc(r.parcial)+'</div><div class="f742-small">'+esc(modes[r.modalidad])+' · Recibida: '+date(r.recibido)+'</div>'+(r.fecha_programada?'<div class="f742-scheduled">Evaluación: '+date(r.fecha_programada)+'</div>':'')+(r.escrito_validado?'':'<div class="f742-small">Respaldo escrito pendiente de verificación.</div>')+(r.estado==='NO_PROCEDE'?'<div class="f742-small">Consulte con el docente para conocer la decisión.</div>':'')+(V750.describe(r)?'<div class="f750-deadline '+esc(V750.describe(r).type)+'">'+esc(V750.describe(r).text)+'</div>':'')+'<details><summary>Referencia de solicitud</summary><div class="f742-small f742-ref">'+esc(r.id)+'</div></details></article>').join('');
  }catch(e){if(live()){q('#f742Form').textContent='No fue posible consultar las evaluaciones. Intente nuevamente o comuníquese con el docente.';q('#f742List').textContent='No se pudo consultar el historial.';}}
 }
 window.F742={open,clear};
})();
