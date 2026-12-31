/* V75.0 - Plazos de aplicación del refuerzo. La base de datos autoriza y calcula.
   No se modifican solicitudes, notas, cupos ni plazos de presentación. */
(function(global){
 'use strict';
 const openStates=['RECIBIDA','EN_REVISION','PROGRAMADA'];
 const eligible=r=>r?.naturaleza==='S'&&r?.modalidad==='REFUERZO'&&openStates.includes(r.estado);
 const date=d=>/^\d{4}-\d{2}-\d{2}$/.test(String(d||''))?d.split('-').reverse().join('/'):'—';
 const alerts=new Set(['PROXIMA','HOY','VENCIDA']);
 const valid=p=>p&&typeof p.id==='string'&&['VIGENTE','PAUSA','PROXIMA','HOY','VENCIDA','VENCIDA_RECESO','VERIFICAR'].includes(p.estado);
 function deadlineAlert(r){return eligible(r)&&!r.resultado_disponible&&alerts.has(r.v750?.estado);}
 function describe(r){
  if(!eligible(r))return null;
  const d=r.v750;
  if(r.resultado_disponible)return {type:'VIGENTE',text:'Resultado registrado. Pendiente de verificar y cerrar la solicitud.'};
  if(!valid(d)||d.estado==='VERIFICAR'||!d.limite)return {type:'VERIFICAR',text:'Plazo de aplicación por verificar con el calendario institucional.'};
  const due='Fecha límite: '+date(d.limite)+'.';
  const suspended=Number(d.dias_suspendidos)>0?' '+d.dias_suspendidos+' día(s) sin clase excluidos.':'';
  const remaining=' Restan '+d.dias_restantes+' día(s) del plazo.';
  const prefix={VIGENTE:'Aplicación de la mejora. ',PAUSA:'Receso / fecha sin clase: plazo en pausa. ',PROXIMA:'Próximo a vencer. ',HOY:'Vence hoy. ',VENCIDA:'Plazo de aplicación vencido: requiere seguimiento. ',VENCIDA_RECESO:'El plazo venció antes del receso; gestionar al retorno. '}[d.estado];
  return {type:d.estado,text:prefix+due+suspended+(['PAUSA','PROXIMA','VIGENTE'].includes(d.estado)?remaining:'')};
 }
 function scheduling(r,value){
  const d=r.v750;
  if(!eligible(r)||!valid(d)||!d.limite||!value)return '';
  if(value>d.limite)return 'La fecha programada es posterior al plazo ajustado. Documente la situación para revisión institucional.';
  if((Array.isArray(d.dias_evaluacion)&&d.dias_evaluacion.length===5&&value>String(r.recibido||'').slice(0,10)&&!d.dias_evaluacion.includes(value))||
    (value===String(r.recibido||'').slice(0,10)&&d.pausa_recepcion)||(value===d.hoy&&d.pausa_hoy)||(value===r.fecha_programada&&d.programada_sin_clase))
   return 'La fecha corresponde a un día sin clase. Reprograme o documente la excepción.';
  return '';
 }
 async function attach(client,rows,term,{student=null,family=false}={}){
  if(!rows.some(eligible))return true;
  try{
   const {data,error}=await client.rpc('v750_plazos',{p_term:Number(term),p_student:student,p_family:family});
   if(error||!Array.isArray(data))throw Error('Plazos no disponibles');
   const map=new Map(data.filter(valid).map(p=>[String(p.id),p]));
   for(const r of rows)if(eligible(r))r.v750=map.get(String(r.id))||null;
   return rows.every(r=>!eligible(r)||!!r.v750);
  }catch(_){for(const r of rows)if(eligible(r))r.v750=null;return false;}
 }
 if(typeof module==='object'&&module.exports){module.exports={eligible,date,describe,deadlineAlert,scheduling,attach};return;}
 global.V750={eligible,date,describe,deadlineAlert,scheduling,attach};
})(typeof window==='undefined'?globalThis:window);
