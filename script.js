'use strict';

/* ---------- Edit these to make it truly hers ---------- */
const NOTES = [
  'Your smile is my favorite part of every single day.',
  'Thank you for being kind, even when the world is not.',
  'Every ordinary moment feels special with you in it.',
  'You make the hard days lighter and the good days brighter.',
  'I am proud of who you are and who you are becoming.',
  'Whatever this year holds, I want to share it with you.'
];
const WISH = 'May every wish you made tonight come true, Sabrina.';
const LETTER = 'Dear Sabrina,\n\nToday the world celebrates the day you arrived, and I get to celebrate that you are mine.\n\nThank you for every laugh, every patient moment, every quiet comfort. May this year be gentle with you and generous with its joy.\n\nHappy Birthday, my love.';
/* ------------------------------------------------------ */

const $ = id => document.getElementById(id);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const COLORS = ['#ff7aa8', '#ffc24b', '#6fe0cf', '#fdeed6', '#c9a7ff'];

/* Countdown / today status */
(function status() {
  const now = new Date(), y = now.getFullYear();
  let next = new Date(y, 11, 4);
  const today = now.getMonth() === 11 && now.getDate() === 4;
  if (!today && now > next) next = new Date(y + 1, 11, 4);
  const days = Math.ceil((next - now) / 864e5);
  $('status').textContent = today ? 'Today is your day.' : days + (days === 1 ? ' day' : ' days') + ' until your day';
})();

/* Starry sky */
const sky = $('sky'), sc = sky.getContext('2d');
let W, H, stars = [], shoot = null, mx = 0, my = 0;
function resize() {
  const d = devicePixelRatio || 1;
  W = innerWidth; H = innerHeight;
  [sky, fx].forEach(c => { c.width = W * d; c.height = H * d; c.getContext('2d').setTransform(d, 0, 0, d, 0, 0); });
  stars = Array.from({ length: Math.min(220, W / 5) }, () => ({
    x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.6 + .3,
    p: Math.random() * 6.28, z: Math.random() * .9 + .1
  }));
}
const fx = $('fx'), fc = fx.getContext('2d');
addEventListener('resize', resize); resize();
addEventListener('pointermove', e => { mx = e.clientX / W - .5; my = e.clientY / H - .5; });

/* Particles (fireworks + confetti) */
let parts = [];
function burst(x, y, n = 70) {
  const c = COLORS[Math.random() * COLORS.length | 0];
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.28, s = Math.random() * 5 + 1.5;
    parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, g: .06, r: 2.2, c: Math.random() < .7 ? c : '#fff' });
  }
}
function confetti() {
  for (let i = 0; i < 140; i++) parts.push({
    x: Math.random() * W, y: -20 - Math.random() * H * .4, vx: Math.random() * 2 - 1, vy: Math.random() * 3 + 1.5,
    life: 2.2, g: .02, r: 4, c: COLORS[Math.random() * COLORS.length | 0], rect: 1, rot: Math.random() * 6
  });
}

function frame(t) {
  sc.clearRect(0, 0, W, H);
  stars.forEach(s => {
    const a = .45 + .55 * Math.sin(t / 700 + s.p);
    sc.globalAlpha = a; sc.fillStyle = '#fdeed6';
    sc.beginPath(); sc.arc(s.x - mx * 40 * s.z, s.y - my * 40 * s.z, s.r, 0, 6.28); sc.fill();
  });
  sc.globalAlpha = 1;
  if (!shoot && !reduce && Math.random() < .004) shoot = { x: Math.random() * W, y: Math.random() * H * .4, l: 1 };
  if (shoot) {
    sc.strokeStyle = `rgba(255,194,75,${shoot.l})`; sc.lineWidth = 2;
    sc.beginPath(); sc.moveTo(shoot.x, shoot.y); sc.lineTo(shoot.x - 90, shoot.y - 40); sc.stroke();
    shoot.x += 14; shoot.y += 6; shoot.l -= .02; if (shoot.l <= 0) shoot = null;
  }
  fc.clearRect(0, 0, W, H);
  parts = parts.filter(p => p.life > 0 && p.y < H + 30);
  parts.forEach(p => {
    p.vy += p.g; p.x += p.vx; p.y += p.vy; p.life -= p.rect ? .004 : .014;
    fc.globalAlpha = Math.max(0, Math.min(1, p.life)); fc.fillStyle = p.c;
    if (p.rect) { p.rot += .1; fc.save(); fc.translate(p.x, p.y); fc.rotate(p.rot); fc.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); fc.restore(); }
    else { fc.beginPath(); fc.arc(p.x, p.y, p.r, 0, 6.28); fc.fill(); }
  });
  fc.globalAlpha = 1;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

