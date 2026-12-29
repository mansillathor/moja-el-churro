import { nota } from './audio';

// Música original por pasos, generada al vuelo. Gana capas según la tensión:
// calma (solo bajo), combate (batería y arpegio), evento (sincopada) y jefe.
export type Modo = 'calma' | 'combate' | 'evento' | 'jefe';

const RAICES: Record<Modo, number[]> = { calma: [38, 38, 34, 36], combate: [38, 41, 34, 36], evento: [40, 39, 40, 43], jefe: [38, 39, 38, 44] };
const BAJO: Record<Modo, string> = { calma: 'x.....x...x.....', combate: 'x.xx..x.x.xx..xo', evento: 'x..x..x.o..x..x.', jefe: 'xxoxxxoxxxoxxoxo' };
const ARPEGIO: Record<Modo, number[]> = { calma: [], combate: [0, -1, 7, 12, -1, 15, -1, 12], evento: [0, 6, -1, 13, -1, 6, 12, -1], jefe: [0, 1, 7, -1, 13, 12, -1, 7] };

let modo: Modo = 'calma', tempo = 104, paso = 0, siguiente = 0, reloj: number | undefined;
const hz = (n: number) => 440 * 2 ** ((n - 69) / 12);

function tocar(p: number, t: number) {
  const compas = Math.floor(p / 16) % 4, s = p % 16, raiz = RAICES[modo][compas];
  const b = BAJO[modo][s];
  if (b !== '.') nota('sawtooth', hz(raiz + (b === 'o' ? 12 : 0)), 0.16, 0.13, t, 520);
  if (modo !== 'calma') {
    if (s % (modo === 'jefe' ? 4 : 8) === 0 || (modo === 'evento' && s === 6)) nota('kick', 0, 0.16, 0.5, t);
    if (s % 8 === 4) nota('caja', 0, 0.12, 0.22, t);
    if (s % 2 === 0 || modo === 'jefe') nota('plato', 0, 0.03, s % 4 === 2 ? 0.1 : 0.05, t);
  }
  const a = ARPEGIO[modo][Math.floor(s / 2)];
  // El arpegio descansa un compás de cada cuatro para no cansar
  if (s % 2 === 0 && a !== undefined && a >= 0 && (compas !== 3 || modo === 'jefe')) nota('square', hz(raiz + 24 + a), 0.12, 0.035, t);
  if (modo === 'calma' && s === 0) nota('triangle', hz(raiz + 31), 1.6, 0.09, t);
}

export const musica = {
  iniciar(m: Modo, bpm = 104) {
    modo = m; tempo = bpm;
    if (reloj !== undefined) return;
    siguiente = 0;
    reloj = window.setInterval(() => {
      const ahora = nota.ahora();
      if (ahora === null) return;
      if (siguiente < ahora) siguiente = ahora + 0.05;
      while (siguiente < ahora + 0.2) { tocar(paso++, siguiente); siguiente += 15 / tempo; }
    }, 60);
  },
  parar() { window.clearInterval(reloj); reloj = undefined; paso = 0; },
};
