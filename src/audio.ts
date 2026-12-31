import nombres from './nombres.json';
import { leerLista } from './textos';
import volumenes from '../personalizar/volumenes.txt?raw';

// Efectos sintetizados con Web Audio. Si en "personalizar/sonidos" hay un archivo con el
// nombre del efecto (ver nombres.json), suena ese en su lugar.
// El navegador no permite sonido hasta la primera pulsación del jugador.
let ctx: AudioContext | null = null;
let salida: GainNode | null = null;
let mudo = false;

const URLS: Record<string, string> = {};
for (const [ruta, url] of Object.entries(import.meta.glob('../personalizar/sonidos/*.{mp3,wav,m4a,MP3,WAV,M4A}', { eager: true, query: '?url', import: 'default' })))
  URLS[ruta.split('/').pop()!.replace(/\.\w+$/, '')] = url as string;
const archivos: Record<string, AudioBuffer | 'cargando' | undefined> = {};
const VOLUMEN = leerLista(volumenes);
const volumen = (n: string) => { const v = Number.parseFloat((VOLUMEN[n] ?? '100').replace(',', '.')); return Number.isFinite(v) ? Math.min(300, Math.max(0, v)) / 100 : 1; };

// Los archivos se descifran al activar el sonido; si uno falla, se queda el original
function cargarArchivos(c: AudioContext) {
  for (const [n, url] of Object.entries(URLS)) {
    archivos[n] = 'cargando';
    fetch(url).then(r => r.arrayBuffer()).then(b => c.decodeAudioData(b)).then(b => { archivos[n] = b; })
      .catch(() => { archivos[n] = undefined; console.warn(`No se puede leer el sonido "${n}": suena el original`); });
  }
}

// Un control de volumen por sonido. "destino" es el del efecto que está sonando ahora
let destino: AudioNode | null = null;
const controles = new Map<string, GainNode>();
function control(n: string): AudioNode | null {
  if (!ctx || !salida) return null;
  let g = controles.get(n);
  if (!g) { g = ctx.createGain(); g.gain.value = volumen(n); g.connect(salida); controles.set(n, g); }
  return g;
}
function reproducir(b: AudioBuffer, n: string, bucle = false) {
  const f = ctx!.createBufferSource(), d = control(n);
  f.buffer = b; f.loop = bucle;
  if (d) f.connect(d);
  f.start();
  return f;
}

export function activarAudio() {
  try {
    if (!ctx) {
      ctx = new AudioContext();
      salida = ctx.createGain();
      salida.gain.value = mudo ? 0 : 0.35;
      salida.connect(ctx.destination);
      cargarArchivos(ctx);
    }
    if (ctx.state !== 'running') void ctx.resume().catch(() => {}); // también tras una llamada o un aviso del iPhone
  } catch { ctx = null; }
}

// En el móvil solo vale levantar el dedo: al ponerlo, el navegador aún no deja sonar
for (const suceso of ['touchend', 'pointerup', 'mousedown', 'click', 'keydown']) window.addEventListener(suceso, () => { if (ctx?.state !== 'running') activarAudio(); }, true);

export function alternarSonido(): boolean {
  mudo = !mudo;
  if (salida) salida.gain.value = mudo ? 0 : 0.35;
  return mudo;
}

function tono(tipo: OscillatorType, de: number, a: number, dur: number, vol: number, espera = 0) {
  if (!ctx || !salida || ctx.state !== 'running') return;
  const t = ctx.currentTime + espera;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = tipo;
  o.frequency.setValueAtTime(de, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, a), t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(destino ?? salida);
  o.start(t); o.stop(t + dur);
}

// Soplo de ruido. "a" mueve el filtro hasta otra frecuencia; "ataque" hace que entre poco a poco
function ruido(dur: number, vol: number, corte: number, o: { tipo?: BiquadFilterType; a?: number; espera?: number; ataque?: number; q?: number } = {}) {
  if (!ctx || !salida || ctx.state !== 'running') return;
  const t = ctx.currentTime + (o.espera ?? 0);
  const b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * dur), ctx.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2;
  const f = ctx.createBufferSource(), q = ctx.createBiquadFilter(), g = ctx.createGain();
  f.buffer = b; q.type = o.tipo ?? 'lowpass'; q.Q.value = o.q ?? 1;
  q.frequency.setValueAtTime(corte, t);
  if (o.a) q.frequency.exponentialRampToValueAtTime(o.a, t + dur);
  g.gain.setValueAtTime(o.ataque ? 0.001 : vol, t);
  if (o.ataque) g.gain.exponentialRampToValueAtTime(vol, t + o.ataque);
  f.connect(q).connect(g).connect(destino ?? salida);
  f.start(t);
}

