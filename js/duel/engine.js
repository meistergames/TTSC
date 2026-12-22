// Düello engine: two big-headed players, one ball, simple 2D physics. It knows nothing about a sport;
// the sport (js/duel/football.js, later tennis, basketball…) gives the field, the solid parts and the rules.
// Pure functions on a plain state object, fixed time step: the same code runs on one phone or as the host of an online match.

export const STEP = 1 / 120;
const G = 1900, BALL_G = 1350, SPEED = 410, JUMP = 760, KICK_T = 0.22, BALL_MAX = 1500, FOOT_R = 13;

export function newState(sport, opts = {}) {
  const f = sport.field;
  const pl = side => ({ side, x: 0, y: 0, vx: 0, vy: 0, r: f.headR, dir: side ? -1 : 1, onGround: true, kickT: 0, hit: false, jumpHeld: false, stun: 0, freeze: 0, slide: 0, trip: 0, tripDir: 0, mods: (opts.mods || [])[side] || { kick: 1, speed: 1, jump: 1 } });
  const s = { sport: sport.id, f, t: 0, left: opts.length || 180, target: opts.target || 0, finish: false, score: [0, 0], p: [pl(0), pl(1)], ball: { x: 0, y: 0, vx: 0, vy: 0, r: f.ballR, spin: 0 }, pause: 0, event: null, over: false, golden: false, chaos: null, chaosCool: 0, bfx: null, cev: null };
  kickoff(s, Math.random() < 0.5 ? 1 : -1);
  return s;
}
export function kickoff(s, toward = 0) {
  const f = s.f;
  s.p.forEach((p, i) => { p.x = i ? f.W * 0.75 : f.W * 0.25; p.y = f.ground - f.footH - p.r; p.vx = p.vy = 0; p.kickT = 0; p.onGround = true; p.stun = p.freeze = p.slide = p.trip = 0; });
  Object.assign(s.ball, { x: f.W / 2, y: f.H * 0.3, vx: toward * 60, vy: 0, spin: 0, r: f.ballR });
  if (s.chaos || s.bfx) { s.chaos = null; s.bfx = null; s.chaosCool = 5; }
}
// where the shoe is: in front of the head, swinging forward and up while kicking
export function foot(p) {
  const u = p.kickT > 0 ? 1 - p.kickT / KICK_T : 0, a = 1.35 * Math.sin(Math.PI * u), fx = p.r * 0.5, fy = p.r + 6;
  return { x: p.x + p.dir * (fx * Math.cos(a) + fy * Math.sin(a)), y: p.y + (-fx * Math.sin(a) + fy * Math.cos(a)), r: FOOT_R, a };
}
function bounceCircle(b, cx, cy, cr, cvx, cvy, e) {
  const dx = b.x - cx, dy = b.y - cy, d = Math.hypot(dx, dy), min = b.r + cr;
  if (d >= min || d === 0) return false;
  const nx = dx / d, ny = dy / d; b.x = cx + nx * min; b.y = cy + ny * min;
  const rv = (b.vx - cvx) * nx + (b.vy - cvy) * ny;
  if (rv < 0) { b.vx -= (1 + e) * rv * nx; b.vy -= (1 + e) * rv * ny; }
  return true;
}
function bounceRect(b, r, e) {
  const cx = Math.max(r.x, Math.min(b.x, r.x + r.w)), cy = Math.max(r.y, Math.min(b.y, r.y + r.h));
  const dx = b.x - cx, dy = b.y - cy, d = Math.hypot(dx, dy);
  if (d >= b.r) return false;
  const nx = d ? dx / d : 0, ny = d ? dy / d : -1; b.x = cx + nx * b.r; b.y = cy + ny * b.r;
  const rv = b.vx * nx + b.vy * ny; if (rv < 0) { b.vx -= (1 + e) * rv * nx; b.vy -= (1 + e) * rv * ny; }
  return true;
}

