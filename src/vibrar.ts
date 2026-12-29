// Vibración del móvil, en milisegundos (vibra, pausa, vibra...). Donde no existe, no hace nada
const PATRONES = {
  dano: 140,
  escudo: 50,
  bloqueo: [30, 40, 30],
  bomba: [40, 30, 220],
  jefe: [60, 50, 60, 50, 260],
};

export function vibrar(p: keyof typeof PATRONES) {
  try { navigator.vibrate?.(PATRONES[p]); } catch { /* el navegador no lo permite */ }
}
