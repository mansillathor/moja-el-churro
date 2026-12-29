import Phaser from 'phaser';
import { ALTO, ANCHO } from './config';

// Estrellas de puntos en tres capas: las cercanas son más grandes y rápidas
const CAPAS = [
  { n: 60, vel: 14, tam: 2, col: 0x6b5a80 },
  { n: 36, vel: 38, tam: 3, col: 0xb8a8c8 },
  { n: 16, vel: 90, tam: 4, col: 0xffe2b8 },
];

export class Estrellas {
  velocidad = 1;
  private puntos: { o: Phaser.GameObjects.Rectangle; vel: number; tam: number }[] = [];

  constructor(s: Phaser.Scene) {
    if (s.textures.exists('fondo')) s.add.image(0, 0, 'fondo').setOrigin(0).setDepth(-20); // opcional, ver imagenes.ts
    for (const c of CAPAS) {
      for (let i = 0; i < c.n; i++) {
        const o = s.add.rectangle(Math.random() * ANCHO, Math.random() * ALTO, c.tam, c.tam, c.col).setDepth(-10);
        this.puntos.push({ o, vel: c.vel, tam: c.tam });
      }
    }
  }

  tinte(color: number) { for (const p of this.puntos) p.o.setFillStyle(p.tam === 2 ? Phaser.Display.Color.IntegerToColor(color).darken(50).color : color); }

  update(dt: number) {
    for (const p of this.puntos) {
      p.o.y += p.vel * this.velocidad * dt;
      // A mucha velocidad los puntos se estiran en líneas
      p.o.setScale(1, Math.max(1, (p.vel * (this.velocidad - 1)) / 60));
      if (p.o.y > ALTO + 20) { p.o.y = -20; p.o.x = Math.random() * ANCHO; }
    }
  }
}
