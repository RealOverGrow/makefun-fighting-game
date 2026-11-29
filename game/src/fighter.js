// Ember Clash — the fighter. One class, one job: body, states and moves.
// States: idle, walk, jump, block, attack (startup/active/recover), hit, ko.
import { ARENA, MOVES } from './config.js';

export class Fighter {
  constructor(def, index, x) {
    this.def = def;
    this.index = index;
    this.x = x;
    this.y = ARENA.floorY - this.def.height;
    this.vx = 0;
    this.vy = 0;
    this.facing = index === 0 ? 1 : -1;
    this.hp = 100;
    this.meter = 0;
    this.state = 'idle';
    this.stateTime = 0;
    this.attack = null;
    this.attackHit = false;
    this.blocking = false;
    this.onGround = true;
    this.rounds = 0;
    this.flash = 0;
    this.walkCycle = 0;
  }

  get w() { return this.def.width; }
  get h() { return this.def.height; }
  get centerX() { return this.x + this.w / 2; }
  get feetY() { return this.y + this.h; }

  reset(x) {
    this.x = x; this.y = ARENA.floorY - this.h; this.vx = 0; this.vy = 0;
    this.hp = 100; this.meter = 0; this.state = 'idle'; this.stateTime = 0;
    this.attack = null; this.attackHit = false; this.blocking = false;
    this.onGround = true; this.facing = this.index === 0 ? 1 : -1; this.flash = 0;
  }

  startAttack(name, sound) {
    const move = MOVES[name];
    if (name === 'bolt' && this.meter < 50) return null;
    if (name === 'bolt') this.meter -= 50;
    this.attack = { name, move, t: 0, phase: 'startup' };
    this.state = 'attack';
    this.stateTime = 0;
    this.attackHit = false;
    if (name === 'bolt') sound.bolt(); else sound.swing();
    return this.attack;
  }

  // Returns 'blocked', 'hit' or null. Called by the match when attack boxes overlap.
  takeHit(move, attacker, sound, effects) {
    if (this.state === 'ko') return null;
    if (this.blocking && this.onGround && this.facing === -attacker.facing) {
      this.hp = Math.max(1, this.hp - 1); // chip damage: a block still costs 1 hp
      this.meter = Math.min(100, this.meter + 4);
      this.state = 'hit'; this.stateTime = 0; this.hitstun = move.blockstun;
      this.x += attacker.facing * move.push * 0.5;
      sound.block();
      effects.sparks(this.centerX, this.y + 60, '#b8ecff', 6);
      return 'blocked';
    }
    this.hp = Math.max(0, this.hp - move.damage);
    this.meter = Math.min(100, this.meter + 6);
    this.state = 'hit'; this.stateTime = 0; this.hitstun = move.hitstun;
    this.flash = 6;
    this.x += attacker.facing * move.push;
    this.vy = move.name === 'heavy' ? -4 : 0;
    if (move.name === 'heavy') { sound.heavyHit(); effects.shake(7); } else { sound.hit(); effects.shake(3); }
    effects.sparks(this.centerX, this.y + 60, '#ffd166', move.name === 'heavy' ? 14 : 9);
    if (this.hp <= 0) { this.state = 'ko'; this.stateTime = 0; }
    return 'hit';
  }

  update(intent, opponent, sound, effects) {
    this.stateTime++;
    if (this.flash > 0) this.flash--;
    if (this.state === 'ko') { this.applyPhysics(); return; }

    if (this.state === 'hit') {
      if (this.stateTime >= (this.hitstun || 10)) { this.state = 'idle'; this.stateTime = 0; }
      this.applyPhysics();
      return;
    }

    if (this.state === 'attack' && this.attack) {
      const a = this.attack;
      a.t++;
      const total = a.move.startup + a.move.active + a.move.recover;
      a.phase = a.t <= a.move.startup ? 'startup' : a.t <= a.move.startup + a.move.active ? 'active' : 'recover';
      if (a.t >= total) { this.attack = null; this.state = 'idle'; this.stateTime = 0; }
      this.applyPhysics();
      return;
    }

    // Grounded, free to act.
    this.blocking = Boolean(intent.block && this.onGround);
    if (intent.jump && this.onGround) {
      this.vy = this.def.jump;
      this.onGround = false;
      this.state = 'jump';
      sound.jump();
    } else if (intent.bolt) {
      const made = this.startAttack('bolt', sound);
      if (made) return { spawnBolt: true };
    } else if (intent.heavy) {
      this.startAttack('heavy', sound);
    } else if (intent.jab) {
      this.startAttack('jab', sound);
    } else if (intent.left && !intent.right) {
      this.vx = -this.def.walk;
      this.state = 'walk'; this.walkCycle += 0.3;
    } else if (intent.right && !intent.left) {
      this.vx = this.def.walk;
      this.state = 'walk'; this.walkCycle += 0.3;
    } else {
      this.vx = 0;
      this.state = this.blocking ? 'block' : 'idle';
    }
    this.applyPhysics();
    // Face the opponent when free.
    if (this.state !== 'attack') this.facing = opponent.centerX >= this.centerX ? 1 : -1;
    return null;
  }

  applyPhysics() {
    this.vy += ARENA.gravity;
    this.x += this.vx;
    this.y += this.vy;
    if (this.y >= ARENA.floorY - this.h) { this.y = ARENA.floorY - this.h; this.vy = 0; this.onGround = true; if (this.state === 'jump') { this.state = 'idle'; this.stateTime = 0; } }
    else this.onGround = false;
    this.x = Math.max(ARENA.leftWall, Math.min(ARENA.rightWall - this.w, this.x));
    this.vx = 0;
  }

  // Attack reach box while the move is in its active frames.
  attackBox() {
    if (this.state !== 'attack' || !this.attack || this.attack.phase !== 'active') return null;
    const move = this.attack.move;
    if (this.attack.name === 'bolt') return null;
    const front = this.facing === 1 ? this.x + this.w : this.x - move.reach;
    return { x: front, y: this.y + 30, w: move.reach, h: 70, move, name: this.attack.name };
  }
}

// A projectile: travels straight, dies on a hit, a block or the wall.
export class Bolt {
  constructor(owner, x, y, dir, color) {
    this.owner = owner;
    this.x = x; this.y = y;
    this.vx = dir * MOVES.bolt.speed;
    this.color = color;
    this.dead = false;
    this.r = 14;
  }
  update() { this.x += this.vx; if (this.x < 20 || this.x > ARENA.width - 20) this.dead = true; }
}
