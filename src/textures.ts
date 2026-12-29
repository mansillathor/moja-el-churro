import Phaser from 'phaser';
import { ANCHO, MEJORAS, PIXEL, type TipoMejora } from './config';

const PALETA: Record<string, string> = {
  w: '#a8a0b8', W: '#fff6e6', m: '#6b3416', M: '#a85a28', b: '#cfc6d8', K: '#1c0f14', R: '#e8453a', // loza y chocolate
  s: '#6e7686', S: '#c3ccd6',                 // acero
  o: '#7a3418', O: '#d07a34', L: '#ffc58a',   // cobre
  p: '#6b4220', P: '#c98a45', Q: '#f0c078',   // pan
  z: '#4fa8c8', Z: '#a8e4f4',                 // tarro de cristal y alas
  c: '#8a82a0', C: '#e4deee', H: '#ffffff', r: '#b8b0cc', // terrón
  // Colores que usan los jefes, que aún no tienen dibujo propio
  a: '#7a6e96',                               // mosca
  g: '#3f7a1c', G: '#7cc42a', v: '#6a2bb0', V: '#a855f0',
};

// Taza de chocolate: dibujo entero, por el asa
const BROTE = [
  '..mmmmmmmmm.....', '.mMMmmmmmMMm....', 'wmmmmmmmmmmmw...', 'wWWWWWWWWWWWwbb.', 'wWWWWWWWWWWWw.bb', 'wWKKWWWWWKKWw..b',
  'wWWKKWWWKKWWw..b', 'wWWWWWWWWWWWw.bb', '.wWWKKKKKWWwbbb.', '.wWWWWWWWWWw....', '..wwWWWWWww.....', 'bbbbbbbbbbbbb...',
];
// En los demás basta medio dibujo: la otra mitad es el reflejo
const AGUJA = [ // cucharilla que cae en picado
  '...sS', '....S', '....S', '....S', '....S', '...sS', '..sSS', '.sSSS', '.sSKK', '.sSKK', '.sSSS', '..sSS', '...ss',
];
const SACO = [ // chocolatera de cobre
  '.......oo', '.....oooo', '...oOOOOO', '.ooOOLLLL', 'ooooooooo', '.oOLOOOOO', 'ooOLOKKOO', 'o.OLOOKKO', 'ooOOOOOOO',
  '.oOOOOKKK', '.oOOOKMMM', '.oOOOKMMM', '..oOOOKKK', '..ooOOOOO', '...oooooo',
];
const COSTRA = [ // pan duro
  '....pppp', '..ppPPPP', '.pPPQPPP', 'pPPQPPPQ', 'pPPPPPQP', 'pPKKPPPP', 'pPPKKPPP', 'pPPPPPPK', 'ppPPPPKK', '.ppPPPPP', '..pppppp',
];
const VAINA = [ // bote de azúcar con moscas dentro
  '....sss', '..sSSSS', '..sssss', '..zZZZZ', '.zZZZZZ', '.zZKKZZ', '.zZZKKZ', '.zZZZZZ', '.zZZZKK', '.zWWWWW', '.zWWWHW', '.zWHWWW', '.zWWWWW', '.zzWWWW', '..zzzzz',
];
const ESQUIRLA = ['.......v', '.....vvV', '...vvVVW', '.vvVVWWW', 'vVVVVVWW', '.vvVVVVV', '...vvvVV', '.....vvv'];
const LARVA = ['ZZ...', 'ZZZaa', '.ZZaa', '..aRR', '.aaRR', 'a.aaa', '..a.a']; // mosca
const ESCORIA = [ // terrón de azúcar
  '..ccccc', '.cHHHHH', 'cHHCHHH', 'cHCCCCC', 'cCCrCCC', 'cCCCCCr', 'cCrCCCC', 'cCCCCrC', 'crCCCCC', '.crrrrr', '..ccccc',
];

// [x, y, ancho, alto, color]
type Rect = [number, number, number, number, string];
const C = { osc: '#2a2430', ace: '#59606e', cla: '#98a2b0', cob: '#9c4a22', cob2: '#d9843a', luz: '#ffc58a', bra: '#ff7a1a', ama: '#ffe06a' };