const azar = (a: number, b: number) => a + Math.random() * (b - a);
// Burbuja: un tono que sube muy deprisa, como una gota al caer en una taza
const burbuja = (f: number, vol: number, espera = 0, dur = 0.07) => tono('sine', f, f * 2.3, dur, vol, espera);
// Aceite saltando: chasquidos sueltos y agudos
const chasquidos = (n: number, durante: number, vol: number) => {
  for (let i = 0; i < n; i++) ruido(0.012, azar(vol * 0.5, vol), azar(3500, 8000), { tipo: 'bandpass', espera: azar(0, durante), q: 2 });
};

let ultimoChapoteo = -1;

export const sfx = {
  // Churro al aceite: chisporrotea más agudo y más vivo con el calor, y así se oye venir el quemado
  freir: (calor: number) => {
    ruido(0.11, 0.2 + calor * 0.14, 3200 + calor * 3600, { tipo: 'bandpass', q: 0.8 });
    chasquidos(calor > 0.6 ? 3 : 1, 0.09, 0.9);
    tono('triangle', 260 + calor * 260, 180 + calor * 200, 0.06, 0.16);
  },
  // La jarra se inclina: gorgoteo que se acelera
  carga: () => [0, 0.11, 0.2, 0.27, 0.33, 0.38].forEach((t, i) => burbuja(170 + i * 45, 0.4, t, 0.09)),
  chocolatazo: () => {
    ruido(1, 1.1, 2600, { a: 180 }); tono('sine', 170, 30, 0.8, 0.75);            // ¡chof!
    ruido(0.7, 0.5, 500, { espera: 0.18, a: 1500, ataque: 0.2 });                // ola que resbala
    for (let i = 0; i < 9; i++) burbuja(azar(180, 520), 0.26, 0.3 + i * 0.09);   // goteo final
  },
  mejora: () => [523, 659, 784, 1047].forEach((f, i) => { tono('triangle', f, f, 0.16, 0.3, i * 0.06); tono('sine', f * 3, f * 3, 0.08, 0.06, i * 0.06); }),
  // Cucurucho de papel que se arruga
  escudo: () => { for (let i = 0; i < 6; i++) ruido(0.05, azar(0.6, 1.1), azar(1800, 4500), { tipo: 'bandpass', espera: i * 0.035 }); tono('triangle', 520, 240, 0.18, 0.3); },
  // Chorro de azúcar cayendo sobre el mostrador
  rayo: () => { ruido(0.55, 0.45, 7500, { tipo: 'highpass', a: 3500, ataque: 0.05 }); ruido(0.45, 0.3, 1400, { tipo: 'bandpass' }); tono('triangle', 700, 160, 0.3, 0.2); },
  // Sellazo del Inspector: golpe de madera y papeles
  aplasta: () => { ruido(0.35, 1.3, 500); tono('square', 120, 38, 0.28, 0.5); tono('triangle', 330, 210, 0.12, 0.4); ruido(0.3, 0.3, 4200, { tipo: 'bandpass', espera: 0.12 }); },
  alerta: () => [0, 0.35, 0.7].forEach(t => { tono('sawtooth', 392, 370, 0.18, 0.28, t); tono('sawtooth', 294, 277, 0.2, 0.28, t + 0.14); }),
  // Loza que no cede
  rebote: () => { tono('triangle', 1250, 1180, 0.05, 0.16); tono('sine', 2900, 2850, 0.03, 0.06); },
  // Churro que entra en la taza: ¡plop!
  mojar: () => { burbuja(azar(300, 380), 0.36); ruido(0.05, 0.16, 1300, { espera: 0.02 }); },
  // Taza vencida: chapoteo y tintineo de loza
  chapoteo: () => {
    // Si caen varias a la vez, suena como una sola: así no satura con el chocolatazo
    const ahora = ctx?.currentTime ?? 0;
    if (Math.abs(ahora - ultimoChapoteo) < 0.04) return;
    ultimoChapoteo = ahora;
    ruido(0.2, 0.36, 2400, { a: 500 }); burbuja(azar(220, 300), 0.24, 0.02, 0.1); burbuja(azar(380, 520), 0.14, 0.09); tono('triangle', azar(1900, 2300), 1800, 0.07, 0.07, 0.03);
  },
  dano: () => { ruido(0.4, 1, 900, { a: 200 }); tono('square', 220, 60, 0.4, 0.35); tono('triangle', 1500, 900, 0.12, 0.25); },
  // Aceite quemado: siseo largo con chasquidos
  sobrecarga: () => { ruido(1, 0.4, 5200, { tipo: 'bandpass', a: 2400, q: 0.6 }); chasquidos(12, 0.6, 0.9); tono('square', 440, 165, 0.3, 0.2); },
  // Campanilla del mostrador
  listo: () => { tono('sine', 1568, 1560, 0.35, 0.28); tono('sine', 3136, 3120, 0.2, 0.1); tono('sine', 1568, 1560, 0.3, 0.2, 0.12); },
  golpe: () => { ruido(0.2, 0.7, 1100, { a: 300 }); tono('triangle', 170, 50, 0.28, 0.55); burbuja(300, 0.3, 0.05); },
  // Toque de charanga
  oleada: () => [392, 523, 659, 784].forEach((f, i) => { tono('sawtooth', f, f, i === 3 ? 0.3 : 0.1, 0.11, i * 0.1); tono('square', f / 2, f / 2, i === 3 ? 0.3 : 0.1, 0.08, i * 0.1); }),
  // La charanga se desinfla
  fin: () => [392, 370, 349, 330].forEach((f, i) => tono('sawtooth', f, f * (i === 3 ? 0.72 : 0.97), i === 3 ? 0.9 : 0.26, 0.2, i * 0.28)),
};

