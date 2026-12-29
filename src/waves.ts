import type { Azar } from './azar';
import type { TipoEnemigo } from './config';

/**
 * La Espora baja en racimos unidos por micelio. Cada oleada debe traer algo
 * distinto: de la 1 a la 8 están pensadas una a una y después se combinan.
 */
export type Forma = 'anillo' | 'cadena' | 'cuna' | 'cortina' | 'helice' | 'caracol' | 'libre';
export interface PlanRacimo { forma: Forma; tipos: TipoEnemigo[]; x: number; giro: number }
export type Evento = 'lluvia' | 'apagon' | 'enjambre';

const rep = (t: TipoEnemigo, n: number): TipoEnemigo[] => Array(n).fill(t);
const r = (forma: Forma, tipos: TipoEnemigo[], giro = 1, x = 270): PlanRacimo => ({ forma, tipos, x, giro });

const EVENTOS: Evento[] = ['lluvia', 'apagon', 'enjambre'];

// Oleada 3: lluvia, 7: enjambre, 8: apagón, y después van rotando
// "desfase" cambia por cuál se empieza: 0 en la partida normal, según el día en el reto
export function eventoDe(n: number, desfase = 0): Evento | null {
  const vuelta = Math.floor(n / 5) + desfase;
  if (n % 5 === 3) return EVENTOS[vuelta % 3];
  if (n % 5 === 2 && n > 5) return EVENTOS[(vuelta + 1) % 3];
  return null;
}

const FIJAS: Record<number, () => PlanRacimo[]> = {
  1: () => [r('anillo', rep('brote', 6)), r('cadena', rep('brote', 7)), r('anillo', rep('brote', 6), -1)],
  2: () => [r('cuna', rep('aguja', 5)), r('cortina', rep('brote', 6)), r('anillo', [...rep('brote', 6), 'saco'], 1, 330)],
  4: () => [r('cortina', ['costra', 'brote', 'costra', 'brote', 'costra']), r('cuna', rep('aguja', 5), -1), r('helice', rep('brote', 10)), r('anillo', [...rep('costra', 4), 'saco'], -1, 220)],
  6: () => [r('cortina', ['vaina', 'brote', 'vaina', 'brote', 'vaina']), r('helice', [...rep('brote', 8), 'costra', 'costra']), r('cuna', rep('aguja', 7)), r('cadena', [...rep('brote', 5), 'vaina', 'saco'], -1)],
};

// Para las oleadas avanzadas: molde de cada formación
const MOLDES: ((n: number) => PlanRacimo)[] = [
  () => r('anillo', [...rep('brote', 6), 'saco'], 1, 330),
  () => r('anillo', [...rep('costra', 5), 'vaina'], -1, 210),
  n => r('cadena', [...rep('brote', 6), 'costra', ...rep('saco', n > 10 ? 2 : 1)]),
  () => r('cuna', rep('aguja', 7)),
  () => r('cortina', ['costra', 'vaina', 'costra', 'vaina', 'costra']),
  () => r('helice', [...rep('brote', 8), ...rep('costra', 4)], -1),
  () => r('caracol', rep('larva', 12)),
];

export function planOleada(n: number, ev: Evento | null, azar: Azar, variar: boolean): PlanRacimo[] {
  if (ev === 'lluvia') return []; // la escoria la genera la escena
  if (ev === 'enjambre') return [1, -1, 1, -1, 1].map((g, i) => r('caracol', rep('larva', 11 + (i % 2) * 2), g, 270 - g * 70));
  if (ev === 'apagon') return [r('cadena', rep('brote', 7)), r('cortina', ['brote', 'saco', 'brote', 'saco', 'brote']), r('helice', rep('brote', 10), -1)];
  if (FIJAS[n]) {
    if (!variar) return FIJAS[n]();
    // Reto diario: los mismos racimos en otro orden, girando al revés o más a un lado
    const s = azar.de(`variar ${n}`);
    return azar.barajar(`orden ${n}`, FIJAS[n]()).map(p => ({ ...p, giro: s.pick([1, -1]), x: p.forma === 'anillo' ? s.between(200, 340) : p.x }));
  }
  return azar.barajar(`oleada ${n}`, MOLDES).slice(0, Math.min(MOLDES.length, 3 + Math.floor(n / 5))).map(f => f(n));
}

// Posición del miembro i de un racimo cuyo centro ha bajado hasta "bajada"
export function posicion(p: PlanRacimo, i: number, t: number, bajada: number): { x: number; y: number } {
  const n = p.tipos.length, k = i - (n - 1) / 2;
  switch (p.forma) {
    case 'anillo': {
      const cx = p.x + Math.sin(t * 0.7) * 60, cy = bajada - 130;
      // El último, si es distinto del resto, va protegido en el centro
      const centro = p.tipos[n - 1] !== p.tipos[0];
      if (centro && i === n - 1) return { x: cx, y: cy };
      const a = (i / (centro ? n - 1 : n)) * Math.PI * 2 + t * 0.9 * p.giro;
      return { x: cx + Math.cos(a) * 95, y: cy + Math.sin(a) * 95 };
    }
    case 'cadena':
      return { x: p.x + Math.sin(t * 1.1 - i * 0.42) * 195 * p.giro, y: bajada - 30 - i * 46 };
    case 'cortina': // fila que ondula como una tela
      return { x: p.x + k * 74 + Math.sin(t) * 70 * p.giro, y: bajada - 60 + Math.sin(t * 2.2 + i * 0.9) * 34 };
    case 'helice': { // dos hebras que se cruzan
      const lado = i % 2 ? 1 : -1, fila = Math.floor(i / 2);
      return { x: p.x + lado * Math.cos(t * 1.3 * p.giro - fila * 0.5) * 170, y: bajada - 30 - fila * 54 };
    }
    case 'caracol': {
      const a = i * 0.8 + t * 1.5 * p.giro, radio = 24 + i * 9;
      return { x: p.x + Math.sin(t * 0.9) * 80 + Math.cos(a) * radio, y: bajada - 130 + Math.sin(a) * radio };
    }
    default: // cuña
      return { x: p.x + k * 66 + Math.sin(t * 1.2) * 45 * p.giro, y: bajada - 30 - Math.abs(k) * 40 };
  }
}