$('hero').addEventListener('pointerdown', e => { if (e.target.closest('a')) return; burst(e.clientX, e.clientY); });

/* Cake */
const candles = $('candles');
for (let i = 0; i < 5; i++) candles.insertAdjacentHTML('beforeend', '<div class="candle"><span class="flame"></span></div>');
let blown = false;
$('wish').addEventListener('click', () => {
  const box = $('cakeBox'), r = box.getBoundingClientRect();
  blown = !blown;
  box.classList.toggle('out', blown);
  $('wish').textContent = blown ? 'Light them again' : 'Blow out the candles';
  $('wishText').textContent = blown ? WISH : '';
  if (blown) {
    confetti();
    [0, 250, 500].forEach(d => setTimeout(() => burst(r.left + Math.random() * r.width, r.top - 40, 80), d));
  }
});

/* Notes */
NOTES.forEach((n, i) => {
  const b = document.createElement('button');
  b.className = 'note';
  b.setAttribute('aria-label', 'Open note ' + (i + 1));
  b.innerHTML = '<div class="in"><div class="face front">&#9825;</div><div class="face back"></div></div>';
  b.querySelector('.back').textContent = n;
  b.addEventListener('click', () => {
    const open = b.classList.toggle('open');
    if (open) { const r = b.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, 40); }
  });
  $('notes').appendChild(b);
});

/* Letter types itself once, when scrolled into view */
let typedOnce = false;
new IntersectionObserver((es, ob) => {
  if (!es[0].isIntersecting || typedOnce) return;
  typedOnce = true; ob.disconnect();
  const el = $('typed'); let i = 0;
  if (reduce) { el.textContent = LETTER; $('sign').classList.add('show'); return; }
  el.classList.add('go');
  (function type() {
    el.textContent = LETTER.slice(0, ++i);
    if (i < LETTER.length) setTimeout(type, 38);
    else { el.classList.remove('go'); $('sign').classList.add('show'); burst(innerWidth / 2, innerHeight / 3, 100); }
  })();
}, { threshold: .6 }).observe($('letter'));

/* Birthday song (Web Audio, no files needed) */
let playing = false;
$('music').addEventListener('click', async () => {
  if (playing) return;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  const ctx = new AC(); await ctx.resume();
  const F = { G: 392, A: 440, B: 494, C: 523, D: 587, E: 659, F: 698, g: 784 };
  const song = 'G.75 G.25 A1 G1 C1 B2 G.75 G.25 A1 G1 D1 C2 G.75 G.25 g1 E1 C1 B1 A1 F.75 F.25 E1 C1 D1 C2'.split(' ');
  let t = ctx.currentTime + .1; const beat = .5;
  playing = true; $('music').textContent = 'Playing for you...';
  song.forEach(s => {
    const d = parseFloat(s.slice(1)) * beat, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'triangle'; o.frequency.value = F[s[0]];
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.25, t + .03); g.gain.exponentialRampToValueAtTime(.001, t + d * .95);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + d); t += d;
  });
  confetti();
  setTimeout(() => { playing = false; $('music').textContent = 'Play the birthday song'; ctx.close(); }, (t - ctx.currentTime) * 1000);
});