// Cada efecto pasa por su volumen y, si hay archivo propio, suena el archivo
const ultimo: Record<string, number> = {};
for (const [archivo, clave] of Object.entries(nombres.sonidos) as [string, keyof typeof sfx][]) {
  const original = sfx[clave] as (x: number) => void;
  (sfx as Record<string, (x: number) => void>)[clave] = x => {
    if (!ctx || ctx.state !== 'running') return;
    const b = archivos[archivo];
    if (b instanceof AudioBuffer) {
      // Repetido casi a la vez suena como uno solo, para que no sature
      if (Math.abs(ctx.currentTime - (ultimo[archivo] ?? -1)) < 0.04) return;
      ultimo[archivo] = ctx.currentTime;
      reproducir(b, archivo);
      return;
    }
    destino = control(archivo);
    try { original(x); } finally { destino = null; }
  };
}

// Música desde un archivo. "poner" devuelve false si ese momento usa la original
let cancion: { n: string; f: AudioBufferSourceNode } | null = null;
export const musicaArchivo = {
  poner(modo: string): boolean {
    const n = Object.entries(nombres.musica).find(([, m]) => m === modo)?.[0] ?? '', b = archivos[n];
    if (cancion && cancion.n !== n) this.quitar();
    if (b instanceof AudioBuffer && !cancion) cancion = { n, f: reproducir(b, 'musica', true) };
    return b !== undefined;
  },
  quitar() { cancion?.f.stop(); cancion = null; },
};

// Nota programada en un instante exacto, para la música
let soplo: AudioBuffer | null = null;
export function nota(tipo: OscillatorType | 'kick' | 'caja' | 'plato', f: number, dur: number, vol: number, t: number, corte = 0) {
  if (!ctx || !salida) return;
  const g = ctx.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  g.connect(control('musica') ?? salida);
  if (tipo === 'caja' || tipo === 'plato') {
    if (!soplo) {
      soplo = ctx.createBuffer(1, ctx.sampleRate / 4, ctx.sampleRate);
      const d = soplo.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const s = ctx.createBufferSource(), q = ctx.createBiquadFilter();
    s.buffer = soplo; q.type = 'highpass'; q.frequency.value = tipo === 'caja' ? 1400 : 7000;
    s.connect(q).connect(g); s.start(t); s.stop(t + dur);
    return;
  }
  const o = ctx.createOscillator();
  o.type = tipo === 'kick' ? 'sine' : tipo;
  if (tipo === 'kick') { o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(42, t + dur); } else o.frequency.value = f;
  if (corte) { const q = ctx.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = corte; o.connect(q).connect(g); } else o.connect(g);
  o.start(t); o.stop(t + dur);
}
nota.ahora = () => (ctx && ctx.state === 'running' ? ctx.currentTime : null);
