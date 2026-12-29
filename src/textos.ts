import type Phaser from 'phaser';
import originales from './textos-originales.txt?raw';
import propios from '../personalizar/textos.txt?raw';

/** Lee líneas "clave = valor"; ignora las notas (#) y las vacías */
export function leerLista(t: string): Record<string, string> {
  const r: Record<string, string> = {};
  for (const linea of t.replace(/^\uFEFF/, '').split(/\r\n|\r|\n/)) {
    const i = linea.indexOf('=');
    if (i < 1 || /^\s*#/.test(linea)) continue;
    r[linea.slice(0, i).trim()] = linea.slice(i + 1).trim();
  }
  return r;
}

const TEXTOS = { ...leerLista(originales), ...leerLista(propios) };

// La fuente del juego dibuja mal las mayúsculas con tilde; la Ñ sí la tiene
const paraFuente = (t: string) => t.toUpperCase().replace(/[^Ñ]/g, c => c.normalize('NFD').replace(/[\u0300-\u036f]/g, ''))
  .replace(/[“”«»]/g, '"').replace(/[‘’]/g, "'").replace(/…/g, '...');

/** Texto del juego. "|" es salto de línea y {n} se sustituye por el dato */
export function T(clave: string, datos: Record<string, string | number> = {}): string {
  const libre = clave.startsWith('juego.') || clave.startsWith('compartir.');
  const t = (TEXTOS[clave] ?? '').normalize('NFC');
  // Se separan los huecos para no pasarlos a mayúsculas ("x2" también se queda como está)
  return t.split(/(\{\w+\}|\bx(?=\d|\{))/).map(p => {
    const hueco = /^\{(\w+)\}$/.exec(p);
    return hueco ? String(datos[hueco[1]] ?? p) : libre || p === 'x' ? p : paraFuente(p);
  }).join('').replace(/\|/g, '\n');
}

/** Pone el tamaño de letra y lo reduce lo justo si el texto no cabe a lo ancho */
const encajados = new WeakMap<Phaser.GameObjects.Text, string>();
export function encajar(o: Phaser.GameObjects.Text, tam: number, ancho = 520) {
  const estado = `${tam} ${ancho} ${o.text}`;
  if (encajados.get(o) === estado) return o; // el marcador llama en cada fotograma: no se redibuja sin cambios
  encajados.set(o, estado);
  o.setFontSize(tam);
  if (o.width > ancho) o.setFontSize(Math.max(6, Math.floor((tam * ancho) / o.width)));
  return o;
}
