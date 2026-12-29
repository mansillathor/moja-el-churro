import Phaser from 'phaser';
import { ALTO, ANCHO, esTactil, FUENTE, JEFE, REDUCIR_MOVIMIENTO } from '../config';
import { Estrellas } from '../starfield';
import { activarAudio, sfx } from '../audio';
import { TIPOS_JEFE, type TipoJefe } from '../boss';
import { musica } from '../music';
import { Boton } from '../boton';
import { Brasa } from '../brasa';
import { TODOS, totalLogros } from '../logros';
import { tabla } from '../records';

// Desde dónde entra cada letra: posición inicial y giro
const ENTRADAS = [
  { k: 'F', x: -160, y: 120, giro: -200 },
  { k: 'O', x: 120, y: -200, giro: 160 },
  { k: 'R', x: 270, y: ALTO + 160, giro: -120 },
  { k: 'G', x: 420, y: -200, giro: -160 },
  { k: 'E', x: ANCHO + 160, y: 160, giro: 200 },
];

export class IntroScene extends Phaser.Scene {
  private estrellas!: Estrellas;
  private lista = false;
  private brasa: Brasa | null = null;
  private ritmo = 0;
  private btnLogros: Boton | null = null;
  private btnReto: Boton | null = null;
  private finales: (() => void)[] = []; // colocan cada letra en su sitio al saltar la intro
  private chispas!: Phaser.GameObjects.Particles.ParticleEmitter;

  constructor() { super('Intro'); }