// Churrero: gorro alto, bigote, camisa blanca y delantal rojo
const BLA = '#fff6e6', GRI = '#b8aec4', PIEL = '#f0b080', PIE2 = '#c07848', PELO = '#3a2018', ROJ = '#d8382e', ROJ2 = '#96201e';
const BRASA: Rect[] = [
  // gorro
  [8, 0, 10, 4, BLA], [7, 1, 12, 2, BLA], [9, 4, 8, 2, BLA], [9, 5, 8, 1, GRI], [11, 1, 1, 3, GRI], [14, 1, 1, 3, GRI],
  // cara
  [8, 6, 10, 6, PIEL], [7, 7, 1, 3, PIE2], [18, 7, 1, 3, PIE2], [8, 6, 1, 3, PELO], [17, 6, 1, 3, PELO],
  [10, 7, 2, 1, PELO], [14, 7, 2, 1, PELO], [10, 8, 1, 1, C.osc], [15, 8, 1, 1, C.osc], [12, 8, 2, 2, PIE2],
  [9, 10, 8, 1, PELO], [8, 9, 1, 1, PELO], [17, 9, 1, 1, PELO],
  // camisa, brazos y pañuelo
  [6, 12, 14, 9, BLA], [4, 13, 3, 5, BLA], [19, 13, 3, 4, BLA], [4, 17, 3, 1, GRI], [4, 18, 4, 2, PIEL], [10, 12, 6, 1, ROJ],
  // delantal con bolsillo
  [8, 14, 10, 9, ROJ], [9, 13, 1, 1, ROJ], [16, 13, 1, 1, ROJ], [17, 14, 1, 9, ROJ2], [11, 17, 4, 3, ROJ2], [11, 17, 4, 1, BLA],
  // piernas y zapatos
  [8, 23, 4, 3, '#3a4460'], [14, 23, 4, 3, '#3a4460'], [6, 26, 6, 2, C.osc], [14, 26, 6, 2, C.osc],
];
// Perol de cobre con el aceite
const YUNQUE: Rect[] = [
  [2, 0, 19, 1, C.luz], [0, 1, 23, 1, C.cob2], [0, 2, 2, 2, C.cob], [21, 2, 2, 2, C.cob], [2, 2, 19, 4, C.cob2], [2, 2, 1, 4, C.luz], [17, 2, 4, 4, C.cob],
  [4, 6, 15, 1, C.cob], [6, 7, 2, 2, C.osc], [15, 7, 2, 2, C.osc], [9, 7, 2, 2, C.bra], [12, 8, 2, 1, C.ama],
];
// Espumadera: el mango acaba abajo, en el punto de giro
const MARTILLO: Rect[] = [
  [4, 5, 2, 9, C.ace], [4, 5, 1, 9, C.cla], [1, 0, 8, 6, C.cla], [0, 1, 10, 4, C.cla], [1, 0, 8, 1, '#e8edf2'], [9, 2, 1, 3, C.ace],
  [2, 2, 1, 1, C.osc], [5, 2, 1, 1, C.osc], [7, 2, 1, 1, C.osc], [3, 4, 1, 1, C.osc], [6, 4, 1, 1, C.osc],
];
// Jarra de chocolate: es la "bomba"
const JARRA: Rect[] = [
  [1, 2, 9, 12, BLA], [0, 2, 2, 2, BLA], [9, 3, 1, 11, GRI], [1, 13, 9, 1, GRI], [2, 1, 7, 2, '#a85a28'], [3, 0, 4, 1, '#d08a50'],
  [3, 3, 2, 5, '#6b3416'], [6, 3, 1, 3, '#6b3416'], [10, 5, 2, 1, GRI], [12, 6, 1, 4, GRI], [10, 10, 2, 1, GRI],
];

