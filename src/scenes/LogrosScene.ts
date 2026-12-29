import Phaser from 'phaser';
import { FUENTE } from '../config';
import { encajar, T } from '../textos';
import { Boton } from '../boton';
import { Estrellas } from '../starfield';
import { sfx } from '../audio';
import { LOGROS, tieneLogro, TODOS, totalLogros } from '../logros';

export class LogrosScene extends Phaser.Scene {
  private estrellas!: Estrellas;

  constructor() { super('Logros'); }

  create() {
    this.estrellas = new Estrellas(this);
    const texto = (x: number, y: number, t: string, tam: number, color: string) =>
      this.add.text(x, y, t, { fontFamily: FUENTE, fontSize: `${tam}px`, color }).setDepth(5);
    texto(270, 60, T('boton.logros', { n: totalLogros(), total: TODOS.length }), 24, '#ffe06a').setOrigin(0.5);
    TODOS.forEach((l, i) => {
      const y = 112 + i * 60, si = tieneLogro(l);
      this.add.rectangle(270, y + 24, 500, 52, si ? 0x5a2410 : 0x231f2a, 0.9).setStrokeStyle(2, si ? 0xff7a1a : 0x3a3340).setDepth(4);
      encajar(texto(34, y + 7, LOGROS[l].nombre, 14, si ? '#ffe06a' : '#8a8090'), 14, 430);
      encajar(texto(34, y + 29, LOGROS[l].reto, 12, si ? '#ffffff' : '#a89cae'), 12, si ? 430 : 474);
      if (si) this.add.image(490, y + 24, 'jarra').setDepth(5);
    });
    const volver = new Boton(this, 270, 890, 340, 60, T('boton.volver'), 16, 4);
    const salir = () => { sfx.rebote(); this.scene.start('Intro', { directo: true }); };
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => { if (volver.toca(p)) salir(); });
    this.input.keyboard?.on('keydown', (e: KeyboardEvent) => { if (!e.repeat && ['Enter', 'Escape', 'KeyL'].includes(e.code)) salir(); });
  }

  update(_t: number, ms: number) { this.estrellas.update(Math.min(ms, 50) / 1000); }
}
