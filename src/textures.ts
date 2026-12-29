import Phaser from 'phaser';
import { ANCHO, MEJORAS, PIXEL, type TipoMejora } from './config';

const PALETA: Record<string, string> = {
  w: '#a8a0b8', W: '#fff6e6', m: '#6b3416', M: '#a85a28', b: '#cfc6d8', K: '#1c0f14', R: '#e8453a', // loza y chocolate
  s: '#6e7686', S: '#c3ccd6',                 // acero
  o: '#7a3418', O: '#d07a34', L: '#ffc58a',   // cobre
  p: '#6b4220', P: '#c98a45', Q: '#f0c078',   // pan
  z: '#4fa8c8', Z: '#a8e4f4',                 // tarro de cristal y alas
  c: '#8a82a0', C: '#e4deee', H: '#ffffff', r: '#b8b0cc', // terrón
  a: '#7a6e96',                               // mosca
  B: '#3a6ab0',                               // sobres de azúcar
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
const SOBRE = ['bbbbbbbb', 'bWWWWWWW', 'bWBBBBBB', 'bWBWWWWW', 'bWBWWWWW', 'bWBBBBBB', 'bWWWWWWW', 'bbbbbbbb']; // sobre de azúcar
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

type Modo = 'cerrado' | 'abierto' | 'blanco';
type Pinta = (x: number, y: number, w: number, h: number, col: string) => void;
// Lienzo de un jefe en píxeles de 4; en "blanco" sale solo la silueta, para el destello de impacto
function jefe(s: Phaser.Scene, clave: string, an: number, al: number, modo: Modo, dibuja: (r: Pinta) => void) {
  lienzo(s, clave, an * 4, al * 4, c => dibuja((x, y, w, h, col) => {
    c.fillStyle = modo === 'blanco' ? '#ffffff' : col; c.fillRect(x * 4, y * 4, w * 4, h * 4);
  }));
}

// La Cafetera: máquina de bar con dos manómetros por ojos
function cafetera(s: Phaser.Scene, clave: string, modo: Modo) {
  jefe(s, clave, 46, 42, modo, r => {
    const abre = modo === 'abierto', ROJO = '#c8322a', LUZ = '#ff7058', SOM = '#7a1a18';
    for (const x of [9, 20, 31]) { r(x, 0, 6, 4, BLA); r(x, 0, 6, 1, '#6b3416'); r(x + 6, 1, 1, 2, GRI); r(x + 5, 1, 1, 3, GRI); } // tazas
    r(6, 4, 34, 2, C.cla); r(6, 5, 34, 1, C.ace);
    r(3, 6, 40, 26, C.osc); r(4, 6, 38, 25, ROJO); r(4, 6, 38, 3, C.cla); r(4, 6, 38, 1, '#e8edf2');
    r(4, 9, 2, 22, LUZ); r(39, 9, 3, 22, SOM); r(4, 29, 38, 2, SOM);
    for (const [x, l] of [[0, 1], [43, 0]]) { r(x, 13, 3, 2, C.cla); r(x + (l ? 0 : 1), 15, 2, 14, C.cla); r(x + (l ? 0 : 1), 28, 2, 2, C.osc); } // vapor
    for (const [x, l] of [[10, 1], [26, -1]]) {
      r(x + 1, 11, 8, 10, C.osc); r(x, 12, 10, 8, C.osc);
      r(x + 1, 12, 8, 8, C.cla);
      if (abre) {
        r(x + 2, 13, 6, 6, '#fff3b0'); r(x + (l > 0 ? 5 : 3), 15, 2, 3, '#1c0f14'); r(x + 2, 18, 6, 1, C.bra);
      } else {
        r(x + 2, 13, 6, 6, SOM); r(x + 2, 16, 6, 1, '#1c0f14');
      }
      for (let k = 0; k < 5; k++) r(l > 0 ? x + k * 2 : x + 8 - k * 2, 9 + Math.floor(k * 0.8), 2, 2, '#1c0f14'); // ceño
    }
    r(13, 23, 20, 6, C.osc);
    if (abre) { r(14, 24, 18, 5, '#8a3a14'); r(15, 25, 16, 4, C.bra); r(18, 26, 10, 3, C.ama); r(14, 24, 18, 1, BLA); }
    else for (let x = 14; x < 32; x += 3) r(x, 24, 2, 4, C.cla);
    r(4, 32, 3, 7, C.ace); r(39, 32, 3, 7, C.ace);
    for (const x of [12, 26]) {
      r(x, 32, 8, 2, C.cla); r(x + 1, 34, 6, 1, C.osc); r(x + (x < 20 ? -4 : 6), 33, 6, 2, '#3a2018'); r(x + 2, 35, 1, 1, C.cla); r(x + 5, 35, 1, 1, C.cla);
      if (abre) { r(x + 2, 36, 1, 3, '#a85a28'); r(x + 5, 36, 1, 3, '#a85a28'); }
    }
    r(4, 39, 38, 2, C.ace); r(4, 39, 38, 1, C.cla); r(7, 41, 5, 1, C.osc); r(34, 41, 5, 1, C.osc);
  });
}

// El Azucarero: loza redonda con tapa y muy malas pulgas. Se calcula por píxel.
function azucarero(s: Phaser.Scene, clave: string, modo: Modo) {
  const W = 38;
  const color = (x: number, y: number): string | null => {
    const lado = x + 0.5 - W / 2, d = Math.abs(lado);
    if (y < 4 && d < (y === 0 ? 1.6 : 2.6)) return y === 0 ? '#a8c8f0' : '#3a6ab0';
    const tapa = (d / 14) ** 2 + ((y - 12) / 9) ** 2;
    if (y < 12 && tapa < 1) return tapa > 0.82 ? GRI : y === 8 ? '#3a6ab0' : lado < -4 && y < 8 ? '#ffffff' : BLA;
    if (y >= 12 && y < 14 && d < 15.5) return y === 12 ? '#ffffff' : '#3a6ab0';
    const cuenco = (d / 16) ** 2 + ((y - 20) / 15) ** 2;
    if (y >= 14 && cuenco < 1) {
      // cara
      if (d > 2.4 && d < 9 && Math.abs(y - (15.5 + (9 - d) * 0.45)) < 1) return '#1c0f14';
      if (d > 3 && d < 7.6 && y >= 19 && y < 23) return d > 3.6 && d < 5.6 && y > 19 ? '#1c0f14' : '#ffe06a';
      if (d < 7 && y >= 25 && y < 30) return y === 25 && Math.floor(d) % 2 === 0 ? '#ffffff' : y > 27 && d < 4 ? '#e8453a' : '#1c0f14';
      if (y === 31 && Math.floor(d) % 3 === 0) return '#3a6ab0';
      return cuenco > 0.84 ? GRI : lado < -9 ? '#ffffff' : BLA;
    }
    const asa = Math.hypot(d - 15, y - 20);
    if (asa < 4 && asa > 2 && d > 13) return GRI;
    if (y >= 33 && y < 37 && d < 9) return y === 36 ? GRI : '#3a6ab0';
    return null;
  };
  jefe(s, clave, W, W, modo, r => {
    for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const k = color(x, y); if (k) r(x, y, 1, 1, k); }
  });
}

