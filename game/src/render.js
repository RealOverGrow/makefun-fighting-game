// Ember Clash — all drawing. Canvas 2D, flat vector art, no image assets.
// The arena is a neon rooftop at dusk: skyline, moon, string lights, floor.
import { ARENA } from './config.js';

function skyline(ctx, t) {
  const grad = ctx.createLinearGradient(0, 0, 0, ARENA.height);
  grad.addColorStop(0, '#1b1033');
  grad.addColorStop(0.55, '#3b1d4e');
  grad.addColorStop(1, '#120a1e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, ARENA.width, ARENA.height);
  // Moon and glow.
  ctx.fillStyle = '#ffe9b8';
  ctx.beginPath(); ctx.arc(1060, 110, 46, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,233,184,0.18)';
  ctx.beginPath(); ctx.arc(1060, 110, 78, 0, Math.PI * 2); ctx.fill();
  // Far buildings.
  ctx.fillStyle = '#241639';
  const far = [[0, 420, 90, 300], [100, 360, 120, 360], [230, 440, 80, 280], [320, 380, 140, 340], [700, 400, 110, 320], [820, 350, 130, 370], [960, 430, 90, 290], [1180, 380, 100, 340]];
  for (const [x, y, w, h] of far) ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#ffd166';
  for (let i = 0; i < 40; i++) {
    const bx = (i * 137) % 1240 + 20;
    const by = 380 + ((i * 53) % 180);
    if ((i * 7) % 3 === 0) ctx.fillRect(bx, by, 6, 8);
  }
  // String lights, gently swaying.
  ctx.strokeStyle = 'rgba(255,210,102,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 0; x <= ARENA.width; x += 16) {
    const y = 150 + Math.sin(x / 180 + t * 0.001) * 8 + Math.sin(x / 60) * 4;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  for (let x = 40; x < ARENA.width; x += 80) {
    const y = 150 + Math.sin(x / 180 + t * 0.001) * 8 + Math.sin(x / 60) * 4;
    ctx.fillStyle = (Math.floor(x / 80) % 2 === 0) ? '#ff6b6b' : '#ffd166';
    ctx.beginPath(); ctx.arc(x, y + 8, 5, 0, Math.PI * 2); ctx.fill();
  }
  // Rooftop floor.
  const floor = ctx.createLinearGradient(0, ARENA.floorY, 0, ARENA.height);
  floor.addColorStop(0, '#2c2140');
  floor.addColorStop(1, '#171021');
  ctx.fillStyle = floor;
  ctx.fillRect(0, ARENA.floorY, ARENA.width, ARENA.height - ARENA.floorY);
  ctx.fillStyle = '#3d2d5c';
  ctx.fillRect(0, ARENA.floorY, ARENA.width, 6);
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  for (let x = 80; x < ARENA.width; x += 160) ctx.fillRect(x, ARENA.floorY + 30, 90, 4);
}

function drawFighter(ctx, f) {
  const d = f.def;
  const x = f.x, y = f.y;
  const flash = f.flash > 0;
  ctx.save();
  ctx.translate(x + f.w / 2, y);
  ctx.scale(f.facing, 1);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(0, f.h + 8, f.w * 0.62, 8, 0, 0, Math.PI * 2); ctx.fill();
  const body = flash ? '#ffffff' : d.body;
  const dark = flash ? '#ffffff' : d.dark;
  const trim = flash ? '#ffffff' : d.trim;
  // Legs: walk cycle swings them; blocking crouches.
  const crouch = f.state === 'block' || f.state === 'hit' ? 10 : 0;
  const swing = f.state === 'walk' ? Math.sin(f.walkCycle) * 10 : 0;
  ctx.fillStyle = dark;
  ctx.fillRect(-16, f.h - 42 + crouch, 14, 42 - crouch);
  ctx.fillRect(4 + swing * 0.4, f.h - 42 + crouch, 14, 42 - crouch);
  // Torso.
  ctx.fillStyle = body;
  ctx.fillRect(-20, 44 + crouch, 40, 48 - crouch);
  ctx.fillStyle = trim;
  ctx.fillRect(-20, 44 + crouch, 40, 6);
  // Belt.
  ctx.fillStyle = dark;
  ctx.fillRect(-20, 82 + crouch, 40, 8);
  // Head with headband.
  ctx.fillStyle = '#f2c79b';
  ctx.fillRect(-13, 12 + crouch, 26, 30);
  ctx.fillStyle = trim;
  ctx.fillRect(-14, 14 + crouch, 28, 7);
  ctx.fillStyle = dark;
  ctx.fillRect(22, 16 + crouch, 12, 4);
  // Eyes: determined when fighting, squeezed when hit.
  ctx.fillStyle = '#14101f';
  if (f.state === 'hit' || f.state === 'ko') ctx.fillRect(-8, 28 + crouch, 16, 3);
  else { ctx.fillRect(-9, 26 + crouch, 5, 6); ctx.fillRect(5, 26 + crouch, 5, 6); }
  // Arms depend on the state.
  ctx.fillStyle = body;
  if (f.state === 'attack' && f.attack) {
    const m = f.attack.move;
    const reach = f.attack.phase === 'startup' ? 10 : m.reach * 0.8;
    const armY = f.attack.name === 'heavy' ? 52 : 62;
    ctx.fillRect(8, armY + crouch, reach, 12);
    ctx.fillStyle = trim;
    ctx.fillRect(8 + reach - 8, armY + crouch, 12, 12);
    ctx.fillStyle = body;
    ctx.fillRect(-24, 56 + crouch, 12, 26);
  } else if (f.state === 'block') {
    ctx.fillRect(10, 52 + crouch, 26, 10);
    ctx.fillRect(-24, 56 + crouch, 12, 26);
  } else {
    const armSwing = f.state === 'walk' ? Math.sin(f.walkCycle) * 6 : 0;
    ctx.fillRect(12, 52 + crouch + armSwing, 12, 30);
    ctx.fillRect(-24, 52 + crouch - armSwing, 12, 30);
  }
  // KO: lying flat is drawn by rotating the whole fighter.
  ctx.restore();
  if (f.state === 'ko') {
    ctx.save();
    ctx.translate(x + f.w / 2, y + f.h - 6);
    ctx.rotate(f.facing * Math.PI * 0.48);
    ctx.fillStyle = d.body;
    ctx.fillRect(-f.w / 2, -26, f.w, 26);
    ctx.fillStyle = '#f2c79b';
    ctx.fillRect(f.facing > 0 ? f.w / 2 - 4 : -f.w / 2 - 22, -26, 22, 22);
    ctx.restore();
  }
}

function healthBar(ctx, x, y, w, hp, color, flip) {
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(x - 3, y - 3, w + 6, 26);
  ctx.fillStyle = '#2a2138';
  ctx.fillRect(x, y, w, 20);
  const pct = Math.max(0, hp) / 100;
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  grad.addColorStop(0, color);
  grad.addColorStop(1, '#ffe66d');
  ctx.fillStyle = grad;
  if (flip) ctx.fillRect(x + w * (1 - pct), y, w * pct, 20);
  else ctx.fillRect(x, y, w * pct, 20);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(x, y, w, 4);
}

function meterBar(ctx, x, y, w, meter, color, flip) {
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(x - 2, y - 2, w + 4, 12);
  ctx.fillStyle = '#241a33';
  ctx.fillRect(x, y, w, 8);
  ctx.fillStyle = color;
  const pct = Math.max(0, meter) / 100;
  if (flip) ctx.fillRect(x + w * (1 - pct), y, w * pct, 8);
  else ctx.fillRect(x, y, w * pct, 8);
}

export function drawWorld(ctx, match, t) {
  skyline(ctx, t);
  const off = match.effects.offset();
  ctx.save();
  ctx.translate(off.x, off.y);
  // Projectiles.
  for (const b of match.bolts) {
    ctx.fillStyle = b.color;
    ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath(); ctx.arc(b.x, b.y, b.r * 0.45, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = b.color;
    ctx.globalAlpha = 0.35;
    ctx.beginPath(); ctx.arc(b.x - b.vx * 1.6, b.y, b.r * 0.7, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }
  drawFighter(ctx, match.p1);
  drawFighter(ctx, match.p2);
  match.effects.draw(ctx);
  ctx.restore();
  if (match.effects.flashWhite > 0) {
    ctx.fillStyle = `rgba(255,255,255,${match.effects.flashWhite / 8 * 0.6})`;
    ctx.fillRect(0, 0, ARENA.width, ARENA.height);
  }
}

export function drawHUD(ctx, match) {
  ctx.textBaseline = 'alphabetic';
  // Names and health.
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left';
  ctx.fillText(match.p1.def.name, 40, 52);
  ctx.textAlign = 'right';
  ctx.fillText(match.p2.def.name, 1240, 52);
  healthBar(ctx, 40, 60, 480, match.p1.hp, '#e5484d', false);
  healthBar(ctx, 760, 60, 480, match.p2.hp, '#4cc2ff', true);
  meterBar(ctx, 40, 92, 480, match.p1.meter, '#ff6b35', false);
  meterBar(ctx, 760, 92, 480, match.p2.meter, '#7dd7ff', true);
  // Round pips.
  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = i < match.p1.rounds ? '#ffd166' : 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.arc(60 + i * 26, 120, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = i < match.p2.rounds ? '#ffd166' : 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.arc(1220 - i * 26, 120, 9, 0, Math.PI * 2); ctx.fill();
  }
  // Timer in the middle.
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(600, 40, 80, 64);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 44px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(Math.max(0, Math.ceil(match.timer))), 640, 88);
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillStyle = '#ffd166';
  ctx.fillText(`ROUND ${match.round}`, 640, 126);
}