// Iconos de las mejoras, 9x9
const ICONOS: Record<string, string[]> = {
  abanico: ['1...1...1', '1...1...1', '.1..1..1.', '.1..1..1.', '..1.1.1..', '..1.1.1..', '...111...', '...111...', '....1....'],
  fuelle: ['....1....', '....1....', '...111...', '...111...', '..11111..', '.1111111.', '.1111111.', '.1111111.', '..11111..'],
  perfora: ['....1....', '...111...', '..11111..', '.1111111.', '....1....', '.1111111.', '....1....', '....1....', '....1....'],
  temple: ['11.111.11', '111111111', '111111111', '111111111', '.1111111.', '.1111111.', '..11111..', '...111...', '....1....'],
  martillo: ['.1.1.1...', '.1.1.1...', '.........', '1111111..', '111111111', '1111111.1', '111111111', '.11111...', '1111111..'],
};

// Jefe: la Matriz, un hongo catedral coronado de cristales. Se calcula por píxel.
function matriz(s: Phaser.Scene, clave: string, modo: 'cerrado' | 'abierto' | 'blanco') {
  const W = 46, H = 42, P = 4;
  const color = (x: number, y: number): string | null => {
    const d = Math.abs(x + 0.5 - W / 2);
    // ojo
    const o = (d / 8) ** 2 + ((y - 20) / 5) ** 2;
    if (o < 1.5 && y > 13) {
      if (o > 1) return '#4a1550';
      if (modo === 'cerrado') return y === 20 ? '#170a1c' : '#7d3a86';
      return d < 1.6 ? '#170a1c' : o < 0.35 ? '#fff0b8' : '#ff5fa8';
    }
    // sombrero
    const c = (d / 22) ** 2 + ((y - 23) / 15) ** 2;
    if (c < 1 && y < 25) {
      const lunar = [[11, 14], [17, 20], [5, 11]].some(([a, b]) => (d - a) ** 2 + (y - b) ** 2 < 4.5);
      if (lunar) return '#d8ff6a';
      return c > 0.86 ? '#2c5a14' : c > 0.62 || y > 22 ? '#4f8f22' : '#7cc42a';
    }
    // cristales de la corona
    for (const [a, alto] of [[0, 0], [8, 4], [15, 9]]) {
      const m = (y - alto) * 0.32;
      if (y >= alto && y < 20 && Math.abs(d - a) < m + 0.6) return d - a < -0.3 ? '#ecc9ff' : d - a < m * 0.4 ? '#a855f0' : '#6a2bb0';
    }
    // láminas, tallo y raíces
    if (y >= 25 && y < 28 && d < 20 - (y - 25) * 3) return Math.floor(d) % 2 ? '#6a2bb0' : '#3a1450';
    if (y >= 28 && y < 34 && d < 9 - (y - 28) * 0.5) return d > 6 ? '#7d6a55' : '#c9b79a';
    if (y >= 33) for (const [a, l] of [[1, 41], [4, 39], [7, 36]]) if (y < l && Math.abs(d - a - Math.sin(y) * 0.6) < 0.9) return '#c9b79a';
    return null;
  };
  lienzo(s, clave, W * P, H * P, c => {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const k = color(x, y);
      if (k) { c.fillStyle = modo === 'blanco' ? '#ffffff' : k; c.fillRect(x * P, y * P, P, P); }
    }
  });
}

// Segundo jefe: geoda partida, roca por fuera y cristal con núcleo brillante por dentro
function geoda(s: Phaser.Scene, clave: string, blanco: boolean) {
  const W = 38, P = 4, m = W / 2;
  lienzo(s, clave, W * P, W * P, c => {
    for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
      const dx = x + 0.5 - m, dy = y + 0.5 - m, a = Math.atan2(dy, Math.abs(dx));
      const borde = 17 + Math.sin(a * 7) * 1.2 + Math.cos(a * 3) * 0.8, d = Math.hypot(dx, dy);
      if (d > borde) continue;
      const faceta = Math.floor(((a + Math.PI) / Math.PI) * 9);
      let k: string;
      if (d > borde - 2) k = '#2b2838';
      else if (d > borde - 5) k = dy < -4 ? '#7d7890' : '#565168';
      else if (d > borde - 6.2) k = '#e8e0ff';
      else if (d > 7) k = ['#1f6f9c', '#2f9cc8', '#6fd6f0'][(faceta + (d > 10 ? 1 : 0)) % 3];
      else if (d > 5.4) k = '#123a5a';
      else k = d < 2.2 ? '#ffffff' : d < 4 ? '#ffd0f0' : '#ff5fc0';
      c.fillStyle = blanco ? '#ffffff' : k;
      c.fillRect(x * P, y * P, P, P);
    }
  });
}

