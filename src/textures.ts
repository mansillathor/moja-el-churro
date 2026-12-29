import Phaser from 'phaser';
import { ANCHO, MEJORAS, PIXEL, type TipoMejora } from './config';

const PALETA: Record<string, string> = {
  g: '#3f7a1c', G: '#7cc42a', L: '#d8ff6a',   // hongo
  v: '#6a2bb0', V: '#a855f0', W: '#ecc9ff',   // cristal
  w: '#c9b79a', d: '#7d6a55',                 // tallo
  c: '#3f3b4c', C: '#6e6a80', H: '#b4b0c8', r: '#d8481a', R: '#ffc040', // roca y costra
  P: '#4a1550', Y: '#ff5fa8', K: '#170a1c',   // saco: boca y ojo
};

// Medio dibujo por enemigo: la otra mitad es el reflejo
const BROTE = [
  '.....ggg', '...ggGGG', '..gGGLGG', '.gGLGGGG', '.gGGGGvV', 'gGGvVGGG', 'gggggggg',
  '..dwwwww', '...wKKww', '...wwwww', '..w.ww.w', '.w..w..w',
];
const AGUJA = [
  '....v', '..v.V', 'v.vVV', 'vVvVW', '.vVVV', '.vVKK', '..VVW', '..vVW', '...VW', '...vV', '...vV', '....V', '....v',
];
const SACO = [
  '....v...v', '...gV.gGG', '..gGGGGGG', '.gGGLGGGG', '.gGLGGPPP', 'gGGGGPPYY', 'gGGGPPYYY', 'gGGGPPYKK',
  'gGGGPPYYY', '.gGGGPPYY', '.ggGGGPPP', '..ggGGGGG', '...gwgwgg', '..w..w..w', '.w..w...w',
];

// Caparazón de cristal gris con una grieta al rojo
const COSTRA = [
  '...C...c', '..cCc.cC', '.cCHCcCH', 'cCHHCCHH', 'cCHCCCCr', 'cCCCCCrR', 'ccCCCCCr', '.cccCCCC', '..KKcccc', '...wKKww', '..w..w.w',
];
const VAINA = [
  '......v', '.....vV', '...ggVV', '..gGGGg', '.gGLGGG', '.gGGPPP', 'gGGPYYP', 'gGLPYKY', 'gGGPYYP', 'gGGGPPP', '.gGGGGG', '.ggGLGG', '..ggGGG', '...gggg', '....w.w',
];
const ESQUIRLA = ['.......v', '.....vvV', '...vvVVW', '.vvVVWWW', 'vVVVVVWW', '.vvVVVVV', '...vvvVV', '.....vvv'];
const LARVA = ['..v.v', '.PPYY', 'PYYYY', 'PYKYY', '.PYYY', '..PPP', '.w.w.'];
const ESCORIA = [
  '...cccc', '..cCCCC', '.cCHCCr', 'cCHCCrR', 'cCCCrRr', 'cCCrRCC', 'cCCCrCC', 'cCrCCCr', '.cRrCCC', '..ccCCC', '....ccc',
];

// [x, y, ancho, alto, color]
type Rect = [number, number, number, number, string];
const C = { osc: '#2a2430', ace: '#59606e', cla: '#98a2b0', cob: '#9c4a22', cob2: '#d9843a', luz: '#ffc58a', bra: '#ff7a1a', ama: '#ffe06a' };

