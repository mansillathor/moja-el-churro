import { musicaArchivo, nota } from './audio';

// Música original de verbena, generada al vuelo: bajo y acorde a contratiempo
// ("chun-ta"), melodía de charanga y palmas. Cada modo tiene su propia tonada.
export type Modo = 'calma' | 'combate' | 'evento' | 'jefe';

// Acordes: bajo, quinta del bajo y las tres notas del acompañamiento
const ACORDES = {
  C: [48, 43, 64, 67, 72], G: [43, 50, 62, 65, 71], F: [41, 48, 65, 69, 72], Am: [45, 40, 64, 69, 72],
  E: [40, 47, 64, 68, 71], GM: [43, 50, 62, 67, 71], Dm: [50, 45, 65, 69, 74], A: [45, 40, 64, 67, 73], Gm: [43, 50, 62, 67, 70],
} as const;
type Acorde = keyof typeof ACORDES;

// Una fila por compás, ocho corcheas. Número = nota; _ alarga la anterior; 0 = silencio
const _ = -1;
interface Pieza { acordes: Acorde[]; melodia: number[][] }
const PIEZAS: Record<Modo, Pieza> = {
  calma: { // portada: la plaza antes de abrir
    acordes: ['C', 'Am', 'F', 'G'],
    melodia: [[72, _, _, 67, _, _, 76, _], [69, _, _, 72, _, _, 71, 69], [65, _, _, 69, _, _, 72, _], [71, _, 69, _, 67, _, _, 0]],
  },
  combate: { // pasacalle alegre en do mayor
    acordes: ['C', 'G', 'G', 'C', 'F', 'C', 'G', 'C'],
    melodia: [
      [67, 72, 76, 72, 79, _, 76, _], [77, 76, 74, 71, 74, _, 67, _], [65, 67, 71, 74, 77, _, 74, _], [76, 74, 72, 67, 72, _, 0, 0],
      [69, 72, 77, 72, 81, _, 77, _], [79, 77, 76, 72, 76, _, 67, _], [74, 76, 77, 74, 71, 67, 69, 71], [72, _, 67, _, 72, _, 0, 0],
    ],
  },
  evento: { // baile acelerado en re menor
    acordes: ['Dm', 'A', 'Gm', 'A'],
    melodia: [[74, 77, 74, 69, 74, 77, 81, 77], [76, 79, 76, 73, 76, 73, 69, _], [70, 74, 79, 74, 82, 79, 74, 70], [73, 76, 79, 76, 73, 69, 0, 0]],
  },
  jefe: { // aire de plaza de toros, con cadencia andaluza
    acordes: ['Am', 'GM', 'F', 'E', 'Am', 'GM', 'F', 'E'],
    melodia: [
      [69, 69, 72, 71, 69, _, 64, _], [67, 67, 71, 69, 67, _, 62, _], [65, 67, 69, 72, 69, 67, 65, _], [64, 65, 68, 71, 68, 65, 64, _],
      [76, 74, 72, 71, 72, _, 69, _], [74, 72, 71, 69, 71, _, 67, _], [72, 71, 69, 67, 69, 72, 77, _], [76, _, 74, 72, 71, 68, 64, _],
    ],
  },
};

let modo: Modo = 'calma', tempo = 104, paso = 0, siguiente = 0, reloj: number | undefined;
const hz = (n: number) => 440 * 2 ** ((n - 69) / 12);

function tocar(p: number, t: number) {
  const pieza = PIEZAS[modo], total = Math.floor(p / 16), compas = total % pieza.acordes.length, s = p % 16;
  const [bajo, quinta, ...triada] = ACORDES[pieza.acordes[compas]], tranquila = modo === 'calma', pulso = 15 / tempo;

  // Chun (bajo, como una tuba) y ta (acorde a contratiempo, como un acordeón)
  if (s % 8 === 0) nota('triangle', hz(s === 0 ? bajo : quinta), 0.26, tranquila ? 0.2 : 0.3, t);
  if (s % 8 === 4 || (modo === 'evento' && s % 8 === 6)) for (const n of triada) nota('square', hz(n), tranquila ? 0.2 : 0.1, 0.022, t, 1500);

  if (!tranquila) {
    if (s % 8 === 0) nota('kick', 0, 0.15, 0.42, t);
    if (s % 8 === 4) nota('caja', 0, 0.09, 0.16, t);
    if (s % 4 === 2) nota('plato', 0, 0.03, 0.06, t);
    // Palmas a contratiempo con el jefe; redoble de caja al cerrar la vuelta
    if (modo === 'jefe' && [3, 6, 11, 14].includes(s)) nota('caja', 0, 0.035, 0.2, t);
    if (compas === pieza.acordes.length - 1 && s >= 12) nota('caja', 0, 0.05, 0.07 + (s - 12) * 0.03, t);
  }

  if (s % 2) return;
  const fila = pieza.melodia[compas], n = fila[s / 2];
  if (n <= 0) return;
  let largo = 1;
  while (fila[s / 2 + largo] === _) largo++;
  const dur = largo * 2 * pulso;
  if (tranquila) { nota('triangle', hz(n), dur * 1.2, 0.13, t); return; }
  // Trompeta, y en una de cada dos vueltas la segunda voz una octava abajo
  nota('sawtooth', hz(n), dur * 0.95, 0.07, t, 2200);
  if (Math.floor(total / pieza.acordes.length) % 2) nota('square', hz(n - 12), dur * 0.8, 0.03, t, 1600);
}

export const musica = {
  iniciar(m: Modo, bpm = 104) {
    if (m !== modo) paso = 0; // cada tonada empieza por el principio
    modo = m; tempo = bpm;
    if (reloj !== undefined) return;
    siguiente = 0;
    reloj = window.setInterval(() => {
      const ahora = nota.ahora();
      if (ahora === null || musicaArchivo.poner(modo)) return;
      if (siguiente < ahora) siguiente = ahora + 0.05;
      while (siguiente < ahora + 0.2) { tocar(paso++, siguiente); siguiente += 15 / tempo; }
    }, 60);
  },
  parar() { window.clearInterval(reloj); reloj = undefined; paso = 0; musicaArchivo.quitar(); },
};
