import Phaser from 'phaser';
import { FRANJA } from './config';

// Botón de martillazo (coordenadas del juego), en la esquina para dejar libre la franja
export const BOTON = { x: 62, y: 912, r: 50 };

/**
 * Único punto de entrada de los controles. El juego solo lee "eje" (-1 a 1),
 * "forjar" y "martillazo()". El dedo (o el ratón) en la franja inferior solo mueve;
 * más arriba, mueve y forja.
 * ALT se evita a propósito: ALT + flecha es "página anterior" en el navegador.
 */
export class Controles {
  private t: Record<'izq' | 'der' | 'a' | 'd' | 'espacio' | 'g', Phaser.Input.Keyboard.Key> | null = null;
  private pedido = false;
  private arriba: boolean | null = null; // último lado de la franja; null sin dedo

  constructor(private s: Phaser.Scene) {
    s.input.addPointer(1); // un dedo mueve y otro pulsa el martillo
    s.input.on('pointerdown', (p: Phaser.Input.Pointer) => { if (this.enBoton(p)) this.pedido = true; });

    // Phaser deja de seguir el dedo si sale del lienzo hacia los márgenes negros
    const seguir = (e: TouchEvent) => {
      for (const t of Array.from(e.changedTouches)) {
        const p = [s.input.pointer1, s.input.pointer2].find(q => q?.isDown && q.identifier === t.identifier);
        p?.position.set(s.scale.transformX(t.pageX), s.scale.transformY(t.pageY));
      }
    };
    window.addEventListener('touchmove', seguir, { passive: true });
    s.events.once('shutdown', () => window.removeEventListener('touchmove', seguir));

    const k = s.input.keyboard;
    if (!k) return;
    this.t = k.addKeys({ izq: 'LEFT', der: 'RIGHT', a: 'A', d: 'D', espacio: 'SPACE', g: 'G' }) as NonNullable<typeof this.t>;
    k.on('keydown', (e: KeyboardEvent) => {
      if (!e.repeat && (e.code === 'KeyB' || e.code === 'KeyH')) this.pedido = true;
    });
    // Evita que las teclas del juego muevan la página, sin bloquear los atajos del navegador
    const frenar = (e: KeyboardEvent) => {
      if (!e.ctrlKey && !e.metaKey && /^(Arrow|Key[ABDGHMP]$|Space)/.test(e.code)) e.preventDefault();
    };
    window.addEventListener('keydown', frenar);
    // Al perder el foco se sueltan las teclas para que no se queden pulsadas
    const soltar = () => k.resetKeys();
    s.game.events.on('blur', soltar);
    s.events.once('shutdown', () => {
      window.removeEventListener('keydown', frenar);
      s.game.events.off('blur', soltar);
    });
  }

  private enBoton(p: Phaser.Input.Pointer) {
    return Math.abs(p.downX - BOTON.x) < BOTON.r && Math.abs(p.downY - BOTON.y) < BOTON.r;
  }

  // Primer dedo (o ratón) que no esté sobre el botón
  private dedo() {
    const i = this.s.input;
    return [i.mousePointer, i.pointer1, i.pointer2].find(p => p?.isDown && !this.enBoton(p));
  }

  /** true si el dedo está en la franja de solo mover */
  get enFranja(): boolean {
    const p = this.dedo();
    if (!p) { this.arriba = null; return false; }
    const borde = FRANJA.y + (this.arriba === null ? 0 : this.arriba ? FRANJA.margen : -FRANJA.margen);
    this.arriba = p.y < borde;
    return !this.arriba;
  }

  private get teclado(): number {
    const t = this.t;
    return t ? Number(t.der.isDown || t.d.isDown) - Number(t.izq.isDown || t.a.isDown) : 0;
  }

  /** true si se está moviendo sin forjar, con el dedo o con el teclado */
  get soloMueve(): boolean { return this.enFranja || (!!this.teclado && !this.forjar); }

  eje(xJugador: number): number {
    const teclado = this.teclado;
    if (teclado) return teclado;
    const p = this.dedo();
    return p ? Phaser.Math.Clamp((p.x - xJugador) / 45, -1, 1) : 0;
  }

  get forjar(): boolean {
    const t = this.t;
    return !!(t && (t.espacio.isDown || t.g.isDown)) || (!!this.dedo() && !this.enFranja);
  }

  // Devuelve true una sola vez por pulsación
  martillazo(): boolean {
    const p = this.pedido;
    this.pedido = false;
    return p;
  }
}
