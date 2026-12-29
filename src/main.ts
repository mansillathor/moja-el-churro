import Phaser from 'phaser';
import '@fontsource/press-start-2p/latin-400.css';
import { ALTO, ANCHO, FUENTE } from './config';
import { cargarImagenes, ponerImagenes } from './imagenes';
import { T } from './textos';
import { crearTexturas } from './textures';
import { IntroScene } from './scenes/IntroScene';
import { GameScene } from './scenes/GameScene';
import { LogrosScene } from './scenes/LogrosScene';
import { RecordScene } from './scenes/RecordScene';
import { RetoScene } from './scenes/RetoScene';

// Genera los gráficos por código, pone encima los de "personalizar" y pasa a la intro
class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }
  create() {
    crearTexturas(this);
    ponerImagenes(this);
    this.scene.start('Intro');
  }
}

async function arrancar() {
  document.title = T('juego.nombre');
  await cargarImagenes();
  // Si la fuente no carga, el juego arranca igual con la de reserva
  try { await document.fonts.load(`16px ${FUENTE}`, 'A9'); } catch { /* fuente de reserva */ }

  const juego = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'juego',
    width: ANCHO,
    height: ALTO,
    backgroundColor: '#0b0710',
    antialias: false,
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    scene: [BootScene, IntroScene, GameScene, RecordScene, LogrosScene, RetoScene],
  });
  // Solo en desarrollo: acceso desde la consola para depurar
  if (import.meta.env.DEV) (window as unknown as { juego: Phaser.Game }).juego = juego;
}

void arrancar();