// Brasa: escafandra de cobre, horno en el pecho y chimenea
const BRASA: Rect[] = [
  [16, 0, 3, 5, C.osc], [16, 0, 3, 1, C.cla],
  // casco redondo
  [9, 1, 8, 10, C.cob], [8, 2, 10, 8, C.cob], [9, 2, 7, 2, C.cob2], [8, 3, 2, 5, C.cob2], [10, 2, 3, 1, C.luz],
  [9, 5, 8, 3, C.osc], [10, 6, 6, 1, C.ama], [10, 7, 6, 1, C.bra],
  // hombros y brazo que sujeta la pieza
  [4, 11, 4, 4, C.cob2], [18, 11, 4, 4, C.cob], [3, 14, 3, 5, C.ace], [4, 18, 5, 3, C.osc],
  // torso y horno
  [7, 10, 12, 11, C.ace], [7, 10, 12, 1, C.cla], [7, 10, 1, 11, C.cla], [18, 11, 1, 10, C.osc],
  [9, 12, 8, 7, C.osc], [10, 13, 6, 5, C.bra], [11, 15, 4, 3, C.ama], [12, 13, 1, 5, C.osc], [14, 13, 1, 5, C.osc],
  // piernas y botas
  [8, 21, 4, 4, C.osc], [14, 21, 4, 4, C.osc], [5, 25, 7, 3, C.cob], [14, 25, 7, 3, C.cob], [5, 25, 7, 1, C.cob2], [14, 25, 7, 1, C.cob2],
];
const YUNQUE: Rect[] = [
  [3, 0, 20, 1, C.cla], [0, 1, 23, 2, C.ace], [3, 3, 18, 1, C.osc], [8, 4, 8, 2, C.ace], [8, 4, 1, 2, C.cla], [5, 6, 14, 3, C.ace], [5, 6, 14, 1, C.cla],
];
// El mango acaba abajo: es el punto de giro
const MARTILLO: Rect[] = [
  [4, 3, 2, 11, '#7a4a2a'], [4, 3, 1, 11, '#a8703f'], [0, 0, 10, 5, C.ace], [0, 0, 10, 1, C.cla], [0, 0, 1, 5, C.cla], [9, 1, 1, 4, C.osc], [4, 0, 2, 5, C.cob2],
];

// Iconos de las mejoras, 9x9
const ICONOS: Record<string, string[]> = {
  abanico: ['1...1...1', '1...1...1', '.1..1..1.', '.1..1..1.', '..1.1.1..', '..1.1.1..', '...111...', '...111...', '....1....'],
  fuelle: ['....1....', '....1....', '...111...', '...111...', '..11111..', '.1111111.', '.1111111.', '.1111111.', '..11111..'],
  perfora: ['....1....', '...111...', '..11111..', '.1111111.', '....1....', '.1111111.', '....1....', '....1....', '....1....'],
  temple: ['11.111.11', '111111111', '111111111', '111111111', '.1111111.', '.1111111.', '..11111..', '...111...', '....1....'],
  martillo: ['.1111111.', '.1111111.', '.1111111.', '....1....', '....1....', '....1....', '....1....', '....1....', '....1....'],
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
  F: ['11111', '11000', '11000', '11110', '11000', '11000', '11000'],
  O: ['01110', '11011', '11011', '11011', '11011', '11011', '01110'],
  R: ['11110', '11011', '11011', '11110', '11110', '11011', '11011'],
  G: ['01111', '11000', '11000', '11011', '11011', '11011', '01111'],
  E: ['11111', '11000', '11000', '11110', '11000', '11000', '11111'],
  '9': ['01110', '11011', '11011', '01111', '00011', '00011', '01110'],
};

function lienzo(s: Phaser.Scene, clave: string, w: number, h: number, pinta: (c: CanvasRenderingContext2D) => void) {
  const t = s.textures.createCanvas(clave, w, h);
  if (!t) return;
  pinta(t.getContext());
  t.refresh();
}

function enemigo(s: Phaser.Scene, clave: string, filas: string[], cambio: Record<string, string> = {}) {
  const m = filas[0].length;
  // La versión "_b" es la silueta blanca del destello de impacto
  for (const blanco of [false, true]) {
    lienzo(s, clave + (blanco ? '_b' : ''), m * 2 * PIXEL, filas.length * PIXEL, c => {
      filas.forEach((f, y) => [...f].forEach((k, x) => {
        if (k === '.') return;
        c.fillStyle = blanco ? '#ffffff' : cambio[k] ?? PALETA[k];
        c.fillRect(x * PIXEL, y * PIXEL, PIXEL, PIXEL);
        c.fillRect((m * 2 - 1 - x) * PIXEL, y * PIXEL, PIXEL, PIXEL);
      }));
    });
  }
}

function letra(s: Phaser.Scene, k: string, p: number, tonos: string[], sombra: string) {
  const b = Math.max(3, Math.round(p / 4));
  lienzo(s, 'letra_' + k, 5 * p + b * 2, 7 * p + b * 2, c => {
    const filas = LETRAS[k];
    const hay = (x: number, y: number) => filas[y]?.[x] === '1';
    const cada = (f: (x: number, y: number) => void) => filas.forEach((r, y) => [...r].forEach((v, x) => { if (v === '1') f(x, y); }));
    c.fillStyle = sombra;
    cada((x, y) => c.fillRect(x * p + b, y * p + b, p + b, p + b));
    cada((x, y) => {
      c.fillStyle = tonos[y];
      c.fillRect(x * p, y * p, p, p);
      c.fillStyle = 'rgba(255,255,255,.55)'; // bisel de luz
      if (!hay(x, y - 1)) c.fillRect(x * p, y * p, p, b);
      if (!hay(x - 1, y)) c.fillRect(x * p, y * p, b, p);
    });
  });
}

