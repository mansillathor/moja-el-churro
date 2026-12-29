// Logros: retos que se guardan solo en este navegador
export const LOGROS = {
  primero: { nombre: 'PRIMER TEMPLE', reto: 'VENCE A UN JEFE' },
  trio: { nombre: 'TRES DE TRES', reto: 'VENCE A 3 JEFES EN UNA PARTIDA' },
  martillo: { nombre: 'A PURO MARTILLO', reto: 'VENCE A UN JEFE SIN USAR BOMBAS' },
  intacto: { nombre: 'INTOCABLE', reto: 'VENCE A UN JEFE SIN PERDER FUEGOS' },
  cadena: { nombre: 'CADENA', reto: 'LLEGA A UN COMBO DE 20' },
  eterna: { nombre: 'CADENA ETERNA', reto: 'LLEGA A UN COMBO DE 60' },
  rojo: { nombre: 'MANO DE HIERRO', reto: '100 BAJAS AL ROJO EN UNA PARTIDA' },
  fria: { nombre: 'CABEZA FRIA', reto: 'OLEADA 6 SIN BLOQUEAR LA FORJA' },
  bombazo: { nombre: 'BOMBAZO', reto: 'DESTRUYE 8 ENEMIGOS CON UNA BOMBA' },
  oscuras: { nombre: 'A OSCURAS', reto: 'SUPERA UN APAGON SIN PERDER FUEGOS' },
  veterano: { nombre: 'VETERANO', reto: 'LLEGA A LA OLEADA 10' },
  leyenda: { nombre: 'LEYENDA', reto: 'LLEGA A LA OLEADA 20' },
} as const;
export type Logro = keyof typeof LOGROS;
export const TODOS = Object.keys(LOGROS) as Logro[];

const CLAVE = 'churro.logros';

function cargar(): Set<Logro> {
  try {
    const l: unknown = JSON.parse(localStorage.getItem(CLAVE) ?? '[]');
    if (Array.isArray(l)) return new Set(TODOS.filter(t => l.includes(t)));
  } catch { /* sin almacenamiento o datos dañados */ }
  return new Set();
}

const ganados = cargar();
export const tieneLogro = (l: Logro) => ganados.has(l);
export const totalLogros = () => ganados.size;

/** Devuelve true solo la primera vez que se consigue */
export function ganarLogro(l: Logro): boolean {
  if (ganados.has(l)) return false;
  ganados.add(l);
  try { localStorage.setItem(CLAVE, JSON.stringify([...ganados])); } catch { /* sin almacenamiento */ }
  return true;
}
