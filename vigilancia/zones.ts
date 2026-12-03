export const zones = [
  {id:'pista', name:'Pista', x:4,y:3},
  {id:'guardarropa',name:'Guardarropa',x:20,y:14},
  {id:'acceso',name:'Acceso',x:24,y:2}
];
export const guards = [
  {id:'01',x:2,y:4}, {id:'02',x:18,y:12}, {id:'03',x:22,y:3}
];
export function nearest(zone:{x:number;y:number}){
  return guards.reduce((best,g)=>Math.hypot(g.x-zone.x,g.y-zone.y)<Math.hypot(best.x-zone.x,best.y-zone.y)?g:best);
}
export const kinds=['normal','posible pelea','posible hostigamiento','revisión manual'];