// Tercer jefe: prensa de la fundición tomada por la Espora
function prensa(s: Phaser.Scene, clave: string, modo: 'cerrado' | 'abierto' | 'blanco') {
  const P = 4;
  lienzo(s, clave, 36 * P, 36 * P, c => {
    const r = (x: number, y: number, w: number, h: number, col: string) => {
      c.fillStyle = modo === 'blanco' ? '#ffffff' : col; c.fillRect(x * P, y * P, w * P, h * P);
    };
    r(11, 0, 14, 5, C.osc); r(12, 0, 12, 4, C.ace); r(12, 0, 3, 4, C.cla);        // anclaje
    r(2, 5, 32, 22, C.osc); r(3, 5, 30, 21, C.ace); r(3, 5, 30, 2, C.cla); r(3, 5, 2, 21, C.cla); // cuerpo
    r(4, 24, 28, 2, '#3f4552');
    for (const [x, y] of [[6, 9], [29, 9], [6, 21], [29, 21]]) r(x, y, 2, 2, C.luz);
    r(9, 10, 18, 12, C.osc);                                                      // boca del horno
    if (modo === 'cerrado') {
      for (let y = 11; y < 21; y += 2) { r(10, y, 16, 1, '#7d8696'); r(10, y + 1, 16, 1, '#3f4552'); }
    } else {
      r(10, 11, 16, 10, '#c23a10'); r(11, 13, 14, 8, C.bra); r(13, 15, 10, 6, C.ama); r(16, 17, 4, 4, '#ffffff');
    }
    r(0, 27, 36, 9, C.osc); r(1, 27, 34, 8, '#747d8c'); r(1, 27, 34, 1, C.cla);   // maza
    for (let x = 1; x < 35; x += 6) for (let i = 0; i < 4; i++) r(Math.min(34, x + i), 30 + i, Math.min(3, 35 - x - i), 1, C.cob2);
    // hongos y cristales que la invaden
    for (const [x, y, w] of [[1, 3, 8], [27, 2, 8], [30, 15, 6]]) {
      r(x + 1, y, w - 2, 1, '#7cc42a'); r(x, y + 1, w, 2, '#7cc42a'); r(x + 1, y + 1, 2, 1, '#d8ff6a'); r(x, y + 3, w, 1, '#3f7a1c');
    }
    r(0, 14, 2, 6, '#a855f0'); r(1, 11, 2, 7, '#6a2bb0'); r(0, 16, 1, 3, '#ecc9ff');
  });
}

// Letras 5x7 del título
const LETRAS: Record<string, string[]> = {
  M: ['10001', '11011', '11111', '11111', '11011', '11011', '11011'],
  O: ['01110', '11011', '11011', '11011', '11011', '11011', '01110'],
  J: ['00111', '00011', '00011', '00011', '11011', '11011', '01110'],
  A: ['01110', '11011', '11011', '11111', '11011', '11011', '11011'],
  E: ['11111', '11000', '11000', '11110', '11000', '11000', '11111'],
  L: ['11000', '11000', '11000', '11000', '11000', '11000', '11111'],
  C: ['01111', '11000', '11000', '11000', '11000', '11000', '01111'],
  H: ['11011', '11011', '11011', '11111', '11011', '11011', '11011'],
  U: ['11011', '11011', '11011', '11011', '11011', '11011', '01110'],
  R: ['11110', '11011', '11011', '11110', '11110', '11011', '11011'],
};

function lienzo(s: Phaser.Scene, clave: string, w: number, h: number, pinta: (c: CanvasRenderingContext2D) => void) {
  const t = s.textures.createCanvas(clave, w, h);
  if (!t) return;
  pinta(t.getContext());
  t.refresh();
}