// one fixed step. inputs: [{l, r, j, k}, {l, r, j, k}] (booleans)
export function step(s, inputs, sport) {
  const f = s.f, b = s.ball, dt = STEP;
  s.event = null; s.cev = null;
  if (s.over) return;
  if (s.pause > 0) { s.pause -= dt; if (!s.golden && !s.finish) s.left = Math.max(0, s.left - dt); if (s.pause <= 0) { if (s.finish) s.over = true; else kickoff(s, s.lastGoal === 0 ? 1 : -1); } return; }
  if (!s.golden) s.left -= dt; s.t += dt;
  s.p.forEach((p, i) => {
    // chaos: stunned / frozen / sliding / tripping players do not obey the controls
    if (p.stun > 0) p.stun -= dt; if (p.freeze > 0) p.freeze -= dt;
    const busy = p.stun > 0 || p.freeze > 0 || p.slide || p.trip > 0;
    const inp = busy ? {} : inputs[i] || {};
    const want = ((inp.r ? 1 : 0) - (inp.l ? 1 : 0)) * SPEED * (inp.sp || 1) * p.mods.speed;
    if (p.slide) p.vx = p.slide * 720;
    else if (p.trip > 0) { p.trip -= dt; p.vx = p.tripDir * 520 * (0.3 + p.trip / 0.7); }
    else p.vx += (want - p.vx) * Math.min(1, dt * (busy ? 6 : 18));
    if (inp.j && p.onGround && !p.jumpHeld) { p.vy = -JUMP * p.mods.jump; p.onGround = false; }
    p.jumpHeld = !!inp.j;
    if (inp.k && p.kickT <= 0) { p.kickT = KICK_T; p.hit = false; s.event = 'kick'; }
    if (p.kickT > 0) p.kickT -= dt;
    p.vy += G * p.mods.jump * dt; p.x += p.vx * dt; const prevBottom = p.y + p.r + f.footH; p.y += p.vy * dt;
    const floor = f.ground - f.footH - p.r;
    p.onGround = false;
    if (p.y >= floor) { p.y = floor; p.vy = 0; p.onGround = true; }
    // stand on a solid part (crossbar) when falling onto it from above
    for (const r of f.solids) if (p.vy >= 0 && p.x > r.x - 4 && p.x < r.x + r.w + 4 && prevBottom <= r.y + 2 && p.y + p.r + f.footH >= r.y) { p.y = r.y - f.footH - p.r; p.vy = 0; p.onGround = true; }
    const lo = p.r + f.wallPad, hi = f.W - p.r - f.wallPad;
    if (p.slide && (p.x <= lo || p.x >= hi)) { p.slide = 0; p.stun = Math.max(p.stun, 0.4); }
    p.x = Math.max(lo, Math.min(hi, p.x));
  });
  // players push each other apart
  const [a, c] = s.p, dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy), min = a.r + c.r;
  if (d < min && d > 0) { const o = (min - d) / 2, nx = dx / d, ny = dy / d; a.x -= nx * o; c.x += nx * o; if (Math.abs(ny) > 0.6) { if (ny > 0) { a.y -= ny * o * 2; a.vy = Math.min(a.vy, 0); a.onGround = true; } else { c.y += ny * o * 2; c.vy = Math.min(c.vy, 0); c.onGround = true; } } }
  // ball
  const fx = s.bfx?.kind, baseR = f.ballR * (fx === 'big' ? 2.1 : 1);
  b.r += (baseR - b.r) * Math.min(1, dt * 6);
  if (fx === 'wind') b.vx += s.bfx.dir * 650 * dt;
  const px = b.x, py = b.y;
  b.vy += BALL_G * (fx === 'light' ? 0.32 : 1) * dt; b.vx *= 1 - 0.3 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.spin += b.vx * dt / b.r;
  if (b.x < b.r) { b.x = b.r; b.vx = -b.vx * 0.5; }
  if (b.x > f.W - b.r) { b.x = f.W - b.r; b.vx = -b.vx * 0.5; }
  if (b.y < b.r) { b.y = b.r; b.vy = -b.vy * 0.7; }
  if (b.y > f.ground - b.r) { b.y = f.ground - b.r; b.vy = Math.abs(b.vy) < 90 ? 0 : -b.vy * 0.68; b.vx *= 0.985; if (s.event == null && Math.abs(b.vy) > 200) s.event = 'bounce'; }
  for (const r of f.solids) if (bounceRect(b, r, 0.6)) s.event ||= 'post';
  sport.constrain?.(s, px, py, dt);
  s.p.forEach(p => {
    if (bounceCircle(b, p.x, p.y, p.r, p.vx, p.vy, 0.75)) s.event ||= 'head';
    const ft = foot(p);
    if (p.kickT > 0 && !p.hit && Math.hypot(b.x - ft.x, b.y - ft.y) < b.r + ft.r + 10) {
      p.hit = true; const low = b.y > p.y; b.vx = p.dir * (low ? 760 : 700) * p.mods.kick + p.vx * 0.3; b.vy = (low ? -680 : -300) * (0.6 + 0.4 * p.mods.kick); s.event = 'shot';
    } else if (bounceCircle(b, ft.x, ft.y, ft.r, p.vx, p.vy, 0.5)) s.event ||= 'touch';
  });
  chaosStep(s, dt);
  const v = Math.hypot(b.vx, b.vy); if (v > BALL_MAX) { b.vx *= BALL_MAX / v; b.vy *= BALL_MAX / v; }
  // the sport's rules: a goal, a point…
  const scorer = sport.scored(s);
  if (scorer != null) {
    s.score[scorer]++; s.lastGoal = scorer; s.event = 'goal'; s.pause = 1.6;
    if (s.golden || (s.target && s.score[scorer] >= s.target)) s.finish = true;
    return;
  }
  // time is up: the one ahead wins; level → golden goal (the next goal wins)
  if (s.left <= 0 && !s.golden) { s.left = 0; if (s.score[0] === s.score[1]) s.golden = true; else s.over = true; }
}

