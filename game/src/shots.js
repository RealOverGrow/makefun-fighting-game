// Ember Clash — screenshot staging. ?shot=start|play|special|end poses the match
// deterministically so the screenshots show the game at its best.
import { ARENA } from './config.js';

export function applyShot(match, shot) {
  const { p1, p2 } = match;
  if (shot === 'start') {
    match.screen = 'title';
    return;
  }
  if (shot === 'play') {
    match.screen = 'fight';
    match.timer = 47;
    p1.x = 420; p1.hp = 68; p1.meter = 42; p1.state = 'attack';
    p1.attack = { name: 'jab', move: { reach: 78, startup: 4, active: 3, recover: 8, damage: 6, push: 4, hitstun: 12, blockstun: 7, meter: 8 }, t: 5, phase: 'active' };
    p1.facing = 1;
    p2.x = 560; p2.hp = 74; p2.meter = 30; p2.state = 'hit'; p2.stateTime = 3; p2.hitstun = 12; p2.flash = 4;
    p2.facing = -1;
    match.effects.sparks(560, 560, '#ffd166', 12);
    return;
  }
  if (shot === 'special') {
    match.screen = 'fight';
    match.timer = 33;
    p1.x = 300; p1.hp = 55; p1.meter = 20; p1.state = 'idle'; p1.facing = 1;
    p2.x = 900; p2.hp = 61; p2.meter = 10; p2.state = 'idle'; p2.facing = -1;
    match.spawnBolt(p1, 380, 560);
    match.spawnBolt(p2, 880, 560);
    match.effects.burst(640, 560, '#ff6b35', 8);
    return;
  }
  if (shot === 'end') {
    match.screen = 'fight';
    match.timer = 12;
    p1.x = 500; p1.hp = 41; p1.meter = 80; p1.state = 'idle'; p1.facing = 1;
    p2.x = 640; p2.hp = 0; p2.state = 'ko'; p2.stateTime = 40;
    p2.facing = -1;
    match.round = 2;
    match.p1.rounds = 1;
    match.banner = 'K.O.!';
    match.bannerTime = 40;
    match.effects.burst(640, 600, '#ffd166', 24);
    return;
  }
  // Unknown shot: the title screen.
  match.screen = 'title';
}

export function shotList() {
  return [
    { name: '1-start.jpg', query: '?shot=start&seed=1' },
    { name: '2-play.jpg', query: '?shot=play&seed=1' },
    { name: '3-special.jpg', query: '?shot=special&seed=1' },
    { name: '4-ko.jpg', query: '?shot=end&seed=1' },
  ];
}

// The cover is the title screen: both fighters, both names, both control schemes.
export const COVER_SHOT = '1-start.jpg';
