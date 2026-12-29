import Phaser from 'phaser';

const ARRIBA = 22, GOLPE = -97; // ángulos del martillo

// Churrero con su perol: cuerpo detrás, aceite burbujeando y espumadera que gira desde el hombro
export class Brasa extends Phaser.GameObjects.Container {
  private cuerpo: Phaser.GameObjects.Image;
  private martillo: Phaser.GameObjects.Image;
  private lingote: Phaser.GameObjects.Image;

  constructor(s: Phaser.Scene, x: number, y: number) {
    const cuerpo = s.add.image(0, 0, 'brasa');
    const yunque = s.add.image(0, 42, 'yunque').setOrigin(0.5, 1);
    const lingote = s.add.image(0, 12, 'lingote').setScale(1.4, 1);
    const martillo = s.add.image(28, 0, 'martillo').setOrigin(0.5, 1).setAngle(ARRIBA);
    super(s, x, y, [cuerpo, yunque, lingote, martillo]);
    this.cuerpo = cuerpo; this.martillo = martillo; this.lingote = lingote;
    s.add.existing(this);
  }

  /** resto: 1 justo al golpear, 0 cuando toca el siguiente golpe */
  animar(resto: number, forjando: boolean, calor: number, inclinacion: number) {
    const r = Phaser.Math.Clamp(resto, 0, 1);
    const L = Phaser.Math.Linear;
    this.martillo.setAngle(r > 0.35 ? L(ARRIBA, GOLPE, (r - 0.35) / 0.65) : forjando ? L(GOLPE, ARRIBA, r / 0.35) : ARRIBA).setScale(1);
    this.cuerpo.setAngle(inclinacion).setY(r > 0.7 ? 2 : 0);
    this.lingote.setAlpha(0.65 + calor * 0.35).setScale(1.4, 1 + calor * 0.5);
  }

  /** Chocolatazo, p de 0 a 1: la espumadera crece en alto y cae */
  animarMartillazo(p: number) {
    const sube = Math.min(1, p / 0.8);
    this.martillo.setScale(1 + sube * 2).setAngle(p < 0.8 ? ARRIBA + sube * 18 : Phaser.Math.Linear(40, GOLPE, (p - 0.8) / 0.2));
    this.cuerpo.setAngle(p < 0.8 ? sube * 7 : -4);
  }
}
