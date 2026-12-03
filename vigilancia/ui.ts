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
  element('p',app,'Cada cámara comienza con una escena esquemática. Puedes cargar un vídeo autorizado. Al iniciar el análisis se envían dos fotogramas por turno a OpenAI.').className='muted';
  const control=element('button',app,'Iniciar supervisión');let running=false;
  const grid=element('div',app);grid.id='grid';
  const jobs=zones.map((zone,index)=>{
    const card=element('article',grid);element('h2',card,zone.name);
    const canvas=element('canvas',card);canvas.width=640;canvas.height=360;
    const ctx=canvas.getContext('2d')!;
    const scenario=element('select',card);scenario.ariaLabel='Escena simulada en '+zone.name;
    for(const name of ['Actividad habitual','Forcejeo simulado','Bloqueo del paso'])element('option',scenario,name);
    const label=element('label',card,'Vídeo de la cámara');const file=element('input',label);file.type='file';file.accept='video/*';
    const video=document.createElement('video');video.muted=true;video.loop=true;video.playsInline=true;
    const status=element('p',card,'Esperando análisis.');status.setAttribute('role','status');
    let url='';let revision=0;scenario.onchange=()=>{revision++};
    file.onchange=async()=>{revision++;if(url)URL.revokeObjectURL(url);url=file.files?.[0]?URL.createObjectURL(file.files[0]):'';scenario.disabled=Boolean(url);
      if(url){video.src=url;try{await video.play()}catch{status.textContent='No se pudo reproducir este archivo.'}}else{video.removeAttribute('src');video.load()}};
    function draw(ms:number){
      const t=ms/1000;ctx.fillStyle=['#243334','#303038','#263238'][index];ctx.fillRect(0,0,640,360);
      if(url){if(video.readyState>=2)ctx.drawImage(video,0,0,640,360)}
      else{
        ctx.strokeStyle='#4b5957';ctx.lineWidth=1;for(let x=0;x<640;x+=40){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,360);ctx.stroke()}
        for(let y=0;y<360;y+=40){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(640,y);ctx.stroke()}
        for(let i=0;i<8;i++){const action=scenario.selectedIndex;
          let x=82+(i%4)*150+Math.sin(t*.6+i)*16,y=120+Math.floor(i/4)*137+Math.cos(t+i)*8;
          if(action&&i<2){x=286+i*55+Math.sin(t*(action===1?6:1))*8*(i?1:-1);y=173+i*4}
          ctx.strokeStyle=i%2?'#86b4bd':'#d7c7af';ctx.lineWidth=9;ctx.lineCap='round';
          ctx.beginPath();ctx.moveTo(x-15,y+8);ctx.lineTo(x,y+3);ctx.lineTo(x+15,y+8);
          if(action&&i<2)ctx.lineTo(x+(i?-34:34),y+Math.sin(t*5)*8);ctx.stroke();
          ctx.fillStyle='#ded9cc';ctx.beginPath();ctx.arc(x,y-4,9,0,2*Math.PI);ctx.fill();
        }
      }
      requestAnimationFrame(draw)
    }requestAnimationFrame(draw);
    return async()=>{if(url&&(video.paused||video.readyState<2))return;
      const version=revision;status.textContent='Analizando fotogramas…';
      const first=canvas.toDataURL('image/jpeg',.72);await new Promise(r=>setTimeout(r,850));
      if(!running||version!==revision){status.textContent='Análisis cancelado.';return}
      try{const response=await fetch('/monitor/analyze',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({zone:zone.id,frames:[first,canvas.toDataURL('image/jpeg',.72)]})});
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
