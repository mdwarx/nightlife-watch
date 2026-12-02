import {draftCostUsd,estimatedEuros} from './cost.js';
import {choices,emotions,isEmotion,parseAnswer,record} from './model.js';
const examples = [
  ["Grupo RRPP", "Hola, soy Lara, RRPP de la sesión de hoy. ¡Qué alegría llenar nuestro cupo por primera vez! Me sorprende que puerta tenga la lista del jueves. Me preocupa dejar fuera a mi grupo. Abrimos en media hora, ¿a quién paso la lista definitiva?"],
  [
    "Entrada sin QR",
    "¡Qué ilusión volver el sábado! Me extraña que mi amiga ya tenga el QR y yo solo vea el recibo. Me agobia llegar a puerta sin entrada. El tren sale en una hora, ¿cómo puedo recuperarla?"
  ],
  [
    "Cambio de titular",
    "Me hacía mucha ilusión ir al concierto. Me ha sorprendido que la entrada lleve mi nombre completo. No sé si mi hermana podrá usarla y sale esta tarde de viaje. ¿Cómo solicito el cambio de titular?"
  ],
  [
    "Lista de invitados",
    "Gracias por contar con nuestro colectivo, estamos encantados. Me desconcierta que en la lista solo aparezcan cuatro de los seis invitados. Abrís en una hora y me urge saber dónde enviar los dos nombres que faltan."
  ],
  [
    "Mesa VIP",
    "¡Qué ganas de celebrar el cumpleaños en vuestra sala! Me ha sorprendido que el correo de reserva indique seis plazas, porque pedí ocho. Me preocupa perder la señal si hacemos el pago para ocho. ¿Podéis aclarármelo antes de que pague la señal esta tarde?"
  ],
  [
    "Evento privado",
    "La visita a la sala nos encantó. Me desconcierta que el presupuesto de nuestra fiesta de empresa incluya dos espacios cuando pedimos uno. Me preocupa pasarme de presupuesto y mañana debemos elegir local. Me urge resolverlo antes de la reunión de las nueve. ¿Podéis desglosarlo?"
  ],
  [
    "Contratar DJ",
    "Nos encantó el set de apertura del viernes. Me ha sorprendido ver que esa DJ también toca en nuestra ciudad el mes que viene. Me preocupa perder la fecha; cerramos cartel mañana. ¿Con quién podemos hablar de fechas y caché?"
  ],
  [
    "Rider y sonido",
    "Me alegra volver a pinchar en vuestra cabina. Me ha sorprendido que el plano nuevo solo muestre dos reproductores. Me preocupa no poder preparar el directo con ese montaje. Cargo esta tarde, ¿podemos contrastarlo con el rider?"
  ],
  [
    "Carga de proveedor",
    "Gracias por facilitarnos la descarga la última vez, fue genial. Hoy me desconcierta encontrar el muelle cerrado. El camión tiene que salir en veinte minutos y me preocupa bloquear la calle. Me sorprende ver una flecha de descarga hacia el escenario. ¿Qué acceso usamos para entregar las bebidas?"
  ],
  [
    "Incidencia en sala",
    "Me encantó el concierto. Me enfada que anoche otro asistente me siguiera después de pedirle que parase. Me inquieta que vuelva a ocurrir. Prefiero contar los detalles en privado, ¿con quién puedo hablar?"
  ],
  [
    "Admisión en puerta",
    "Nos hacía ilusión ver el cierre. Me sorprendió que no nos dejaran volver a entrar tras salir a por una chaqueta. Estoy molesto porque nadie nos explicó el motivo. ¿Dónde puedo pedir una revisión de lo ocurrido en puerta?"
  ],
  [
    "Cobro duplicado",
    "Me encantó la sesión del viernes. Me ha sorprendido ver dos cargos de 48 € por la misma compra. Me preocupa quedarme sin saldo para el fin de semana. ¿Qué referencia necesitáis para revisar el segundo cobro?"
  ],
  [
    "Evento cancelado",
    "Me hacía feliz poder ir con mi hermana por su cumpleaños. Me sorprendió enterarme de la cancelación por el cartel de la puerta. Me frustra seguir sin noticias sobre el importe de mis entradas. ¿Dónde consulto el estado del reembolso?"
  ],
  [
    "Liquidación RRPP",
    "Estoy contenta con la acogida de la fiesta. Me desconcierta que mi enlace registre 32 ventas y la liquidación recoja 24. Me preocupa cerrar mal las cuentas y tengo que presentarlas mañana. Me frustra tener que cuadrar estas cifras por tercera vez. ¿Podéis explicarme la diferencia?"
  ],
  [
    "Acreditación de prensa",
    "Nos entusiasma cubrir vuestro aniversario. Me sorprendió que el pase de prensa solo mencione al redactor. Me preocupa que la fotógrafa se quede fuera. Cerramos la agenda hoy. ¿Cómo tramitamos su acreditación?"
  ],
  [
    "Patrocinio",
    "Nos encantó vuestra última edición. Nos sorprendió la acogida que tuvo la zona sin alcohol y nos ilusiona patrocinarla. Me preocupa llegar tarde al cierre de colaboradores del viernes. Nos urge hablar con alguien hoy para reservar el presupuesto. ¿Quién lleva la propuesta de marca?"
  ],
  [
    "Turno de barra",
    "Estoy encantada de incorporarme al equipo de barra. Me extraña verme en dos salas a la misma hora el sábado. Me preocupa dejar un puesto sin cubrir y necesito organizar el último tren hoy. ¿Qué turno me corresponde?"
  ],
  [
    "Derechos de imagen",
    "Disfruté mucho de la fiesta. Me sorprendió verme en primer plano en el vídeo promocional. Me incomoda que se use mi imagen y me urge retirarla antes de la próxima campaña. ¿A quién envío el enlace?"
  ],
  [
    "Acceso adaptado",
    "¡Qué ganas de ver a la banda! Me ha sorprendido que el plano de acceso solo muestre escaleras. Me preocupa llegar con mi silla y no encontrar la entrada accesible. Salimos esta tarde, ¿podéis indicarme el recorrido?"
  ],
  [
    "Objeto perdido",
    "La noche fue genial. Me sorprendió llegar a casa sin la mochila, juraría que la recogí del guardarropa. Estoy preocupada porque dentro están mis llaves. ¿Cómo consulto si apareció sin publicar mis datos?"
  ],
  [
    "Horario y transporte",
    "Nos ilusiona venir desde fuera. Me sorprende que la entrada y el cartel indiquen horas distintas. Me preocupa perder el último autobús y quedan pocas plazas. ¿Qué hora corresponde a apertura y cuál al inicio del concierto?"
  ]
];
const es={cost:'Coste estimado de esta consulta',unavailable:'No disponible',idle:'',pending:'Clasificando el email…',error:'No se pudo completar la clasificación. Puedes volver a intentarlo.',key:'Falta configurar OPENAI_API_KEY en el servidor local.'};
const draft=document.querySelector<HTMLTextAreaElement>('#draft')!;
const draftStatus=document.querySelector<HTMLElement>('#draft-status')!;
function formatCost(amount:unknown){
    return typeof amount === 'number' && Number.isFinite(amount) && amount >= 0
      ? new Intl.NumberFormat('es-ES', {style:'currency', currency:'EUR', currencyDisplay:'symbol', maximumFractionDigits:9}).format(estimatedEuros(amount))
      : es.unavailable;
}
async function writeDraft(email:string,department:string,emotion:string|undefined,signal:AbortSignal){
  const response=await fetch('/api/borrador',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,department,emotion}),signal});
  if(!response.ok || !response.body)throw new Error('draft');
  const reader=response.body.pipeThrough(new TextDecoderStream()).getReader();
  let costUsd:number|null=null;
  let buffer='';
  try {
    while(true){
      const {value,done}=await reader.read();
      if(done)throw new Error('incomplete');
      buffer+=value;
      let end:number;
      while((end=buffer.indexOf('\n'))>=0){
        const line=buffer.slice(0,end).trimEnd();buffer=buffer.slice(end+1);
        if(!line.startsWith('data:'))continue;
        const payload=line.slice(5).trim();
        if(payload==='[DONE]'){if(!draft.value)throw new Error('empty');return costUsd;}
        const event:unknown=JSON.parse(payload);
        if(!record(event)||!Array.isArray(event.choices))throw new Error('event');
        if(event.usage)costUsd=draftCostUsd(event.model,event.usage);
        const choice:unknown=event.choices[0];
        if(record(choice)&&record(choice.delta)&&typeof choice.delta.content==='string'){
          signal.throwIfAborted();draft.value+=choice.delta.content;
        }
      }
    }
  }finally{await reader.cancel();}
}
const editor=document.querySelector('textarea')!;
const submit=document.querySelector<HTMLButtonElement>('#submit')!;
const result=document.querySelector<HTMLDivElement>('#result')!;
let active:AbortController|undefined;
const connections=document.querySelector<SVGSVGElement>('#connections')!;
const draftPath=document.createElementNS('http://www.w3.org/2000/svg','path');
draftPath.setAttribute('pathLength','1');
const tonePath=document.createElementNS('http://www.w3.org/2000/svg','path');
tonePath.setAttribute('pathLength','1');
tonePath.classList.add('tone-link');
draftPath.classList.add('draft-link');
connections.append(tonePath,draftPath);
const nodes=choices.map(({value})=>{
  const card=document.createElement('div');
  card.className='node';
  const label=document.createElement('span');
  label.textContent=value;
  const score=document.createElement('strong');
  score.textContent='—';
    score.classList.add('pending-score');
  card.append(label,score);
  document.querySelector('#nodes')!.append(card);
  const path=document.createElementNS('http://www.w3.org/2000/svg','path');
  path.setAttribute('pathLength','1');
  connections.append(path);
  return {value,card,path,score};
});
const flow=document.querySelector('main')!;
const viewport=document.querySelector<HTMLElement>('#flow-viewport')!;
function drawConnections(){
  const scale=Math.min(1,viewport.clientHeight/Math.max(1,flow.offsetHeight));
  flow.style.setProperty('--flow-scale',String(scale));
  const origin=connections.getBoundingClientRect();
  connections.setAttribute('viewBox',` 0 0 ${origin.width} ${origin.height}`.trim());
  const field=editor.getBoundingClientRect();
  const mobile=matchMedia('(max-width:900px)').matches;
  for(const {card,path} of nodes){
    const target=card.getBoundingClientRect();
    const x=target.left-origin.left;
    const y=target.top+target.height/2-origin.top;
    const startX=field.right-origin.left;
    const startY=field.top+field.height/2-origin.top;
    const middle=(startX+x)/2;
    path.setAttribute('d','M '+startX+' '+startY+' H '+middle+' V '+y+' H '+x);
  }
  const winner=nodes.find(node=>node.card.classList.contains('selected'));
  const tone=document.querySelector<HTMLElement>('.tone-row[data-selected="true"]') ?? document.querySelector<HTMLElement>('#emotion-panel[data-neutral="true"]');
  if(!winner || !tone){
    draftPath.removeAttribute('d');
    tonePath.removeAttribute('d');
    return;
  }
  function connect(path:SVGPathElement, from:Element, to:Element){
    const a=from.getBoundingClientRect(), b=to.getBoundingClientRect();
    const fromEdge=from===tone ? panel.getBoundingClientRect() : a;
    const toEdge=to===tone ? panel.getBoundingClientRect() : b;
    const x=fromEdge.right-origin.left, y=a.top+a.height/2-origin.top;
    if(mobile && from===winner?.card){
      const gapY=(flow.querySelector('.workflow')!.getBoundingClientRect().bottom+flow.querySelector('.tone-stage')!.getBoundingClientRect().top)/2-origin.top;
      path.setAttribute('d',`M ${x} ${y} H ${origin.width-3} V ${gapY} H 3 V ${b.top+b.height/2-origin.top} H ${toEdge.left-origin.left}`);
      path.classList.add('selected');
      return;
    }
    const endX=toEdge.left-origin.left;
    const midX=(x+endX)/2;
    const inset=Math.min(12,b.height/2);
    const endY=mobile ? b.top+b.height/2-origin.top :
      Math.max(b.top-origin.top+inset,Math.min(y,b.bottom-origin.top-inset));
    path.setAttribute('d',y===endY && !mobile ? `M ${x} ${y} H ${endX}` :
      `M ${x} ${y} H ${midX} V ${endY} H ${endX}`);
    path.classList.add('selected');
  }
  connect(tonePath,winner.card,tone);
  connect(draftPath,tone,draft);
}
const layout=new ResizeObserver(drawConnections);
for(const element of [viewport,editor,flow,...document.querySelectorAll('section, .node')]) layout.observe(element);
const panel=document.querySelector<HTMLElement>('#emotion-panel')!;
const meters=emotions.filter(item=>item.value!=='Neutral').map(({value})=>{
  const row=document.createElement('div');
  row.className='tone-row';
  row.dataset.emotion=value;
  const label=document.createElement('span');
  label.textContent=value;
  const score=document.createElement('span');
  const bar=document.createElement('div');
  bar.className='tone-bar';
  bar.setAttribute('aria-hidden','true');
  const segments=Array.from({length:5},()=>bar.appendChild(document.createElement('i')));
  row.append(label,score,bar);panel.append(row);
  return {value,score,segments,row};
});
function showTone(rows:ReadonlyArray<{value:string,probability:number}>){
  panel.dataset.neutral=String(rows[0]?.value==='Neutral');
  for(const meter of meters){
    const probability=rows.find(row=>row.value===meter.value)?.probability;
    meter.row.dataset.selected=String(rows[0]?.value===meter.value);
    meter.score.textContent=probability===undefined?'—':Math.round(probability*100)+' %';
    meter.segments.forEach((segment,i)=>segment.classList.toggle('filled', probability!==undefined && i<Math.round(probability*5)));
  }
}
const annotations=document.querySelector<HTMLElement>('#annotations')!;
function annotate(value:unknown){
  if(!Array.isArray(value))return;
  const text=editor.value;
  let end=0;
  const content=document.createDocumentFragment();
  for(const entry of value){
    if(!record(entry)||!isEmotion(entry.emotion))return;
    const {start,end:next}=entry;
    if(typeof start!=='number'||typeof next!=='number'||!Number.isInteger(start)||!Number.isInteger(next)||start<end||next<=start||next>text.length)return;
    const mark=document.createElement('span');
    mark.dataset.emotion=entry.emotion;
    mark.textContent=text.slice(start,next);
    content.append(text.slice(end,start),mark);
    end=next;
  }
  content.append(text.slice(end));
  annotations.replaceChildren(content);
}
function status(message:string){
  annotations.replaceChildren();
  showTone([]);
  tonePath.removeAttribute('d');
  tonePath.classList.remove('selected');
  draftPath.classList.remove('selected');
  result.removeAttribute('aria-label');
  result.textContent=message;
  for(const {card,path,score} of nodes){
    card.classList.remove('selected');
    path.classList.remove('selected');
    score.textContent='—';
    score.classList.add('pending-score');
  }
}
function reset(){
  active?.abort();active=undefined;draft.value='';draft.readOnly=true;draftStatus.textContent='';draftPath.removeAttribute('d');submit.disabled=!editor.value.trim();status(es.idle);
  for(const [i,pill] of document.querySelectorAll('#examples button').entries()) pill.setAttribute('aria-pressed',String(editor.value===examples[i][1]));
}
const strip=document.querySelector<HTMLDivElement>("#examples")!;
for(const [label,email] of examples){
  const pill=document.createElement('button');pill.textContent=label;
  pill.onclick=()=>{editor.value=email;reset();editor.focus();};
  strip.append(pill);
}
function updateEdges(){
  strip.classList.toggle('more-left',strip.scrollLeft>1);
  strip.classList.toggle('more-right',strip.scrollWidth-strip.clientWidth-strip.scrollLeft>1);
}
strip.addEventListener('scroll',updateEdges,{passive:true});
new ResizeObserver(updateEdges).observe(strip);
void document.fonts.ready.then(updateEdges);
editor.oninput=reset;
submit.onclick=async()=>{
  if(!editor.value.trim())return;
  reset();
  const controller=new AbortController();active=controller;submit.disabled=true;status(es.pending);
  try{
    const response=await fetch('/api/clasificar',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:editor.value}),signal:controller.signal});
    const body:unknown=await response.json();
    if(active!==controller)return;
    if(!response.ok){status(record(body)&&body.code==='missing_key'?es.key:es.error);return;}
    const rows=parseAnswer(body);
    for(const {card,path,value,score} of nodes){
      const row=rows.find(item=>item.value===value)!;
      const chosen=value===rows[0].value;
      card.classList.toggle('selected',chosen);
      path.classList.toggle('selected',chosen);
      if(chosen) connections.append(path);
      score.classList.remove('pending-score');
      score.textContent=new Intl.NumberFormat('es-ES',{style:'percent',maximumFractionDigits:1}).format(row.probability);
    }
    const cost = document.createElement('p');
    cost.className = 'cost';
    const amount = record(body) ? body.estimatedCostUsd : null;
    cost.textContent = es.cost + ' = ' + formatCost(amount);
    const emotion=record(body) && isEmotion(body.emotion) ? body.emotion : undefined;
    if(record(body))showTone(parseAnswer(body.emotionAnswer,'emotion'));
    if(record(body))annotate(body.highlights);
    result.replaceChildren(cost);
    drawConnections();
    submit.disabled=false;
    draftStatus.textContent='Redactando…';
    try{
      const amount=await writeDraft(editor.value,rows[0].value,emotion,controller.signal);
      if(active===controller){
        const readyLabel=document.createElement('span');
        readyLabel.className='draft-ready';
        readyLabel.textContent='Enviar';
        const generationCost=document.createElement('span');
        generationCost.className='cost draft-cost';
        generationCost.textContent='Coste estimado de la respuesta = '+formatCost(amount);
        draftStatus.replaceChildren(readyLabel,generationCost);
      }
    }catch{if(active===controller)draftStatus.textContent='Se ha interrumpido la redacción del borrador.';}
    if(active===controller)draft.readOnly=false;
    result.setAttribute('aria-label','Departamento elegido: '+rows[0].value);
  }catch{if(active===controller)status(es.error);}
  finally{if(active===controller){active=undefined;submit.disabled=false;}}
};
reset();
