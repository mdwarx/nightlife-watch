export const choices = [
  {
    "value": "Entradas y listas",
    "description": "Venta de entradas, QR, cambios de titular, listas de invitados y enlaces de venta de relaciones públicas."
  },
  {
    "value": "Reservas y eventos privados",
    "description": "Mesas VIP, botellas, grupos, cumpleaños y alquiler de la sala."
  },
  {
    "value": "Programación artística",
    "description": "Contratación de DJs, propuestas de artistas, cachés, cartel y disponibilidad artística."
  },
  {
    "value": "Producción",
    "description": "Riders, sonido, iluminación, montaje, proveedores, carga y pruebas técnicas."
  },
  {
    "value": "Sala y seguridad",
    "description": "Admisión en puerta, incidencias durante la noche, acoso, aforo y seguridad."
  },
  {
    "value": "Administración",
    "description": "Facturas, liquidaciones, cobros duplicados, reembolsos y comisiones de RRPP."
  },
  {
    "value": "RRPP y comunicación",
    "description": "Coordinación de promotores RRPP, cupos de sus grupos, captación de público y listas de equipo con puerta. También prensa, campañas y patrocinios. Las comisiones se liquidan en Administración."
  },
  {
    "value": "Personal",
    "description": "Contratación del equipo de sala, turnos, sustituciones y condiciones laborales."
  },
  {
    "value": "Legal y privacidad",
    "description": "Contratos para revisión jurídica, licencias, derechos de imagen, protección de datos y reclamaciones legales."
  },
  {
    "value": "Atención al público",
    "description": "Horarios, accesibilidad, transporte, guardarropa, objetos perdidos e información general."
  }
];
export const emotions = [
  {value:'Ilusión', description:'Anticipación positiva ante una sesión, artista, reserva o celebración que aún no ha ocurrido.'},
  {value:'Satisfacción', description:'Valoración positiva de una experiencia ya vivida en el club o de una gestión resuelta.'},
  {value:'Desconcierto', description:'No comprende una discrepancia o algo inesperado sobre su entrada, reserva o evento.'},
  {value:'Preocupación', description:'Teme una consecuencia concreta, como perder el acceso, dinero o dejar al grupo fuera.'},
  {value:'Frustración', description:'Expresa molestia o hartazgo por obstáculos, fallos repetidos o un problema sin resolver.'},
  {value:'Decepción', description:'Manifiesta desilusión o tristeza porque el evento o el servicio no cumplió sus expectativas.'},
  {value:'Neutral', description:'Consulta informativa, cortesía rutinaria o señales ambiguas.'}
];
export function isEmotion(value: unknown): value is string {
  return typeof value === 'string' && emotions.some(emotion => emotion.value === value);
}
export const record = (v:unknown): v is Record<string,unknown> => typeof v === 'object' && v !== null;
export function parseAnswer(answer:unknown, name:'department'|'emotion'='department') {
  const options = name==='emotion' ? emotions : choices;
  if (!record(answer) || answer.type !== 'choice' || answer.name !== name ||
      !options.some(c=>c.value===answer.choice) || !Array.isArray(answer.probabilities)) throw Error('Invalid answer');
  const rows = options.map(({value})=>{
    const row:unknown = answer.probabilities instanceof Array && answer.probabilities.find((r:unknown)=>record(r)&&r.value===value);
    if(!record(row)||typeof row.probability!=='number'||!Number.isFinite(row.probability)||row.probability<0||row.probability>1) throw Error('Invalid probability');
    return {value, probability:row.probability};
  });
  if(answer.probabilities.length!==rows.length || Math.abs(rows.reduce((sum,r)=>sum+r.probability,0)-1)>0.001) throw Error('Invalid distribution');
  return rows.sort((a,b)=>Number(b.value===answer.choice)-Number(a.value===answer.choice)||b.probability-a.probability);
}