export function crearTexturas(s: Phaser.Scene) {
  enemigo(s, 'brote', BROTE);
  enemigo(s, 'aguja', AGUJA);
  enemigo(s, 'saco', SACO);
  enemigo(s, 'costra', COSTRA);
  enemigo(s, 'vaina', VAINA);
  enemigo(s, 'larva', LARVA);
  enemigo(s, 'escoria', ESCORIA);
  enemigo(s, 'mena', ESCORIA, { c: '#8a5a10', C: '#e0a020', H: '#fff0a0', r: '#ffffff', R: '#ffffff' });

  const piezas = (clave: string, w: number, h: number, rs: Rect[]) => lienzo(s, clave, w * PIXEL, h * PIXEL, c => {
    for (const [x, y, an, al, col] of rs) { c.fillStyle = col; c.fillRect(x * PIXEL, y * PIXEL, an * PIXEL, al * PIXEL); }
  });
  piezas('brasa', 26, 28, BRASA);
  piezas('yunque', 23, 9, YUNQUE);
  piezas('martillo', 10, 14, MARTILLO);
  piezas('lingote', 9, 2, [[0, 0, 9, 2, C.bra], [2, 0, 5, 1, C.ama]]);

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

  const metal = ['#e8edf2', '#c3ccd6', '#98a2b0', '#747d8c', '#a8562a', '#d9843a', '#ffb45a'];
  for (const k of 'FORGE') letra(s, k, 15, metal, '#3a1a12');
  letra(s, '9', 25, ['#fff3b0', '#ffe06a', '#ffc040', '#ff9a26', '#ff7a1a', '#ec5312', '#c23a10'], '#4a120c');

  const bloque = (clave: string, w: number, h: number, col: string) =>
    lienzo(s, clave, w, h, c => { c.fillStyle = col; c.fillRect(0, 0, w, h); });
  bloque('px', 4, 4, '#ffffff');

  // Chispas: cabeza incandescente y cola quebrada
  for (const [clave, cola, medio, punta] of [['chispa', '#c2501a', '#ffb030', '#fff3b0'], ['chispa_roja', '#ff2a10', '#ff7a3a', '#ffffff'], ['chispa_perfora', '#7a35d0', '#d08bff', '#ffffff']]) {
    lienzo(s, clave, 12, 30, c => {
      c.fillStyle = cola; c.fillRect(3, 21, 3, 9); c.fillRect(6, 15, 3, 9);
      c.fillStyle = medio; c.fillRect(3, 9, 6, 9); c.fillRect(0, 3, 12, 6);
      c.fillStyle = punta; c.fillRect(3, 0, 6, 12);
    });
  }
  lienzo(s, 'espora', 18, 18, c => {
    c.fillStyle = '#8a1f5c'; c.fillRect(3, 0, 12, 18); c.fillRect(0, 3, 18, 12);
    c.fillStyle = '#ff5fa8'; c.fillRect(3, 3, 12, 12);
    c.fillStyle = '#ffe0ef'; c.fillRect(6, 6, 3, 3);
  });

  // Fundición: planchas de chapa remachadas
  lienzo(s, 'fundicion', ANCHO, 126, c => {
    const r = (x: number, y: number, w: number, h: number, col: string) => {
      c.fillStyle = col; c.fillRect(x * PIXEL, y * PIXEL, w * PIXEL, h * PIXEL);
    };
    r(0, 0, 180, 42, '#16131b');
    r(0, 0, 180, 1, '#ffb45a'); r(0, 1, 180, 3, '#6d3a26'); r(0, 4, 180, 1, '#2c1a1e');
    for (let x = 4; x < 180; x += 12) r(x, 2, 1, 1, '#ffc58a');
    for (let x = 0; x < 180; x += 30) {
      r(x + 3, 5, 24, 37, '#231f2a'); r(x + 3, 5, 24, 1, '#474152');
      for (const [rx, ry] of [[5, 7], [24, 7], [5, 39], [24, 39]]) r(x + rx, ry, 1, 1, '#474152');
    }
  });

  // Resplandor suave reutilizable
  lienzo(s, 'brillo', 128, 128, c => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, 128, 128);
  });
}
