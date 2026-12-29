// Efectos sintetizados con Web Audio: sin archivos ni licencias de terceros.
// El navegador no permite sonido hasta la primera pulsación del jugador.
let ctx: AudioContext | null = null;
let salida: GainNode | null = null;
let mudo = false;

export function activarAudio() {
  try {
    if (!ctx) {
      ctx = new AudioContext();
      salida = ctx.createGain();
      salida.gain.value = mudo ? 0 : 0.35;
      salida.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') void ctx.resume().catch(() => {});
  } catch { ctx = null; }
}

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
  o.connect(g).connect(salida);
  o.start(t); o.stop(t + dur);
}

function ruido(dur: number, vol: number, corte: number) {
  if (!ctx || !salida || ctx.state !== 'running') return;
  const b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * dur), ctx.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2;
  const f = ctx.createBufferSource(), q = ctx.createBiquadFilter(), g = ctx.createGain();
  f.buffer = b; q.type = 'lowpass'; q.frequency.value = corte; g.gain.value = vol;
  f.connect(q).connect(g).connect(salida);
  f.start();
}

export const sfx = {
  // Golpe en el yunque: sube de tono con el calor y así se oye venir el bloqueo
  yunque: (calor: number) => {
    const f = 900 + calor * 700;
    tono('triangle', f, f * 0.97, 0.16, 0.2); tono('sine', f * 2.76, f * 2.7, 0.1, 0.1); ruido(0.03, 0.3, 4000);
  },
  carga: () => tono('sawtooth', 70, 420, 0.42, 0.25),
  martillazo: () => {
    ruido(0.9, 1.2, 1100); tono('sine', 150, 28, 0.9, 0.9);
    tono('triangle', 620, 600, 1.3, 0.35); tono('sine', 1711, 1690, 1, 0.18);
  },
  mejora: () => [523, 659, 784, 1047].forEach((f, i) => tono('square', f, f, 0.09, 0.14, i * 0.06)),
  escudo: () => { tono('triangle', 1400, 500, 0.3, 0.4); ruido(0.15, 0.4, 5000); },
  rayo: () => { tono('sawtooth', 1300, 180, 0.5, 0.3); ruido(0.45, 0.5, 6000); },
  aplasta: () => { ruido(0.6, 1.2, 600); tono('square', 90, 28, 0.5, 0.5); tono('triangle', 480, 460, 0.6, 0.2); },
  alerta: () => [0, 0.35, 0.7].forEach(t => tono('sawtooth', 196, 147, 0.28, 0.25, t)),
  rebote: () => tono('square', 190, 170, 0.04, 0.12),
  impacto: () => tono('triangle', 240, 120, 0.07, 0.4),
  explota: () => { ruido(0.22, 0.6, 1600); tono('sawtooth', 200, 45, 0.2, 0.25); },
  dano: () => { ruido(0.45, 1, 700); tono('square', 130, 35, 0.45, 0.4); },
  sobrecarga: () => { ruido(0.9, 0.6, 5500); tono('square', 660, 220, 0.3, 0.2); },
  listo: () => { tono('triangle', 440, 440, 0.08, 0.35); tono('triangle', 660, 660, 0.12, 0.35, 0.08); },
  golpe: () => { ruido(0.25, 0.7, 900); tono('triangle', 170, 50, 0.3, 0.6); },
  oleada: () => [220, 277, 330, 440].forEach((f, i) => tono('square', f, f, 0.12, 0.16, i * 0.09)),
  fin: () => [330, 262, 220, 147].forEach((f, i) => tono('sawtooth', f, f * 0.96, 0.28, 0.2, i * 0.2)),
};

// Nota programada en un instante exacto, para la música
let soplo: AudioBuffer | null = null;
export function nota(tipo: OscillatorType | 'kick' | 'caja' | 'plato', f: number, dur: number, vol: number, t: number, corte = 0) {
  if (!ctx || !salida) return;
  const g = ctx.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  g.connect(salida);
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