// ---------- chaos (thrown in by the crowd) ----------
// One thing on the pitch at a time; after it is gone, nothing new for 5 seconds. Lands at a random x; 1 s warning first.
// The online host calls throwChaos when a spectator's message arrives, so every phone sees the same.
export const CHAOS = ['bomb', 'ice', 'oil', 'banana', 'big', 'light', 'wind'];
export const canThrow = s => !s.chaos && s.chaosCool <= 0 && s.pause <= 0 && !s.over;
export function throwChaos(s, kind, x) {
  if (!canThrow(s) || !CHAOS.includes(kind)) return false;
  const f = s.f; x = x ?? f.W * (0.18 + Math.random() * 0.64);
  s.chaos = { kind, phase: 'warn', t: 1, x, y: f.ground, vx: 0, vy: 0, r: 18, w: kind === 'oil' ? 130 : 36 };
  s.cev = { type: 'drop', kind };
  return true;
}
function endChaos(s) { s.chaos = null; s.bfx = null; s.chaosCool = 5; }
function chaosStep(s, dt) {
  const f = s.f, b = s.ball, ch = s.chaos;
  if (!ch) { if (s.chaosCool > 0) s.chaosCool -= dt; return; }
  ch.t -= dt;
  if (ch.phase === 'warn') {
    if (ch.t > 0) return;
    ch.phase = 'live';
    if (ch.kind === 'bomb' || ch.kind === 'ice') Object.assign(ch, { y: -30, vx: (Math.random() - 0.5) * 300, vy: 0, t: 10 });
    else if (ch.kind === 'oil') ch.t = 6;
    else if (ch.kind === 'banana') ch.t = 8;
    else { ch.t = ch.kind === 'wind' ? 5 : 6; s.bfx = { kind: ch.kind, dir: Math.random() < 0.5 ? -1 : 1 }; ch.dir = s.bfx.dir; }
    return;
  }
  if (ch.t <= 0) { endChaos(s); s.cev = { type: 'gone' }; return; }
  if (ch.kind === 'bomb' || ch.kind === 'ice') {
    ch.vy += BALL_G * dt; ch.x += ch.vx * dt; ch.y += ch.vy * dt;
    if (ch.x < ch.r) { ch.x = ch.r; ch.vx = Math.abs(ch.vx) * 0.6; }
    if (ch.x > f.W - ch.r) { ch.x = f.W - ch.r; ch.vx = -Math.abs(ch.vx) * 0.6; }
    if (ch.y > f.ground - ch.r) { ch.y = f.ground - ch.r; ch.vy = -Math.abs(ch.vy) * 0.72; ch.vx *= 0.99; if (Math.abs(ch.vy) < 120) ch.vy = -420; } // it keeps hopping
    for (const r of f.solids) bounceRect(ch, r, 0.6);
    if (bounceCircle(b, ch.x, ch.y, ch.r, ch.vx, ch.vy, 0.7)) ch.vx -= Math.sign(b.x - ch.x) * 120; // the match ball only bounces off it
    for (const p of s.p) {
      const ft = foot(p);
      if (Math.hypot(ch.x - p.x, ch.y - p.y) < p.r + ch.r || Math.hypot(ch.x - ft.x, ch.y - ft.y) < ft.r + ch.r) {
        if (ch.kind === 'bomb') { p.stun = 2; p.vy = -380; } else { p.freeze = 3; }
        s.cev = { type: ch.kind === 'bomb' ? 'boom' : 'frozen', side: p.side, x: ch.x, y: ch.y }; endChaos(s); return;
      }
    }
  } else if (ch.kind === 'oil' || ch.kind === 'banana') {
    for (const p of s.p) {
      if (!p.onGround || p.slide || p.trip > 0 || Math.abs(p.x - ch.x) > ch.w / 2 + p.r * 0.3) continue;
      const dir = Math.sign(p.vx) || p.dir;
      if (ch.kind === 'oil') { p.slide = dir; s.cev = { type: 'slip', side: p.side }; }
      else { p.trip = 0.7; p.tripDir = dir; s.cev = { type: 'slip', side: p.side }; endChaos(s); return; }
    }
  }
}

