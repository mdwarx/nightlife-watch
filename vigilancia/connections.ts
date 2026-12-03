export function connections(flow:HTMLElement){
  const ns='http://www.w3.org/2000/svg';
  const svg=document.createElementNS(ns,'svg');svg.id='connections';svg.setAttribute('aria-hidden','true');flow.prepend(svg);
  type Link={from:HTMLElement;to:HTMLElement;path:SVGPathElement};
  const links:Link[]=[];
  function draw(){
    const origin=flow.getBoundingClientRect();
    for(const {from,to,path} of links){
      const a=from.getBoundingClientRect(),b=to.getBoundingClientRect();
      if(matchMedia('(max-width:900px)').matches){
        const x=a.left-origin.left,y=a.top+a.height/2-origin.top,end=b.left-origin.left,ey=b.top+b.height/2-origin.top;
        path.setAttribute('d',`M ${x} ${y} H 20 V ${ey} H ${end}`);
      }else{
        const x=a.right-origin.left,y=a.top+a.height/2-origin.top,end=b.left-origin.left,ey=b.top+b.height/2-origin.top;
        path.setAttribute('d',`M ${x} ${y} H ${(x+end)/2} V ${ey} H ${end}`);
      }
    }
  }
  const obs=new ResizeObserver(draw);obs.observe(flow);window.addEventListener('resize',draw);
  return {add(from:HTMLElement,to:HTMLElement){const path=document.createElementNS(ns,'path');svg.append(path);links.push({from,to,path});obs.observe(from);obs.observe(to);draw();return path}};
}
