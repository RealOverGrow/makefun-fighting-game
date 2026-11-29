// Ember Clash — the match. Screens (title / fight / over), rounds, timer,
// collisions, projectiles, banners and the render loop. Entry point of the game.
import { ARENA, FIGHTERS, MOVES } from './config.js';
import { Fighter, Bolt } from './fighter.js';
import { Keyboard, readIntent } from './input.js';
import { SoundBank, musicPulse } from './audio.js';
import { Effects, koFlash } from './effects.js';
import { drawWorld, drawHUD } from './render.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

class Match {
  constructor() {
    this.keyboard = new Keyboard();
    this.sound = new SoundBank();
    this.effects = new Effects();
    this.p1 = new Fighter(FIGHTERS[0], 0, 380);
    this.p2 = new Fighter(FIGHTERS[1], 1, 840);
    this.bolts = [];
    this.screen = 'title';
    this.round = 1;
    this.timer = ARENA.roundTime;
    this.frame = 0;
    this.banner = '';
    this.bannerTime = 0;
    this.roundEnd = 0;
    this.winner = null;
    this.announce('Ember Clash. Press Enter to fight.');
  }

  announce(text) { if (status) status.textContent = text; }

  resetPositions() {
    this.p1.reset(380);
    this.p2.reset(840);
    this.bolts = [];
    this.timer = ARENA.roundTime;
    this.banner = `ROUND ${this.round}`;
    this.bannerTime = 90;
    this.roundEnd = 0;
    this.sound.round();
  }

  startMatch() {
    this.p1.rounds = 0; this.p2.rounds = 0;
    this.round = 1; this.winner = null;
    this.screen = 'fight';
    this.resetPositions();
    this.announce('Round 1. Fight!');
  }

  spawnBolt(owner, x, y) {
    const dir = owner.facing;
    const bx = x !== undefined ? x : owner.centerX + dir * (owner.w / 2 + 16);
    const by = y !== undefined ? y : owner.y + 70;
    this.bolts.push(new Bolt(owner, bx, by, dir, owner.def.boltColor));
  }

  resolveHits(attacker, defender) {
    const box = attacker.attackBox();
    if (!box) return;
    if (attacker.attackHit) return;
    const overlap = box.x < defender.x + defender.w && box.x + box.w > defender.x
      && box.y < defender.y + defender.h && box.y + box.h > defender.y;
    if (!overlap) return;
    attacker.attackHit = true;
    attacker.meter = Math.min(100, attacker.meter + box.move.meter);
    const result = defender.takeHit(box.move, attacker, this.sound, this.effects);
    if (result === 'hit') this.effects.freeze(box.name === 'heavy' ? 6 : 3);
  }

  resolveBolts() {
    for (const b of this.bolts) {
      b.update();
      if (b.dead) continue;
      const target = b.owner === this.p1 ? this.p2 : this.p1;
      const hit = Math.abs(b.x - target.centerX) < target.w / 2 + b.r
        && b.y > target.y + 10 && b.y < target.y + target.h;
      if (hit) {
        b.dead = true;
        const result = target.takeHit(MOVES.bolt, b.owner, this.sound, this.effects);
        if (result === 'hit') this.effects.freeze(4);
        this.effects.sparks(b.x, b.y, b.color, 10);
      }
    }
    this.bolts = this.bolts.filter((b) => !b.dead);
  }

  separate() {
    const a = this.p1, b = this.p2;
    if (a.y + a.h < b.y || b.y + b.h < a.y) return;
    const overlap = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
    if (overlap > 0) {
      const push = overlap / 2 + 0.5;
      if (a.centerX < b.centerX) { a.x -= push; b.x += push; }
      else { a.x += push; b.x -= push; }
      a.x = Math.max(ARENA.leftWall, Math.min(ARENA.rightWall - a.w, a.x));
      b.x = Math.max(ARENA.leftWall, Math.min(ARENA.rightWall - b.w, b.x));
    }
  }

  endRound(winner, reason) {
    if (this.roundEnd > 0) return;
    this.roundEnd = 120;
    this.banner = reason === 'time' ? 'TIME UP!' : 'K.O.!';
    this.bannerTime = 110;
    if (winner) {
      winner.rounds++;
      this.sound.ko();
      koFlash(this.effects);
      this.announce(`${winner.def.name} takes round ${this.round}.`);
    } else {
      this.announce('Draw round.');
    }
  }

  nextRound() {
    if (this.p1.rounds >= ARENA.roundsToWin || this.p2.rounds >= ARENA.roundsToWin) {
      this.winner = this.p1.rounds > this.p2.rounds ? this.p1 : this.p2;
      this.screen = 'over';
      this.sound.win();
      this.announce(`${this.winner.def.name} wins the match! Press Enter to play again.`);
      return;
    }
    this.round++;
    this.resetPositions();
  }