  /** directo: sin animación, al volver de otra pantalla */
  create(datos?: { directo?: boolean }) {
    musica.iniciar('calma');
    this.lista = false;
    this.finales = [];
    this.brasa = null;
    this.btnLogros = this.btnReto = null;
    this.estrellas = new Estrellas(this);
    this.estrellas.velocidad = REDUCIR_MOVIMIENTO ? 1 : 9;

    this.chispas = this.add.particles(0, 0, 'px', {
      speed: { min: 80, max: 380 }, lifespan: { min: 250, max: 650 }, gravityY: 500,
      scale: { start: 1.6, end: 0 }, tint: [0xffe06a, 0xff7a1a, 0xffffff], emitting: false,
    }).setDepth(20);

    ENTRADAS.forEach((e, i) => {
      const l = this.add.image(e.x, e.y, 'letra_' + e.k).setAngle(e.giro).setScale(2.4).setDepth(5);
      this.finales.push(() => l.setPosition(98 + i * 87, 190).setAngle(0).setScale(1));
      this.tweens.add({
        targets: l, x: 98 + i * 87, y: 190, angle: 0, scale: 1,
        delay: 350 + i * 260, duration: 520, ease: 'Cubic.easeIn',
        onComplete: () => this.choque(l.x, l.y, 14, 0.004),
      });
    });

    // El 9 cae el último, desde "la cámara", con el golpe más fuerte
    const halo = this.add.image(270, 362, 'brillo').setTint(0xff5a10).setScale(3.6).setAlpha(0).setBlendMode('ADD').setDepth(3);
    const nueve = this.add.image(270, 362, 'letra_9').setScale(9).setAlpha(0).setDepth(6);
    const rematar = () => {
      this.choque(270, 362, 50, 0.014);
      if (!REDUCIR_MOVIMIENTO) this.cameras.main.flash(180, 255, 190, 110);
      this.estrellas.velocidad = 1;
      halo.setAlpha(0.5);
      if (!REDUCIR_MOVIMIENTO) this.tweens.add({ targets: halo, alpha: 0.25, yoyo: true, repeat: -1, duration: 900 });
      this.presentar();
    };
    this.finales.push(() => { nueve.setScale(1).setAlpha(1); rematar(); });
    this.tweens.add({
      targets: nueve, scale: 1, alpha: 1, delay: 2250, duration: 420, ease: 'Quart.easeIn',
      onComplete: rematar,
    });

    const pulsar = (jefe?: TipoJefe) => {
      activarAudio();
      if (!this.lista) this.saltar();
      else { this.lista = false; sfx.oleada(); this.scene.start('Juego', { oleada: jefe ? JEFE.cada : 1, jefe }); }
    };
    const abrir = (escena: 'Logros' | 'Reto') => { this.lista = false; activarAudio(); sfx.rebote(); this.scene.start(escena); };
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.lista && this.btnLogros?.toca(p)) abrir('Logros');
      else if (this.lista && this.btnReto?.toca(p)) abrir('Reto');
      else pulsar();
    });
    this.input.keyboard?.addCapture('SPACE,UP,DOWN');
    this.input.keyboard?.on('keydown', (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (['Enter', 'Space', 'KeyG'].includes(e.code)) pulsar();
      if (e.code === 'KeyL' && this.lista) abrir('Logros');
      if (e.code === 'KeyR' && this.lista) abrir('Reto');
      const n = /^(?:Digit|Numpad)([123])$/.exec(e.code); // atajo de prueba: directo a un jefe
      if (n && this.lista) pulsar(TIPOS_JEFE[Number(n[1]) - 1]);
    });
    if (REDUCIR_MOVIMIENTO || datos?.directo) this.saltar();
  }

  private choque(x: number, y: number, n: number, fuerza: number) {
    sfx.golpe();
    this.chispas.explode(n, x, y + 40);
    if (!REDUCIR_MOVIMIENTO) this.cameras.main.shake(140, fuerza);
  }

  // Una pulsación durante la animación la completa al momento
  private saltar() {
    this.tweens.killAll();
    this.finales.forEach(f => f());
  }

  private presentar() {
    if (this.lista) return;
    this.lista = true;
    const texto = (y: number, t: string, tam: number, color: string) =>
      this.add.text(270, y, t, { fontFamily: FUENTE, fontSize: `${tam}px`, color, align: 'center', lineSpacing: tam < 14 ? 5 : 10 }).setOrigin(0.5).setDepth(8);

    texto(500, 'DEFIENDE LA FORJA', 16, '#ffc58a');
    const m = tabla()[0];
    if (m) texto(36, `RECORD: ${m.nombre} ${String(m.puntos).padStart(6, '0')}`, 14, '#ffe06a');
    this.btnLogros = new Boton(this, 152, 88, 212, 40, `LOGROS ${totalLogros()}/${TODOS.length}`, 13, 8);
    this.btnReto = new Boton(this, 388, 88, 212, 40, 'RETO DIARIO', 13, 8);

    // Estampa: Brasa frente a la Espora, sobre el tejado de la fundición
    this.add.image(270, ALTO, 'fundicion').setOrigin(0.5, 1).setDepth(2);
    this.add.image(270, 790, 'brillo').setTint(0xff6a14).setAlpha(0.35).setScale(3).setBlendMode('ADD').setDepth(1);
    this.brasa = new Brasa(this, 270, 752);
    this.brasa.setScale(2).setDepth(4);
    [['aguja', 70, 590], ['brote', 145, 625], ['brote', 395, 625], ['aguja', 470, 590], ['saco', 60, 690], ['saco', 480, 690]].forEach(([k, x, y], i) => {
      const e = this.add.image(x as number, y as number, k as string).setDepth(3);
      if (!REDUCIR_MOVIMIENTO) this.tweens.add({ targets: e, y: (y as number) + 12, yoyo: true, repeat: -1, duration: 900 + i * 90, ease: 'Sine.easeInOut' });
    });

    const tactil = esTactil();
    const p = texto(575, tactil ? 'TOCA PARA\nEMPEZAR' : 'PULSA ENTER\nPARA EMPEZAR', 16, '#ffffff');
    this.tweens.add({ targets: p, alpha: 0.15, yoyo: true, repeat: -1, duration: 650, ease: 'Stepped' });
    texto(908, tactil ? 'DEDO ABAJO: SOLO MOVER\nDEDO ARRIBA: MOVER Y FORJAR\nBOMBA: TOCA EL MARTILLO' : 'MOVER: FLECHAS O A-D\nFORJAR: ESPACIO O G  BOMBA: B O H\nP: PAUSA  M: SONIDO\nL: LOGROS  R: RETO DIARIO\n1, 2, 3: PROBAR JEFES', 12, '#ffe9c8')
      .setBackgroundColor('#231f2a').setPadding(10, 6, 10, 6);
  }

  update(_t: number, ms: number) {
    const dt = Math.min(ms, 50) / 1000;
    this.estrellas.update(dt);
    // Brasa trabaja en el yunque mientras espera
    if (this.brasa && !REDUCIR_MOVIMIENTO) {
      this.ritmo -= dt;
      if (this.ritmo <= 0) { this.ritmo = 0.8; this.chispas.explode(7, 270, 745); }
      this.brasa.animar(this.ritmo / 0.8, true, 0.4, 0);
    }
  }
}