function enemigo(s: Phaser.Scene, clave: string, filas: string[], cambio: Record<string, string> = {}, entero = false) {
  const m = filas[0].length / (entero ? 2 : 1);
  // La versión "_b" es la silueta blanca del destello de impacto
  for (const blanco of [false, true]) {
    lienzo(s, clave + (blanco ? '_b' : ''), m * 2 * PIXEL, filas.length * PIXEL, c => {
      filas.forEach((f, y) => [...f].forEach((k, x) => {
        if (k === '.') return;
        c.fillStyle = blanco ? '#ffffff' : cambio[k] ?? PALETA[k];
        c.fillRect(x * PIXEL, y * PIXEL, PIXEL, PIXEL);
        if (!entero) c.fillRect((m * 2 - 1 - x) * PIXEL, y * PIXEL, PIXEL, PIXEL);
      }));
    });
  }
}

// Palabra del título en una sola imagen
function palabra(s: Phaser.Scene, clave: string, texto: string, p: number, tonos: string[], sombra: string, azucar = false) {
  const b = Math.max(3, Math.round(p / 4)), paso = 6 * p;
  lienzo(s, clave, paso * texto.length - p + b * 2, 7 * p + b * 2, c => {
    const cada = (f: (x: number, y: number, px: number, filas: string[]) => void) => [...texto].forEach((k, i) =>
      LETRAS[k].forEach((r, y) => [...r].forEach((v, x) => { if (v === '1') f(x, y, i * paso + x * p, LETRAS[k]); })));
    c.fillStyle = sombra;
    cada((_x, y, px) => c.fillRect(px + b, y * p + b, p + b, p + b));
    cada((x, y, px, filas) => {
      c.fillStyle = tonos[y];
      c.fillRect(px, y * p, p, p);
      c.fillStyle = 'rgba(255,255,255,.55)'; // bisel de luz
      if (filas[y - 1]?.[x] !== '1') c.fillRect(px, y * p, p, b);
      if (filas[y][x - 1] !== '1') c.fillRect(px, y * p, b, p);
      // Granos de azúcar por encima, siempre en el mismo sitio
      if (azucar) for (let n = 0; n < 2; n++) {
        const q = (x * 7 + y * 13 + n * 5 + px) % 11;
        c.fillStyle = '#ffffff'; c.fillRect(px + (q * 3) % (p - 3), y * p + (q * 5 + n * 4) % (p - 3), 3, 3);
      }
    });
  });
}

