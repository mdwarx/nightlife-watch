import {guards,zones} from './zones.js';
const app=document.querySelector<HTMLElement>('#app')!;
function element<K extends keyof HTMLElementTagNameMap>(tag:K,parent:HTMLElement,text=''){
  const e=document.createElement(tag);e.textContent=text;parent.append(e);return e;
}
function object(v:unknown):v is Record<string,unknown>{return typeof v==='object'&&v!==null}
async function receiver(){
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
  element('p',app,'Supervisión de sala · Simulación local');
  element('p',app,'Las tres cámaras reproducen escenas simuladas incluidas en la demo. Al iniciar el análisis se envían dos fotogramas por turno a OpenAI.').className='muted';
  const control=element('button',app,'Iniciar supervisión');let running=false;
  const grid=element('div',app);grid.id='grid';
  const jobs=zones.map(zone=>{
    const card=element('article',grid);element('h2',card,zone.name);
    const video=element('video',card);
    video.autoplay=true;video.muted=true;video.loop=true;video.playsInline=true;
    video.src='/escenas/'+zone.id+'.mp4';
    const canvas=document.createElement('canvas');canvas.width=640;canvas.height=360;
    const ctx=canvas.getContext('2d')!;
    const status=element('p',card,'Esperando análisis.');status.setAttribute('role','status');
    video.onerror=()=>{status.textContent='No se pudo reproducir la escena.'};
    function snapshot(){ctx.drawImage(video,0,0,canvas.width,canvas.height);return canvas.toDataURL('image/jpeg',.72)}
    return async()=>{
      if(video.readyState<2||video.paused){try{await video.play()}catch{status.textContent='Cámara no disponible.';return}}
      status.textContent='Analizando fotogramas…';
      const first=snapshot();await new Promise(r=>setTimeout(r,850));
      if(!running){status.textContent='Análisis cancelado.';return}
      try{const response=await fetch('/monitor/analyze',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({zone:zone.id,frames:[first,snapshot()]})});
        const data:unknown=await response.json();if(!object(data)||!response.ok)throw Error(object(data)&&typeof data.error==='string'?data.error:'Análisis no disponible.');
        status.textContent=String(data.kind)+(data.guard?' · Aviso en el puesto '+data.guard:'')+' · '+data.observation;
      }catch(e){status.textContent=e instanceof Error?e.message:'Análisis no disponible.'}
    }
  });
  let active=false;
  control.onclick=async()=>{if(active){running=false;control.disabled=true;return}
    active=true;running=true;control.textContent='Detener supervisión';
    try{while(running){for(const job of jobs){if(!running)break;await job()}if(running)await new Promise(r=>setTimeout(r,4000))}}
    finally{active=false;control.disabled=false;control.textContent='Iniciar supervisión'}
  };
  element('h2',app,'Puestos de seguridad');const nav=element('nav',app);nav.className='row';
  for(const g of guards){const a=element('a',nav,'Vigilante '+g.id);a.href='/guardia?id='+g.id;a.target='_blank';a.rel='noopener'}
}
if(location.pathname==='/guardia')void receiver();else cameras();