// El Inspector de Sanidad: baja colgado de una barra y lo clausura todo con su sello gigante
function inspector(s: Phaser.Scene, clave: string, modo: Modo) {
  jefe(s, clave, 36, 36, modo, r => {
    const abre = modo === 'abierto', AZ = '#2a3a68', piel = abre ? '#f08868' : PIEL;
    r(12, 0, 12, 1, AZ); r(10, 1, 16, 3, AZ); r(10, 1, 16, 1, '#4a5a90'); r(16, 1, 4, 2, C.ama); r(8, 4, 20, 1, '#141c38'); // gorra
    r(11, 5, 14, 9, piel); r(9, 7, 2, 4, PIE2); r(25, 7, 2, 4, PIE2); r(11, 5, 1, 4, '#8a8090'); r(24, 5, 1, 4, '#8a8090');
    r(12, 7, 5, 4, C.osc); r(19, 7, 5, 4, C.osc); r(17, 8, 2, 1, C.osc);                                                  // gafas
    if (abre) { r(13, 8, 3, 2, '#ffffff'); r(20, 8, 3, 2, '#ffffff'); r(14, 8, 1, 2, '#1c0f14'); r(21, 8, 1, 2, '#1c0f14'); }
    else { r(13, 8, 3, 2, '#a8e4f4'); r(20, 8, 3, 2, '#a8e4f4'); r(13, 8, 1, 1, '#ffffff'); r(20, 8, 1, 1, '#ffffff'); }
    r(17, 9, 2, 2, PIE2); r(13, 11, 10, 1, '#8a8090'); r(12, 12, 2, 1, '#8a8090'); r(22, 12, 2, 1, '#8a8090');
    if (abre) { r(15, 12, 6, 2, '#1c0f14'); r(27, 5, 1, 2, '#a8e4f4'); r(8, 6, 1, 2, '#a8e4f4'); } else r(16, 12, 4, 1, '#7a3418');
    r(3, 14, 30, 11, C.osc); r(4, 14, 28, 11, BLA); r(4, 14, 1, 11, '#ffffff'); r(30, 15, 2, 10, GRI);                    // bata
    r(14, 14, 8, 3, '#7a9ad0'); r(17, 14, 2, 7, ROJ); r(16, 19, 4, 2, ROJ); r(8, 17, 1, 8, GRI); r(27, 17, 1, 8, GRI);
    r(7, 18, 6, 6, '#8a5a2a'); r(8, 19, 4, 5, '#ffffff'); r(9, 18, 2, 1, C.cla);                                          // carpeta
    for (const y of [20, 22]) r(8, y, 3, 1, abre ? ROJ : GRI);
    r(22, 18, 5, 2, '#4aa860'); r(24, 17, 1, 4, '#4aa860');                                                              // cruz de Sanidad
    r(10, 25, 16, 2, '#5a2a14'); r(10, 25, 16, 1, '#a8603a');
    r(0, 27, 36, 9, C.osc); r(1, 27, 34, 5, '#8a4a24'); r(1, 27, 34, 1, '#c8804a'); r(1, 32, 34, 3, ROJ); r(1, 34, 34, 1, ROJ2); // sello
    for (let x = 4; x < 32; x += 6) { r(x, 29, 3, 2, '#5a2a14'); }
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

// Ración de 8x10: churros en su cucurucho. Dos fotogramas para que se mueva un poco. 1 y 2 = churro, 3 = papel
const LLAMA = [
  ['.21..21.', '.21.221.', '.21.2121', '22122121', '33333333', '31333313', '.333333.', '.331133.', '..3333..', '...33...'],
  ['.....21.', '.21.221.', '.21.2121', '22122121', '33333333', '31333313', '.333333.', '.331133.', '..3333..', '...33...'],
];
const RESCOLDO = ['........', '........', '........', '........', '22222222', '23333332', '.233332.', '.233332.', '..2332..', '...22...'];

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
  const racion = (clave: string, filas: string[], cols: string[]) => piezas(clave, 8, 10, filas.flatMap((f, y) =>
    [...f].flatMap((v, x): Rect[] => (v === '.' ? [] : [[x, y, 1, 1, cols[Number(v) - 1]]]))));
  LLAMA.forEach((f, i) => racion(`racion_${i + 1}`, f, ['#ffe0a0', '#d98a34', '#e8453a']));
  racion('racion_vacia', RESCOLDO, ['#3a3340', '#5a5262', '#3a3340']);

  // Las claves son las internas de cada tipo de jefe (ver boss.ts)
  for (const [clave, dibuja] of [['matriz', cafetera], ['geoda', azucarero], ['prensa', inspector]] as const) {
    dibuja(s, clave, 'cerrado'); dibuja(s, clave + '_abierta', 'abierto'); dibuja(s, clave + '_b', 'blanco');
  }
  enemigo(s, 'esquirla', SOBRE);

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
