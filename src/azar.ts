import Phaser from 'phaser';

/**
 * Azar con semilla: la misma semilla da siempre la misma partida.
 * Cada asunto usa su propia secuencia para que jugar distinto no altere las demás.
 */
export class Azar {
  private secuencias = new Map<string, Phaser.Math.RandomDataGenerator>();

  constructor(private semilla: string) {}

  de(asunto: string) {
    let s = this.secuencias.get(asunto);
    if (!s) this.secuencias.set(asunto, s = new Phaser.Math.RandomDataGenerator([`${this.semilla}/${asunto}`]));
    return s;
  }

  barajar<T>(asunto: string, l: readonly T[]): T[] {
    const a = [...l], s = this.de(asunto);
    for (let i = a.length - 1; i > 0; i--) { const j = s.between(0, i); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
}