// a value for a (possibly fractional) level from [easy, medium, hard]; above 2 keeps going a little
const L = (lv, a) => { const i = Math.min(1, Math.max(0, Math.floor(lv))), f = lv - i; return a[i] + (a[i + 1] - a[i]) * f; };
// computer player for side 1 (or 0). level 0 easy, 1 medium, 2 hard. Returns an input; keeps its own memory in ai.
export function cpu(s, i, level, ai) {
  const p = s.p[i], o = s.p[1 - i], b = s.ball, f = s.f, dir = p.dir, own = i ? f.W : 0;
  ai.t = (ai.t || 0) - STEP;
  if (ai.t > 0 && ai.inp) return ai.inp;
  ai.t = L(level, [0.22, 0.11, 0.04]);
  const inp = { l: false, r: false, j: false, k: false, sp: L(level, [0.72, 0.88, 1]) };
  const lead = L(level, [0.05, 0.15, 0.25]), bx = b.x + b.vx * lead;
  const behind = (bx - p.x) * dir < p.r * 0.3; // the ball is level with me or between me and my own goal
  const near = Math.abs(b.x - p.x) < p.r + b.r + 70;
  const guard = own + dir * (f.goalD + p.r + 20);
  const coming = b.vx * dir < -300; // the ball flies towards my goal
  let target;
  if (coming) {
    // get between the ball and my goal; jump at balls that would fly over me
    target = b.x + b.vx * 0.3 - dir * (p.r + b.r + 25);
    if ((target - guard) * dir < 0) target = guard;
    if (Math.abs(b.x - p.x) < 170 && b.y < p.y - p.r * 0.6 && Math.random() < L(level, [0.3, 0.7, 0.95])) inp.j = true;
  } else if (behind) {
    // get back to the goal side of the ball; hop over it instead of pushing it into my own goal
    target = bx - dir * (p.r + b.r + 45);
    if (near && b.y > p.y - p.r * 1.4 && Math.abs(b.vx) < 250 && Math.random() < L(level, [0.4, 0.8, 1])) inp.j = true;
  } else if (Math.abs(o.x - b.x) + 40 < Math.abs(p.x - b.x) && (b.x - own) * dir < f.W * 0.6 && Math.random() < L(level, [0.2, 0.5, 0.8])) {
    target = guard; // the other one gets there first: guard the goal
  } else target = bx - dir * (p.r * 0.95); // attack: stand just behind the ball
  if (level === 0) target += Math.sin(s.t * 2.3) * 40;
  const gap = target - p.x;
  if (Math.abs(gap) > 10) { if (gap > 0) inp.r = true; else inp.l = true; }
  const dx = (b.x - p.x) * dir, dy = p.y - b.y;
  if (!behind && dx > -10 && dx < 140 && dy > 30 && dy < 220 && Math.abs(b.vx) < 900 && Math.random() < L(level, [0.25, 0.6, 0.9])) inp.j = true;
  const ft = foot(p);
  if (!behind && Math.hypot(b.x - ft.x, b.y - ft.y) < L(level, [60, 75, 85]) && Math.random() < L(level, [0.35, 0.7, 0.95])) inp.k = true;
  ai.inp = inp; return inp;
}