  update() {
    this.frame++;
    if (this.screen === 'title') {
      if (this.keyboard.hit('Enter')) { this.sound.ensure(); this.startMatch(); }
      return;
    }
    if (this.screen === 'over') {
      if (this.keyboard.hit('Enter')) { this.sound.ensure(); this.startMatch(); }
      return;
    }
    // Fight screen.
    if (this.bannerTime > 0) this.bannerTime--;
    if (this.roundEnd > 0) {
      this.roundEnd--;
      this.effects.update();
      if (this.roundEnd === 0) this.nextRound();
      return;
    }
    if (this.bannerTime > 0) { this.effects.update(); return; } // round intro pause
    if (this.effects.hitstop > 0) { this.effects.hitstop--; return; }
    this.timer -= 1 / 60;
    musicPulse(this.sound, 1 / 60);
    const i1 = readIntent(this.keyboard, FIGHTERS[0].keys);
    const i2 = readIntent(this.keyboard, FIGHTERS[1].keys);
    const r1 = this.p1.update(i1, this.p2, this.sound, this.effects);
    const r2 = this.p2.update(i2, this.p1, this.sound, this.effects);
    if (r1 && r1.spawnBolt) this.spawnBolt(this.p1);
    if (r2 && r2.spawnBolt) this.spawnBolt(this.p2);
    this.separate();
    this.resolveHits(this.p1, this.p2);
    this.resolveHits(this.p2, this.p1);
    this.resolveBolts();
    this.effects.update();
    if (this.p1.hp <= 0 || this.p2.hp <= 0) {
      const winner = this.p1.hp > 0 ? this.p1 : this.p2.hp > 0 ? this.p2 : null;
      this.endRound(winner, 'ko');
    } else if (this.timer <= 0) {
      const winner = this.p1.hp === this.p2.hp ? null : this.p1.hp > this.p2.hp ? this.p1 : this.p2;
      this.endRound(winner, 'time');
    }
    if (this.keyboard.hit('KeyM')) this.sound.toggleMute();
    if (this.keyboard.hit('KeyR')) this.startMatch();
  }
}

function drawTitle(ctx, match, t) {
  ctx.fillStyle = '#0b0714';
  ctx.fillRect(0, 0, ARENA.width, ARENA.height);
  drawWorld(ctx, match, t);
  ctx.fillStyle = 'rgba(11,7,20,0.55)';
  ctx.fillRect(0, 0, ARENA.width, ARENA.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 96px system-ui, sans-serif';
  ctx.fillText('EMBER CLASH', 640, 210);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText('A two-player fighting game — one keyboard, one rooftop', 640, 262);
  ctx.font = '22px system-ui, sans-serif';
  ctx.fillStyle = '#ffb224';
  ctx.fillText('EMBER — A/D move · W jump · S block · F jab · G heavy · H fireball', 640, 340);
  ctx.fillStyle = '#7dd7ff';
  ctx.fillText('FROST — ←/→ move · ↑ jump · ↓ block · K jab · L heavy · O ice bolt', 640, 376);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 28px system-ui, sans-serif';
  const blink = Math.floor(t / 500) % 2 === 0;
  if (blink) ctx.fillText('PRESS ENTER TO FIGHT', 640, 460);
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.fillText('Best of 3 rounds · 60 seconds a round · M mute · R restart', 640, 500);
  ctx.fillText('Land hits to build meter — 50 meter fires your bolt.', 640, 530);
}

function drawOver(ctx, match, t) {
  ctx.fillStyle = '#0b0714';
  ctx.fillRect(0, 0, ARENA.width, ARENA.height);
  drawWorld(ctx, match, t);
  ctx.fillStyle = 'rgba(11,7,20,0.6)';
  ctx.fillRect(0, 0, ARENA.width, ARENA.height);
  const w = match.winner;
  ctx.textAlign = 'center';
  ctx.fillStyle = w.def.trim;
  ctx.font = 'bold 84px system-ui, sans-serif';
  ctx.fillText(`${w.def.name} WINS!`, 640, 260);
  ctx.fillStyle = '#ffffff';
  ctx.font = '28px system-ui, sans-serif';
  ctx.fillText(`"${w.def.taunt}"`, 640, 316);
  ctx.fillText(`${match.p1.rounds} — ${match.p2.rounds}  ·  ${match.p1.def.name} vs ${match.p2.def.name}`, 640, 366);
  const blink = Math.floor(t / 500) % 2 === 0;
  if (blink) {
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillText('PRESS ENTER FOR A REMATCH', 640, 450);
  }
}

function drawBanner(ctx, match) {
  if (match.bannerTime <= 0 || !match.banner) return;
  const alpha = Math.min(1, match.bannerTime / 30);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.textAlign = 'center';
  ctx.font = 'bold 88px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillText(match.banner, 642, 342);
  ctx.fillStyle = match.banner === 'K.O.!' ? '#ff4757' : '#ffd166';
  ctx.fillText(match.banner, 640, 340);
  ctx.restore();
}

const match = new Match();
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) applyShot(match, shot);

let last = performance.now();
function loop(now) {
  const dt = Math.min(100, now - last);
  last = now;
  match.update();
  ctx.clearRect(0, 0, ARENA.width, ARENA.height);
  if (match.screen === 'title') drawTitle(ctx, match, now);
  else if (match.screen === 'over') drawOver(ctx, match, now);
  else {
    drawWorld(ctx, match, now);
    drawHUD(ctx, match);
    drawBanner(ctx, match);
  }
  match.keyboard.endFrame();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
