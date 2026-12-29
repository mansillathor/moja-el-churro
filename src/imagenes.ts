import Phaser from 'phaser';
import nombres from './nombres.json';

// Imágenes de la carpeta "personalizar". Si falta alguna, se queda el dibujo original
const URLS = import.meta.glob('../personalizar/imagenes/*.{png,PNG}', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const cargadas = new Map<string, HTMLImageElement>();

export async function cargarImagenes() {
  await Promise.all(Object.entries(URLS).map(async ([ruta, url]) => {
    const img = new Image();
    // Con onload y no con decode(), que se queda esperando en las pestañas de fondo
    try { await new Promise((si, no) => { img.onload = si; img.onerror = no; img.src = url; }); cargadas.set(ruta.split('/').pop()!.replace(/\.png$/i, ''), img); }
    catch { console.warn(`No se puede leer la imagen ${ruta}: se usa el dibujo original`); }
  }));
}

// Se ajusta al hueco sin deformarla, para no cambiar el tamaño de los blancos. "cubrir" la recorta en vez de dejar bordes
function pintar(c: CanvasRenderingContext2D, img: HTMLImageElement, cubrir: boolean) {
  const { width: w, height: h } = c.canvas, e = Math[cubrir ? 'max' : 'min'](w / img.width, h / img.height);
  const an = Math.round(img.width * e), al = Math.round(img.height * e);
  c.clearRect(0, 0, w, h);
  c.imageSmoothingEnabled = e < 1; c.imageSmoothingQuality = 'high'; // al agrandar, el píxel se queda nítido
  c.drawImage(img, Math.round((w - an) / 2), Math.round((h - al) / 2), an, al);
}

/** Llamar después de crear las texturas originales */
export function ponerImagenes(s: Phaser.Scene) {
  for (const [nombre, clave] of Object.entries(nombres.imagenes)) {
    const img = cargadas.get(nombre), t = s.textures.get(clave);
    if (!img || !(t instanceof Phaser.Textures.CanvasTexture)) continue;
    const c = t.getContext(), { width: w, height: h } = c.canvas;
    const antes = c.getImageData(0, 0, w, h).data;
    pintar(c, img, clave === 'fundicion');
    const ahora = c.getImageData(0, 0, w, h);
    if (antes.every((v, i) => v === ahora.data[i])) continue; // es el dibujo original
    t.refresh();
    // Destello al recibir un golpe: la silueta en blanco. Los jefes solo lo usan con la postura de ataque
    const b = s.textures.exists(clave + '_b') && !s.textures.exists(clave + '_abierta') ? clave + '_b' : clave.endsWith('_abierta') ? clave.replace('_abierta', '_b') : '';
    const silueta = b && s.textures.get(b);
    if (!(silueta instanceof Phaser.Textures.CanvasTexture)) continue;
    for (let i = 0; i < ahora.data.length; i += 4) ahora.data[i] = ahora.data[i + 1] = ahora.data[i + 2] = 255;
    silueta.getContext().putImageData(ahora, 0, 0);
    silueta.refresh();
  }
  // Opcionales: un fondo para todas las pantallas y un título de una sola pieza
  for (const [nombre, [w, h]] of Object.entries(nombres.extras)) {
    const img = cargadas.get(nombre), t = img && s.textures.createCanvas(nombre, w, h);
    if (t) { pintar(t.getContext(), img, nombre === 'fondo'); t.refresh(); }
  }
}
