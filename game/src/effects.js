// Ember Clash — particles and screen shake. One job: juice on top of the fight.
export class Effects {
  constructor() {
    this.particles = [];
    this.shakeMag = 0;
    this.shakeTime = 0;
    this.hitstop = 0;
    this.flashWhite = 0;
  }

  sparks(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 2 + Math.random() * 6;
      this.particles.push({
        x, y,
        vx: Math.cos(a) * s, vy: Math.sin(a) * s - 2,
        life: 14 + Math.random() * 12, max: 26,
        size: 3 + Math.random() * 5, color,
      });
    }
  }

  burst(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 1 + Math.random() * 9;
      this.particles.push({
        x, y,
        vx: Math.cos(a) * s, vy: Math.sin(a) * s - 3,
        life: 20 + Math.random() * 20, max: 40,
        size: 4 + Math.random() * 7, color,
      });
    }
  }

  shake(mag) { this.shakeMag = Math.max(this.shakeMag, mag); this.shakeTime = 10; }
  freeze(frames) { this.hitstop = Math.max(this.hitstop, frames); }
  whiteFlash() { this.flashWhite = 8; }

  update() {
    if (this.shakeTime > 0) { this.shakeTime--; if (this.shakeTime === 0) this.shakeMag = 0; }
    if (this.flashWhite > 0) this.flashWhite--;
    for (const p of this.particles) {
      p.x += p.vx; p.y += p.vy; p.vy += 0.25; p.life--;
    }
    this.particles = this.particles.filter((p) => p.life > 0);
  }

  offset() {
    if (this.shakeMag <= 0) return { x: 0, y: 0 };
    return {
      x: (Math.random() - 0.5) * this.shakeMag * 2,
      y: (Math.random() - 0.5) * this.shakeMag * 2,
    };
  }

  draw(ctx) {
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.max);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
    ctx.globalAlpha = 1;
  }
}

// A short white flash sells a knockout harder than any single sound can.
export function koFlash(effects) {
  effects.whiteFlash();
  effects.shake(12);
  effects.freeze(10);
}