export function crearTexturas(s: Phaser.Scene) {
  enemigo(s, 'brote', BROTE, {}, true);
  enemigo(s, 'aguja', AGUJA);
  enemigo(s, 'saco', SACO);
  enemigo(s, 'costra', COSTRA);
  enemigo(s, 'vaina', VAINA);
  enemigo(s, 'larva', LARVA);
  enemigo(s, 'escoria', ESCORIA);
  enemigo(s, 'mena', ESCORIA, { c: '#8a5a10', C: '#e0a020', H: '#fff0a0', r: '#ffd860' });

  const piezas = (clave: string, w: number, h: number, rs: Rect[]) => lienzo(s, clave, w * PIXEL, h * PIXEL, c => {
    for (const [x, y, an, al, col] of rs) { c.fillStyle = col; c.fillRect(x * PIXEL, y * PIXEL, an * PIXEL, al * PIXEL); }
  });
  piezas('brasa', 26, 28, BRASA);
  piezas('yunque', 23, 9, YUNQUE);
  piezas('martillo', 10, 14, MARTILLO);
  piezas('lingote', 9, 2, [[0, 0, 9, 2, C.ama], [2, 0, 5, 1, '#fff3b0']]);
  piezas('jarra', 13, 14, JARRA);

  matriz(s, 'matriz', 'cerrado');
  matriz(s, 'matriz_abierta', 'abierto');
  matriz(s, 'matriz_b', 'blanco');
  geoda(s, 'geoda', false);
  geoda(s, 'geoda_abierta', false);
  geoda(s, 'geoda_b', true);
  prensa(s, 'prensa', 'cerrado');
  prensa(s, 'prensa_abierta', 'abierto');
  prensa(s, 'prensa_b', 'blanco');
  enemigo(s, 'esquirla', ESQUIRLA, { v: '#1f6f9c', V: '#4fbce0', W: '#e0fbff' });

  for (const [k, filas] of Object.entries(ICONOS)) {
    const col = '#' + MEJORAS[k as TipoMejora].color.toString(16).padStart(6, '0');
    lienzo(s, 'm_' + k, 45, 45, c => {
      c.fillStyle = col; c.fillRect(3, 0, 39, 45); c.fillRect(0, 3, 45, 39);
      c.fillStyle = '#1d1420'; c.fillRect(3, 3, 39, 39);
      c.fillStyle = col;
      filas.forEach((f, y) => [...f].forEach((v, x) => { if (v === '1') c.fillRect(9 + x * 3, 9 + y * 3, 3, 3); }));
    });
  }

  // MOJA: loza que acaba en chocolate. CHURRO: masa dorada con azúcar
  const loza = ['#ffffff', '#fff6e6', '#f4e4d0', '#e8cdb0', '#b8703c', '#8a4a20', '#6b3416'];
  for (const k of 'MOJA') palabra(s, 'letra_' + k, k, 15, loza, '#2c1410');
  palabra(s, 'letra_EL', 'EL', 7, loza, '#2c1410');
  palabra(s, 'letra_CHURRO', 'CHURRO', 14, ['#ffe0a0', '#ffd080', '#f8b858', '#eca040', '#dc8a30', '#c87428', '#a85a20'], '#4a1c0c', true);

  const bloque = (clave: string, w: number, h: number, col: string) =>
    lienzo(s, clave, w, h, c => { c.fillStyle = col; c.fillRect(0, 0, w, h); });
  bloque('px', 4, 4, '#ffffff');

  // Churros de lazo, a píxel de 2 para que se vea el cruce de las puntas
  const LAZO = ['.1221.', '122221', '22..22', '22..22', '12..21', '22..22', '22..22', '12..21', '.2222.', '..22..', '.2222.', '22..22', '22..22', '21..12', '1....1'];
  for (const [clave, borde, masa] of [['chispa', '#e08a34', '#ffdc98'], ['chispa_roja', '#ff5a1a', '#fff3c0'], ['chispa_perfora', '#8a3ad8', '#f0d0ff']]) {
    lienzo(s, clave, 12, 30, c => LAZO.forEach((f, y) => [...f].forEach((v, x) => {
      if (v === '.') return;
      c.fillStyle = v === '1' ? borde : masa; c.fillRect(x * 2, y * 2, 2, 2);
    })));
  }
  // Gota de chocolate con borde claro: tiene que verse bien sobre el cielo
  lienzo(s, 'espora', 18, 18, c => {
    c.fillStyle = '#ffe8c8'; c.fillRect(3, 0, 12, 18); c.fillRect(0, 3, 18, 12);
    c.fillStyle = '#7a3a18'; c.fillRect(3, 3, 12, 12);
    c.fillStyle = '#d08a50'; c.fillRect(6, 6, 3, 3);
  });

  // Mostrador de la churrería: tablero de madera y azulejos oscuros
  lienzo(s, 'fundicion', ANCHO, 126, c => {
    const r = (x: number, y: number, w: number, h: number, col: string) => {
      c.fillStyle = col; c.fillRect(x * PIXEL, y * PIXEL, w * PIXEL, h * PIXEL);
    };
    r(0, 0, 180, 42, '#141826');
    r(0, 0, 180, 1, '#ffd890'); r(0, 1, 180, 3, '#8a4a24'); r(0, 4, 180, 1, '#2c1a1e');
    for (let x = 7; x < 180; x += 15) r(x, 2, 6, 1, '#a8603a');
    for (let y = 5, f = 0; y < 42; y += 12, f++) for (let x = 0, i = 0; x < 180; x += 12, i++) {
      const claro = (i + f) % 2 === 0;
      r(x, y, 11, 11, claro ? '#22304a' : '#1b2338'); r(x, y, 11, 1, claro ? '#31425f' : '#26304a');
      if (claro) { r(x + 5, y + 3, 1, 5, '#31425f'); r(x + 3, y + 5, 5, 1, '#31425f'); }
    }
  });

  // Resplandor suave reutilizable
  lienzo(s, 'brillo', 128, 128, c => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, 128, 128);
  });
}
