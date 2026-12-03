import {connections} from './connections.js';
import {guards,kinds,zones} from './zones.js';
const app=document.querySelector<HTMLElement>('#app')!;
function element<K extends keyof HTMLElementTagNameMap>(tag:K,parent:HTMLElement,text=''){
  const e=document.createElement(tag);e.textContent=text;parent.append(e);return e;
}
function object(v:unknown):v is Record<string,unknown>{return typeof v==='object'&&v!==null}
async function receiver(){
  document.body.classList.add('inbox');
  const id=new URLSearchParams(location.search).get('id')??'01';
  if(!guards.some(g=>g.id===id)){element('p',app,'Puesto desconocido.');return}
  element('h2',app,'Avisos · Vigilante '+id);
  const back=element('a',app,'Volver a cámaras');back.href='/';
  const list=element('div',app);
  async function poll(){try{
    const response=await fetch('/monitor/inbox?guard='+id);
    const rows:unknown=await response.json();if(!response.ok||!Array.isArray(rows))throw Error();
    list.replaceChildren();if(!rows.length)element('p',list,'Sin avisos recientes.');
    for(const row of rows){if(!object(row)||typeof row.image!=='string'||typeof row.time!=='number')continue;
      const fig=element('figure',list);element('h2',fig,row.zone+' · '+row.kind);
      const img=element('img',fig);img.src=row.image;img.alt='Captura de la cámara de '+row.zone;
      element('figcaption',fig,new Date(row.time).toLocaleTimeString('es-ES')+' · '+row.observation)}
  }catch{list.textContent='Bandeja temporalmente desconectada.'}setTimeout(poll,2000)}
  await poll();
}
function cameras(){
  const paths=connections(app);
  function stage(title:string){const section=element('section',app);element('h2',section,title);return section}
  const feeds=stage('Cámaras de sala'),grid=element('div',feeds);
  const control=element('button',feeds,'Iniciar supervisión');control.id='submit';let running=false;
  element('small',feeds,'Escenas simuladas · Análisis con OpenAI');
  const related=element('a',feeds,'Demo de correos');related.href='/correo';related.className='related';
  const observation=stage('Observación'),panel=element('div',observation);panel.className='panel';
  const image=element('img',panel);image.hidden=true;image.alt='Fotograma analizado';
  const status=element('p',panel,'Esperando análisis.');status.setAttribute('role','status');
  const classification=stage('Clasificación'),stations=stage('Puesto de seguridad');
  const nav=element('nav',stations);
  const receivers=guards.map(g=>{const a=element('a',nav,'Vigilante '+g.id);a.className='node';a.href='/guardia?id='+g.id;a.target='_blank';a.rel='noopener';return {id:g.id,a}});
  const outcomes=kinds.map(kind=>{const node=element('div',classification,kind);node.className='node';return {kind,node,path:paths.add(panel,node),destinations:kind==='normal'?[]:receivers.map(r=>({...r,path:paths.add(node,r.a)}))}});
  function reset(){app.querySelectorAll('.selected').forEach(el=>el.classList.remove('selected'))}
  let focusedZone=zones[0].id;
  const jobs=zones.map(zone=>{
    const card=element('article',grid);card.className='camera';element('h3',card,zone.name);
    const incoming=paths.add(card,panel);
    const video=element('video',card);
    video.autoplay=true;video.muted=true;video.loop=true;video.playsInline=true;
    video.src='/escenas/'+zone.id+'.mp4';
    const canvas=document.createElement('canvas');canvas.width=640;canvas.height=360;
    const ctx=canvas.getContext('2d')!;

    const badge=element('span',card,'En espera');badge.className='badge';
    const focus=element('button',card);focus.className='focus-camera';focus.ariaLabel='Ver análisis de '+zone.name;
    let latest:{kind:string;observation:string;guard:unknown;frame:string}|undefined;
    function display(){
      if(focusedZone!==zone.id)return;
      reset();card.classList.add('selected');incoming.classList.add('selected');
      image.hidden=!latest;
      status.textContent=latest?.observation??badge.textContent;
      if(!latest)return;
      image.src=latest.frame;
      const selected=outcomes.find(o=>o.kind===latest?.kind);
      selected?.node.classList.add('selected');selected?.path.classList.add('selected');
      const target=selected?.destinations.find(d=>d.id===latest?.guard);
      target?.a.classList.add('selected');target?.path.classList.add('selected');
    }
    focus.onclick=()=>{focusedZone=zone.id;display()};
    video.onerror=()=>{badge.textContent='Cámara no disponible';display()};
    function snapshot(){ctx.drawImage(video,0,0,canvas.width,canvas.height);return canvas.toDataURL('image/jpeg',.72)}
    return async()=>{
      if(video.readyState<2||video.paused){try{await video.play()}catch{badge.textContent='Cámara no disponible.';return}}
      badge.textContent='Analizando…';if(!latest)display();
      const first=snapshot();await new Promise(r=>setTimeout(r,850));
      if(!running){badge.textContent='En pausa';display();return}
      const second=snapshot();
      try{const response=await fetch('/monitor/analyze',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({zone:zone.id,frames:[first,second]})});
        const data:unknown=await response.json();if(!object(data)||!response.ok)throw Error(object(data)&&typeof data.error==='string'?data.error:'Análisis no disponible.');
        if(typeof data.kind!=='string'||typeof data.observation!=='string')throw Error('Respuesta no válida.');
        latest={kind:data.kind,observation:data.observation,guard:data.guard,frame:second};
        badge.textContent=data.kind;display();
      }catch(e){badge.textContent=e instanceof Error?e.message:'Análisis no disponible.';display()}
    }
  });
  let active=false;
  control.onclick=async()=>{if(active){running=false;control.disabled=true;return}
    active=true;running=true;control.textContent='Detener supervisión';
    try{await Promise.all(jobs.map(async job=>{while(running){await job();if(running)await new Promise(r=>setTimeout(r,3500))}}))}
    finally{active=false;control.disabled=false;control.textContent='Iniciar supervisión'}
  };

}
if(location.pathname==='/guardia')void receiver();else cameras();
