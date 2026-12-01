// WHY JAPANESE TRAIN DRIVERS POINT AT NOTHING (pointing and calling / shisa kanko) — master-playbook build.
// cut(i) = just before line i, Wd('word', i) = when that word is said.
import * as THREE from 'three';
import { ctx, clamp, lerp, seg, eo, eio, eob, rnd } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import * as WD from './core/world.js';
import * as PR from './core/props.js';
import { Toon, PROPS } from './core/toon.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const mix = (a, b, k) => a.clone().lerp(b, k);
const talk = (t, on = 1) => (on ? 0.25 + 0.75 * Math.abs(Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 5.3)) : 0);
const blink = (t, off = 0) => (((t + off) % 3.3) < 0.12 ? 1 : 0);
const INK = '#1F1C33';
const box = (w, h, d, m, x = 0, y = 0, z = 0, parent) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; if (parent) parent.add(b); return b; };
const cyl = (r1, r2, h, m, x, y, z, parent, seg = 20) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; if (parent) parent.add(c); return c; };
const M = (color, o = {}) => WD.mat({ color, ...o });

const LOOK = {
  driver: { body: '#26365E', head: '#F3E3D3', hat: 'mailcap', hatCol: '#1E2A4A', neck: 'tie', neckCol: '#C8283A', pattern: 'vest', patCol: '#1E2A4A' },
  eng: { body: '#6FA35A', pattern: 'check', patCol: '#4F7F3A', hair: 'quiff', hairCol: '#D9772E', extra: ['glasses', 'freckles'], neck: 'collar' },
  cond: { body: '#26365E', head: '#F3E3D3', hat: 'mailcap', hatCol: '#26365E', neck: 'tie', neckCol: '#E2B33C', extra: ['glasses'] },
  sci: { body: '#F4F4F2', head: '#F3E3D3', hair: 'side', hairCol: '#2A2220', extra: ['glasses'], neck: 'tie', neckCol: '#3C6FB6' },
  sci2: { body: '#F4F4F2', hair: 'bob', hairCol: '#1E1A18', neck: 'collar' },
  nyc: { body: '#3A4A6A', hat: 'cap', hatCol: '#2A3550', extra: ['mustache'], neck: 'tie', neckCol: '#2A3550' },
  chef: { body: '#F4EFE4', hat: 'beanie', hatCol: '#FFFFFF', band: '#C8283A', head: '#F3E3D3', pattern: 'apron', patCol: '#2E4E8A', extra: ['mustache'] },
};
const person = (k, opts) => new Toon({ ...LOOK[k], extra: [...(LOOK[k].extra || [])] }, opts);

// ── 2D overlays ──
function bubble(x, y, r, p, drawIn) {   // thought cloud
  if (p <= 0) return; ctx.save(); ctx.translate(x, y); const s = eob(Math.min(1, p)); ctx.scale(s, s);
  ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
  const puffs = [[-0.55, 0.1, 0.5], [0, -0.25, 0.6], [0.55, 0.05, 0.5], [0.2, 0.4, 0.45], [-0.3, 0.42, 0.42]];
  ctx.beginPath(); puffs.forEach(([a, b, c]) => { ctx.moveTo(a * r + c * r, b * r); ctx.arc(a * r, b * r, c * r, 0, 7); }); ctx.stroke(); ctx.fill();
  [[0.75, 1.0, 0.12], [0.95, 1.25, 0.07]].forEach(([a, b, c]) => { ctx.beginPath(); ctx.arc(a * r, b * r, c * r, 0, 7); ctx.fill(); ctx.stroke(); });
  drawIn(); ctx.restore();
}
function ramenIcon(sc = 1, toppings = 0) {
  ctx.save(); ctx.scale(sc, sc); ctx.strokeStyle = INK; ctx.lineWidth = 7;
  ctx.fillStyle = '#F2D9A0'; ctx.beginPath(); ctx.ellipse(0, -10, 120, 34, 0, 0, 7); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#E8C26A'; ctx.lineWidth = 6; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * 26, -30); ctx.quadraticCurveTo(i * 26 + 14, -10, i * 26, 10); ctx.stroke(); }
  if (toppings > 0) { ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(-50, -14, 26, 18, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#F2B02E'; ctx.beginPath(); ctx.arc(-50, -14, 10, 0, 7); ctx.fill(); }
  if (toppings > 1) { ctx.fillStyle = '#1E3A2A'; ctx.fillRect(30, -60, 34, 60); ctx.strokeRect(30, -60, 34, 60); }
  if (toppings > 2) { ctx.fillStyle = '#E58A8A'; ctx.beginPath(); ctx.arc(10, -18, 18, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#FFF'; ctx.beginPath(); ctx.arc(10, -18, 6, 0, 7); ctx.fill(); }
  ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.fillStyle = '#C8283A'; ctx.beginPath(); ctx.moveTo(-122, -10); ctx.quadraticCurveTo(-110, 90, 0, 92); ctx.quadraticCurveTo(110, 90, 122, -10); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FFFFFF'; ctx.font = '900 30px Inter'; ctx.textAlign = 'center'; ctx.fillText('ラーメン', 0, 52);
  ctx.strokeStyle = '#7A4A2A'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(60, -40); ctx.lineTo(150, -140); ctx.moveTo(80, -36); ctx.lineTo(170, -128); ctx.stroke();
  ctx.restore();
}
function shout(text, p, x = 540, y = 470, col = '#FFFFFF') {   // comic shout burst
  if (p <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(-0.08); const s = eob(Math.min(1, p * 1.4)); ctx.scale(s, s);
  ctx.fillStyle = '#F2C230'; ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath();
  for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, r = i % 2 ? 150 : 205; ctx.lineTo(Math.cos(a) * r * 1.35, Math.sin(a) * r * 0.8); } ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.font = '900 92px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 16; ctx.strokeText(text, 0, 4); ctx.fillStyle = col; ctx.fillText(text, 0, 4);
  ctx.restore();
}
function brainScene(t, phase, k) {   // the mechanism: eyes keep looking, brain wanders off; hand + mouth pull it back
  ctx.save(); const g = ctx.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, '#26306A'); g.addColorStop(1, '#4A2E6A'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920);
  ctx.globalAlpha = 0.15; ctx.fillStyle = '#FFFFFF'; for (let i = 0; i < 40; i++) { ctx.beginPath(); ctx.arc(rnd(i) * 1080, rnd(i * 3) * 1920, 2 + rnd(i * 5) * 4, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
  // the head outline (side view) with the eye
  ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.fillStyle = '#F7F7FA'; ctx.beginPath(); ctx.arc(420, 900, 300, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.ellipse(640, 860, 70, 80, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(670, 860, 30, 0, 7); ctx.fill();
  // the eye's beam to a signal
  ctx.globalAlpha = 0.25 + 0.1 * Math.sin(t * 6); ctx.fillStyle = '#FFF3A0'; ctx.beginPath(); ctx.moveTo(700, 850); ctx.lineTo(1080, 700); ctx.lineTo(1080, 1020); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
  ctx.fillStyle = '#2A2A33'; ctx.fillRect(960, 760, 70, 190); ctx.fillStyle = phase === 2 ? '#E8343A' : '#3ACB6A'; ctx.beginPath(); ctx.arc(995, 800, 26, 0, 7); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.strokeRect(960, 760, 70, 190);
  // the brain: home position inside the head, wanders out and floats away on a string
  const home = [400, 860]; const out = [300, 380];
  const away = phase === 0 ? eio(k) : 1 - eob(clamp(k * 1.2));
  const bx = lerp(home[0], out[0], away) + Math.sin(t * 2) * 20 * away, by = lerp(home[1], out[1], away) + Math.cos(t * 1.7) * 14 * away;
  ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.setLineDash([12, 10]); ctx.beginPath(); ctx.moveTo(home[0], home[1] + 60); ctx.quadraticCurveTo((home[0] + bx) / 2 - 80, (home[1] + by) / 2, bx, by + 70); ctx.stroke(); ctx.setLineDash([]);
  ctx.save(); ctx.translate(bx, by); ctx.rotate(Math.sin(t * 1.5) * 0.15 * away);
  ctx.fillStyle = '#F3A5B8'; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.ellipse(0, 0, 170, 120, 0, 0, 7); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#C9708A'; ctx.lineWidth = 7; [[-90, -40, -20, 30], [-30, -80, 40, -10], [30, 30, 110, -20], [-120, 30, -50, 70], [40, 60, 120, 40]].forEach(([a, b, c, d]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.quadraticCurveTo((a + c) / 2, b - 40, c, d); ctx.stroke(); });
  // a sleepy face when it wanders, alert when it's back
  ctx.fillStyle = INK; if (phase === 0 && k > 0.4) { ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-50, 0); ctx.lineTo(-20, 0); ctx.moveTo(20, 0); ctx.lineTo(50, 0); ctx.stroke(); ctx.font = '900 46px Inter'; ctx.fillText('z', 120, -110); ctx.fillText('z', 150, -150); }
  else { ctx.beginPath(); ctx.arc(-35, 0, 12, 0, 7); ctx.arc(35, 0, 12, 0, 7); ctx.fill(); }
  ctx.restore();
  if (phase === 1) {   // a pointing hand and a shouting mouth tug the string
    const p = clamp(k * 2); ctx.save(); ctx.translate(lerp(1200, 780, eo(p)), 560); ctx.fillStyle = '#F7F7FA'; ctx.strokeStyle = INK; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.roundRect(-90, -50, 180, 100, 40); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.roundRect(-210, -24, 150, 44, 22); ctx.fill(); ctx.stroke(); ctx.restore();
    ctx.save(); ctx.translate(lerp(1200, 820, eo(clamp(k * 2 - 0.3))), 1180); ctx.fillStyle = '#C8283A'; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.ellipse(0, 0, 110, 70, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(-80, -50, 160, 22); ctx.restore();
    ctx.save(); ctx.globalAlpha = clamp(k * 3 - 1); ctx.font = '900 70px Inter'; ctx.fillStyle = '#F2C230'; ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.textAlign = 'center'; ctx.strokeText('CHECK!', 760, 1340 - 260); ctx.fillText('CHECK!', 760, 1340 - 260); ctx.restore();
  }
  ctx.restore();
}
function chart(p) {
  if (p <= 0) return; ctx.save(); ctx.translate(540, 560); const s = eob(Math.min(1, p * 2)); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.roundRect(-330, -300, 680, 620, 30); ctx.fill();
  ctx.fillStyle = '#FFF8E6'; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.roundRect(-345, -315, 680, 620, 30); ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '900 52px Inter'; ctx.fillText('MISTAKES', -5, -240);
  const h1 = 380, h2 = 380 * lerp(1, 0.15, eo(clamp((p - 0.35) / 0.5)));
  ctx.fillStyle = '#C8283A'; ctx.fillRect(-250, 230 - h1, 180, h1); ctx.strokeRect(-250, 230 - h1, 180, h1);
  ctx.fillStyle = '#2F8F5B'; ctx.fillRect(60, 230 - h2, 180, h2); ctx.strokeRect(60, 230 - h2, 180, h2);
  ctx.font = '900 34px Inter'; ctx.fillStyle = INK; ctx.fillText('JUST', -160, 265); ctx.fillText('LOOKING', -160, 300 - 4); ctx.fillText('POINT +', 150, 265); ctx.fillText('CALL', 150, 300 - 4);
  if (p > 0.8) { ctx.save(); ctx.translate(150, 230 - h2 - 70); ctx.rotate(-0.08); ctx.font = '900 84px Inter'; ctx.lineWidth = 14; ctx.strokeText('-85%', 0, 0); ctx.fillStyle = '#2F8F5B'; ctx.fillText('-85%', 0, 0); ctx.restore(); }
  ctx.restore();
}
function receipt(p, pointAt) {
  if (p <= 0) return; ctx.save(); ctx.translate(560, 600); ctx.rotate(0.06); const s = eob(Math.min(1, p * 2)); ctx.scale(s, s);
  ctx.fillStyle = '#FFFDF4'; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-200, -260); ctx.lineTo(200, -260); ctx.lineTo(200, 240);
  for (let i = 0; i < 10; i++) ctx.lineTo(200 - (i + 0.5) * 40, i % 2 ? 240 : 270); ctx.lineTo(-200, 240); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.font = '900 48px Inter'; ctx.fillText('RAMEN', 0, -190); ctx.font = '800 34px Inter'; ctx.textAlign = 'left';
  [['Ramen x1', '¥1,200'], ['+ egg', '¥150'], ['+ nori', '¥100'], ['+ pork', '¥400'], ['+ extra pork', '¥400']].forEach(([a, b], i) => { ctx.fillText(a, -170, -110 + i * 50); ctx.textAlign = 'right'; ctx.fillText(b, 170, -110 + i * 50); ctx.textAlign = 'left'; });
  ctx.fillRect(-170, 150, 340, 6); ctx.font = '900 46px Inter'; ctx.fillText('TOTAL', -170, 215); ctx.textAlign = 'right'; ctx.fillStyle = '#C8283A'; ctx.fillText('¥2,250', 170, 215);
  ctx.restore();
}

// ── new props for this video ──
function signalPost() {
  const g = new THREE.Group(), dark = M('#2A2A33', { roughness: 0.5 });
  cyl(0.09, 0.11, 4.2, dark, 0, 2.1, 0, g, 10); const head = box(0.5, 1.2, 0.35, dark, 0, 4.4, 0, g);
  const hood = M('#1A1A22'); [0.3, -0.05, -0.4].forEach((dy) => box(0.42, 0.06, 0.25, hood, 0, 4.4 + dy + 0.18, 0.22, g));
  const lamps = ['#3ACB6A', '#F2C230', '#E8343A'].map((c, i) => { const m = new THREE.MeshStandardMaterial({ color: '#222', emissive: c, emissiveIntensity: 0 }); const s = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 10), m); s.position.set(0, 4.75 - i * 0.35, 0.17); g.add(s); return m; });
  const glow = new THREE.PointLight('#3ACB6A', 0, 6, 2); glow.position.set(0, 4.4, 0.6); g.add(glow);
  g.set = (c) => { const i = { green: 0, yellow: 1, red: 2 }[c]; lamps.forEach((m, j) => { m.emissiveIntensity = j === i ? 4 : 0; m.color.set(j === i ? m.emissive : '#222'); }); glow.color.copy(lamps[i].emissive); glow.intensity = 6; };
  g.set('green'); return g;
}
function windowsTex(key, base, lit) {
  return WD.canvasTex(key, 256, 512, (g) => { g.fillStyle = base; g.fillRect(0, 0, 256, 512); for (let y = 16; y < 512; y += 40) for (let x = 14; x < 256; x += 40) { const on = rnd(x * 7 + y) > (lit ? 0.45 : 0.9); g.fillStyle = on ? (lit ? '#FFD98A' : '#BFE4F7') : (lit ? '#2A3550' : '#8FB4CC'); g.fillRect(x, y, 26, 26); } });
}
function city(scene, { dusk = false, from = -40, to = 900 } = {}) {
  const cols = dusk ? ['#5A5F8A', '#6A5A7A', '#4A5A7A', '#7A6A8A'] : ['#D9D2C2', '#C7D1D9', '#E3C9A8', '#B9C7B9', '#D9B9A8'];
  for (let x = from, i = 0; x < to; x += 7 + rnd(i) * 5, i++) [-1, 1].forEach((s, j) => {
    const h = 8 + rnd(i * 3 + j) * 22, w = 6 + rnd(i * 5 + j) * 4, d = 7, col = cols[(i + j) % cols.length];
    const m = new THREE.MeshStandardMaterial({ map: windowsTex('win' + col + dusk, col, dusk), roughness: 0.8, emissive: dusk ? '#FFFFFF' : '#000000', emissiveMap: dusk ? windowsTex('win' + col + dusk, col, dusk) : null, emissiveIntensity: dusk ? 0.35 : 0 });
    m.map.repeat.set(w / 6, h / 10); if (m.emissiveMap) m.emissiveMap.repeat.copy(m.map.repeat);
    const b = box(w, h, d, m, x, h / 2, s * (9 + rnd(i * 7 + j) * 6), scene);
    if (rnd(i * 11 + j) > 0.6) { const sg = WD.signBoard(['ラーメン', 'カラオケ', '本屋', 'カフェ', '薬局'][i % 5], { w: 2.2, h: 0.6, bg: ['#C8283A', '#2E4E8A', '#2F8F5B', '#E2B33C', '#7A3A8A'][i % 5], fg: '#FFFFFF', font: 'Inter' }); sg.position.set(x, 4 + rnd(i) * 3, s * (9 + rnd(i * 7 + j) * 6) - s * (d / 2 + 0.06)); sg.rotation.y = s > 0 ? Math.PI : 0; scene.add(sg); }
  });
  [-1, 1].forEach((s) => { for (let x = from; x < to; x += 10) { const p = WD.pole(6.5); p.position.set(x, 0, s * 2.6); scene.add(p); } });
}
function modernTrain(cars = 3) {
  const g = new THREE.Group(), white = M('#F4F4F2', { roughness: 0.35, metalness: 0.1 }), stripe = M('#2F9B5B'), glass = M('#24324A', { roughness: 0.1, metalness: 0.3 }), dark = M('#3A3A44');
  for (let c = 0; c < cars; c++) { const x = -c * 19; box(18, 2.9, 2.9, white, x, 2.25, 0, g); box(18.02, 0.25, 2.92, stripe, x, 1.6, 0, g); box(16, 0.9, 2.94, glass, x, 2.6, 0, g); [-6, 0, 6].forEach((dx) => box(1.2, 2.0, 2.96, M('#C9CDD2'), x + dx, 1.9, 0, g)); box(18, 0.3, 2.6, dark, x, 0.7, 0, g); }
  const nose = box(1.2, 2.4, 2.8, white, 9.4, 2.1, 0, g); nose.rotation.z = -0.25; box(0.2, 1.0, 2.2, glass, 9.9, 2.8, 0, g);
  [-0.8, 0.8].forEach((z) => { const l = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 8), new THREE.MeshStandardMaterial({ color: '#FFF', emissive: '#FFF3C8', emissiveIntensity: 2 })); l.position.set(10.0, 1.4, z); g.add(l); });
  return g;
}
function platform(name, len = 60) {
  const g = new THREE.Group(); box(len, 1.0, 4, M('#B9B2A6', { map: WD.T.planks('#B9B2A6', [len / 4, 1]) }), 0, 0.5, 3.7, g);
  box(len, 0.02, 0.35, M('#F2C230'), 0, 1.01, 2.2, g);   // yellow tactile line
  for (let x = -len / 2 + 3; x < len / 2; x += 8) { cyl(0.1, 0.1, 3.2, M('#8A8E96'), x, 2.6, 5.2, g, 8); }
  box(len, 0.15, 4.4, M('#E8E4DC'), 0, 4.2, 3.9, g);
  const sg = WD.signBoard(name, { w: 3.6, h: 0.8, bg: '#FFFFFF', fg: '#1F1C33', font: 'Inter' }); sg.position.set(0, 3.2, 5.0); sg.rotation.y = Math.PI; g.add(sg);
  const sg2 = sg.clone(); sg2.rotation.y = 0; sg2.position.set(0, 3.2, 5.02); g.add(sg2);
  return g;
}
function dialCanvas() { const c = document.createElement('canvas'); c.width = c.height = 256; const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; return { c, g: c.getContext('2d'), tex }; }
function drawDial(d, kind, v) {
  const g = d.g; g.fillStyle = '#10131C'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#F6F2E6'; g.beginPath(); g.arc(128, 128, 116, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 8; g.stroke();
  g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (kind === 'speed') { for (let i = 0; i <= 12; i++) { const a = -Math.PI * 1.25 + i / 12 * Math.PI * 1.5; g.lineWidth = i % 2 ? 3 : 6; g.beginPath(); g.moveTo(128 + Math.cos(a) * 100, 128 + Math.sin(a) * 100); g.lineTo(128 + Math.cos(a) * 84, 128 + Math.sin(a) * 84); g.stroke(); if (i % 2 === 0) { g.font = '800 20px Inter'; g.fillText(String(i * 10), 128 + Math.cos(a) * 66, 128 + Math.sin(a) * 66); } }
    g.font = '900 18px Inter'; g.fillText('km/h', 128, 190); const a = -Math.PI * 1.25 + v / 120 * Math.PI * 1.5; g.strokeStyle = '#C8283A'; g.lineWidth = 7; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(a) * 92, 128 + Math.sin(a) * 92); g.stroke(); }
  else { for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.lineWidth = 6; g.beginPath(); g.moveTo(128 + Math.cos(a) * 100, 128 + Math.sin(a) * 100); g.lineTo(128 + Math.cos(a) * 86, 128 + Math.sin(a) * 86); g.stroke(); }
    const mins = v, am = mins / 60 * Math.PI * 2 - Math.PI / 2, ah = (9 + mins / 60) / 12 * Math.PI * 2 - Math.PI / 2, as = (mins * 60 % 60) / 60 * Math.PI * 2 - Math.PI / 2;
    g.lineWidth = 9; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(ah) * 55, 128 + Math.sin(ah) * 55); g.stroke(); g.lineWidth = 6; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(am) * 85, 128 + Math.sin(am) * 85); g.stroke();
    g.strokeStyle = '#C8283A'; g.lineWidth = 3; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(as) * 92, 128 + Math.sin(as) * 92); g.stroke(); }
  g.fillStyle = INK; g.beginPath(); g.arc(128, 128, 9, 0, 7); g.fill(); d.tex.needsUpdate = true;
}
function cab() {   // driver's cab, facing +x. Floor at y 0 (the group sits at train-floor height)
  const g = new THREE.Group(), wall = M('#3A4258'), trim = M('#C9CDD2'), dash = M('#2A3040', { roughness: 0.5 });
  box(3.4, 0.08, 2.8, M('#5A6070'), 0.6, 0, 0, g);                       // floor
  box(3.4, 0.08, 2.8, M('#E8E4DC'), 0.6, 2.75, 0, g);                    // ceiling
  [-1, 1].forEach((s) => { box(3.4, 1.0, 0.08, wall, 0.6, 0.5, s * 1.4, g); box(3.4, 0.25, 0.08, wall, 0.6, 2.65, s * 1.4, g); box(0.12, 1.7, 0.1, trim, 1.6, 1.85, s * 1.4, g); });
  box(0.08, 2.75, 2.8, wall, -1.1, 1.37, 0, g);                         // back wall
  box(0.1, 0.9, 2.8, wall, 2.3, 0.45, 0, g); box(0.1, 0.3, 2.8, wall, 2.3, 2.6, 0, g); box(0.1, 1.7, 0.1, trim, 2.3, 1.75, 0, g);   // windshield frame
  const d = box(0.7, 0.35, 2.6, dash, 1.95, 1.05, 0, g); d.rotation.z = 0.35;
  const speed = dialCanvas(), clock = dialCanvas();
  [[speed, -0.55], [clock, 0.35]].forEach(([dc, z]) => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.16, 32), new THREE.MeshBasicMaterial({ map: dc.tex, toneMapped: false })); m.position.set(1.83, 1.26, z); m.rotation.y = -Math.PI / 2; m.rotation.x = 0; m.rotateX(-0.35); g.add(m); });
  [-1.0, -0.2, 0.75].forEach((z, i) => { const l = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshStandardMaterial({ color: '#222', emissive: ['#3ACB6A', '#F2C230', '#4AA8FF'][i], emissiveIntensity: 3 })); l.position.set(1.8, 1.18, z); g.add(l); });
  const lever = new THREE.Group(); lever.position.set(1.6, 0.95, -1.05); g.add(lever); cyl(0.025, 0.025, 0.35, M('#B5B9C0', { metalness: 0.6 }), 0, 0.17, 0, lever, 8); const knob = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), M('#C8283A')); knob.position.y = 0.36; lever.add(knob);
  box(0.6, 0.5, 0.6, M('#2A3040'), 0.9, 0.25, -0.55, g);   // driver seat (no back, so the camera can see him)
  const lamp = new THREE.PointLight('#FFE7C0', 3, 5, 1.6); lamp.position.set(0.4, 2.5, 0); g.add(lamp);
  g.speed = speed; g.clock = clock; g.lever = lever; return g;
}

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(36);
  const LOOKS = { street: { bloom: 0.2, aperture: 0.0012, maxblur: 0.008 }, room: { bloom: 0.35, aperture: 0.001, maxblur: 0.008 }, field: { bloom: 0.3, aperture: 0.0008, maxblur: 0.007 } };
  const shoot = (scene, people, from, to, at, at2, k, look, focus) => {
    if (cam.fov !== (look.fov || 36)) { cam.fov = look.fov || 36; cam.updateProjectionMatrix(); }
    cam.position.copy(mix(from, to, k)); cam.lookAt(at2 ? mix(at, at2, k) : at); cam.rotation.z += look.roll || 0;
    people.forEach((p) => p.face(cam));
    E.render(scene, cam, { ...look, focus: focus ?? cam.position.distanceTo(at2 ? mix(at, at2, k) : at) });
  };
  const view = (scene, from, look) => { const c = new THREE.PerspectiveCamera(42, 4 / 3, 0.1, 800); c.position.copy(from); c.lookAt(look); return WD.snapshot(E, scene, c); };

  // ── Tokyo line, day and dusk: track along +x, city both sides, signals, a station ──
  const tokyo = (dusk) => {
    const scene = new THREE.Scene();
    WD.sky(scene, dusk ? { top: '#3B3F8F', horizon: '#FF9E6E' } : { top: '#3D8EE0', horizon: '#CFEAF8' });
    const sun = WD.sunlight(scene, E, dusk ? { col: '#FFB27A', i: 2.2, pos: [-30, 10, -20], sky: '#B9A2D8', ground: '#6A4A3A', hemi: 0.95, box: 18 } : { pos: [14, 22, 10], box: 18 });
    if (!dusk) WD.clouds(scene, [[-30, 40, -140, 18], [60, 50, -150, 22], [200, 44, -160, 16], [400, 50, -150, 20], [600, 46, -150, 18]]);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(2000, 200), WD.mat({ map: WD.T.dirt(dusk ? '#6A5A5A' : '#9C8A78', [400, 40], false) })); ground.rotation.x = -Math.PI / 2; ground.position.set(400, -0.01, 0); ground.receiveShadow = true; scene.add(ground);
    const r = PR.rails(1100); r.position.set(450, 0, 0); scene.add(r);
    city(scene, { dusk });
    const sigs = []; for (let x = 60; x < 900; x += 120) { const s = signalPost(); s.position.set(x, 0, -2.1); scene.add(s); sigs.push(s); }
    const st = platform('東京  TOKYO'); st.position.set(140, 0, 0); scene.add(st);
    const crowd = WD.extras(scene, [[128, 4.2, 0], [133, 4.6, 1], [138, 4.0, 2], [146, 4.4, 3], [151, 4.1, 4]]); crowd.forEach((p) => p.group.position.y = 1.0);
    if (dusk) crowd.forEach((p) => p.tint('#D9B9C9'));
    const tr = modernTrain(); scene.add(tr);
    const c = cab(); scene.add(c);
    const drv = person('driver'), eng = person('eng'), cnd = person('cond'); [drv, eng, cnd].forEach((p) => c.add(p.group));
    drv.at(0.95, 0.04, -0.55); eng.at(0.1, 0.04, 0.55); cnd.at(-0.6, 0.04, -0.3);
    if (dusk) [drv, eng, cnd].forEach((p) => p.tint('#F2DCD0'));
    return { scene, sun, sigs, st, tr, c, drv, eng, cnd, crowd };
  };
  const TD = tokyo(false), TK = tokyo(true);
  const place = (T, x, mode) => {   // mode 'in' = cab visible, train hidden; 'out' = train visible
    T.c.position.set(x, 1.1, 0); T.tr.position.set(x - 8.6, 0, 0); T.c.visible = mode === 'in'; T.tr.visible = mode === 'out';
    T.sun.key.target.position.set(x, 0, 0); T.sun.key.position.set(x + (T === TK ? -30 : 14), T === TK ? 10 : 22, T === TK ? -20 : 10);
  };
  const W = (T, lx, ly, lz) => T.c.localToWorld(V3(lx, ly, lz));
  const inPeople = (T) => [T.drv, T.eng, T.cnd];

  // lab, NYC subway, ramen shop
  const LAB = WD.interior(E, { w: 7, depth: 6, wall: '#DCE6EA', motif: '#CBD8DE', ceiling: '#F2F2F2', floor: '#B8C2C8', signText: null, counterOn: false, litter: false, picture: false, view: view(TD.scene, V3(200, 6, 30), V3(200, 4, -40)) });
  { const b = WD.signBoard('RAILWAY TECHNICAL RESEARCH  ·  1994', { w: 4.6, h: 0.45, bg: '#2E4E8A', fg: '#FFFFFF', font: 'Inter' }); b.position.set(0, 3.55, -5.88); LAB.scene.add(b);
    const dk = PR.desk(2.6); dk.position.set(0.3, 0, -3.4); LAB.scene.add(dk); const mk = signalPost(); mk.scale.setScalar(0.35); mk.position.set(-1.6, 0.8, -3.6); LAB.scene.add(mk); mk.set('red'); }
  const labA = person('sci'), labB = person('sci2'); [labA, labB].forEach((p) => LAB.scene.add(p.group)); labA.at(-0.6, 0, -2.6); labB.at(1.3, 0, -2.4);

  const NY = WD.interior(E, { w: 8, depth: 7, wall: '#E8E2D0', motif: '#DCD5C0', ceiling: '#4A4A50', floor: '#6A6A70', signText: null, counterOn: false, litter: true, picture: false, bulbs: true, view: null });
  { const tiles = new THREE.Mesh(new THREE.PlaneGeometry(8, 1.0), M('#2E6A4A')); tiles.position.set(0, 2.6, -6.88); NY.scene.add(tiles);
    const sg = WD.signBoard('14 St', { w: 1.8, h: 0.5, bg: '#1F1C33', fg: '#FFFFFF', font: 'Inter' }); sg.position.set(-2.0, 2.6, -6.86); NY.scene.add(sg);
    const zb = new THREE.Group(); const zt = WD.canvasTex('zebra', 256, 256, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#111' : '#FFF'; g.fillRect(i * 32, 0, 32, 256); } }); box(0.9, 0.9, 0.05, new THREE.MeshStandardMaterial({ map: zt }), 0, 0, 0, zb); zb.position.set(1.3, 2.1, -2.2); NY.scene.add(zb); { const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.7, 8), M('#2A2A33')); pl.position.set(1.3, 0.85, -2.25); NY.scene.add(pl); }
    const car = new THREE.Group(); box(7, 2.8, 0.2, M('#B9BEC6', { metalness: 0.5, roughness: 0.4 }), 0, 1.6, 0, car); box(1.2, 0.9, 0.22, M('#24324A'), -1.0, 2.1, 0, car); car.position.set(-1.0, 0, -5.8); NY.scene.add(car); }
  const nyc = person('nyc'); NY.scene.add(nyc.group); nyc.at(-0.3, 0, -1.6);

  const RM = WD.interior(E, { w: 7, depth: 6, wall: '#8A2A2A', motif: '#9E3A3A', ceiling: '#3A2A20', floor: '#6A4A3A', signText: 'ラーメン  RAMEN', counterOn: true, litter: false, picture: false, view: view(TK.scene, V3(200, 5, 30), V3(200, 4, -40)) });
  { [[-1.5, -1.5], [1.2, -3.6], [-2.0, -4.6]].forEach(([x, z], i) => { const l = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), new THREE.MeshStandardMaterial({ color: '#E8343A', emissive: '#FF6040', emissiveIntensity: 1.2 })); l.scale.y = 1.3; l.position.set(x, 3.2, z); RM.scene.add(l); });
    const bowl = new THREE.Group(); cyl(0.22, 0.13, 0.16, M('#C8283A'), 0, 0.08, 0, bowl); cyl(0.2, 0.2, 0.02, M('#F2D9A0'), 0, 0.15, 0, bowl); bowl.position.set(2.6, 1.18, -2.4); RM.scene.add(bowl); }
  const rmEng = person('eng'), rmDrv = person('driver'), rmChef = person('chef'); [rmEng, rmDrv, rmChef].forEach((p) => RM.scene.add(p.group));
  rmEng.at(1.6, 0, -2.5); rmDrv.at(0.8, 0, -2.9); rmChef.at(3.55, 0, -2.5);

  // speeds along the line (metres along x) — one continuous journey per lighting
  const dayX = (t) => 20 + t * 22, duskX = (t) => 300 + (t - L(19)) * 24;
  const dialsAt = (T, t, kmh) => { drawDial(T.c.speed, 'speed', kmh); drawDial(T.c.clock, 'clock', 14 + t / 60); };

  // reusable cab framings (local coords → world)
  const cabShot = (T, x, from, to, at, at2, k, look = LOOKS.room, focus) => shoot(T.scene, inPeople(T), W(T, ...from), W(T, ...to), W(T, ...at), at2 ? W(T, ...at2) : null, k, { ...look, fov: look.fov || 46 }, focus);

  const pointArm = (amt) => [lerp(20, 95, amt), lerp(10, -10, amt)];

  // ── 1 · L0-1 "A train driver in Tokyo pointed at an empty track and shouted at it." ──
  { const st = cut(0), wp = Wd('pointed', 0), ws = Wd('shouted', 1);
    add({ id: 'S01', at: st, note: 'over the driver\'s shoulder: he points straight ahead at the empty track and shouts', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const x = dayX(t); place(TD, x, 'in'); dialsAt(TD, t, 60);
      TD.eng.group.visible = TD.cnd.group.visible = false; TD.drv.group.visible = true;
      const pa = eo(clamp((t - wp + 0.2) / 0.3));
      TD.drv.set({ legs: 'sit', mood: t > ws - 0.1 ? 'angry' : 'neutral', talk: talk(t, t > ws - 0.1), armR: pointArm(pa), armL: [30, -60], look: [0.6, -0.2], flip: false });
      cabShot(TD, x, [2.15, 1.75, 0.9], [2.05, 1.6, 0.55], [1.0, 1.35, -0.45], null, k, { ...LOOKS.room, fov: 56 });
      blit(); shout('Clear!', clamp((t - ws) / 0.2) * (1 - clamp((t - ws - 0.6) / 0.2)), 640, 520);
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(st, 'chug', { dur: 3.2, gain: 0.35 }); cue(ws, 'boing', { gain: 0.6 }); }

  // ── 2 · L2 "You see, an American engineer is riding along" ──
  { const st = cut(2);
    add({ id: 'S02', at: st, note: 'the American engineer (ginger quiff, glasses, notebook) behind the driver, curious', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const x = dayX(t); place(TD, x, 'in'); dialsAt(TD, t, 62);
      TD.eng.group.visible = TD.drv.group.visible = true; TD.cnd.group.visible = false;
      TD.eng.set({ mood: 'happy', armR: [70, -80], holdR: PROPS.paper('NOTES'), v: 'n', look: [0.5, 0], blink: blink(t) }); TD.drv.set({ legs: 'sit', mood: 'neutral', armR: [30, -60] });
      cabShot(TD, x, [2.2, 1.8, 1.25], [2.0, 1.75, 1.0], [0.1, 1.55, 0.4], null, k, { ...LOOKS.room, fov: 50 });
      blit();
    } });
    cue(st, 'whoosh'); }

  // ── 3 · L3 "to learn why Japanese trains are never late," (outside: the train, exactly on time) ──
  { const st = cut(3), wl = Wd('late', 3);
    add({ id: 'S03', at: st, note: 'outside: the white-and-green train glides through Tokyo; a station clock ticks to the exact minute', draw(lt, d, t, blit) {
      const k = clamp(lt / d); const x = dayX(t); place(TD, x, 'out');
      shoot(TD.scene, TD.crowd, V3(x + 16, 3.4, 5.6), V3(x + 9, 3.0, 5.6), V3(x - 2, 2.4, 0), V3(x - 8, 2.4, 0), k, { ...LOOKS.street, fov: 60 }, 12);
      blit();
      ctx.save(); ctx.translate(820, 360); ctx.fillStyle = '#FFF8E6'; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(0, 0, 120, 0, 7); ctx.fill(); ctx.stroke();
      const m = (t - st) / d * 0.9 + (t > wl ? 0.1 : 0); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 100, Math.sin(a) * 100); ctx.lineTo(Math.cos(a) * 84, Math.sin(a) * 84); ctx.stroke(); }
      ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -80); ctx.stroke(); ctx.lineWidth = 7; ctx.strokeStyle = '#C8283A'; const a = -Math.PI / 2 + m * Math.PI * 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 95, Math.sin(a) * 95); ctx.stroke();
      if (t > wl) { ctx.font = '900 46px Inter'; ctx.fillStyle = '#2F8F5B'; ctx.textAlign = 'center'; ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.strokeText('ON TIME', 0, 170); ctx.fillText('ON TIME', 0, 170); }
      ctx.restore();
    } });
    cue(st, 'whoosh'); cue(st, 'zip', { gain: 0.5 }); cue(wl, 'ding', { gain: 0.7 }); }

  // ── 4 · L4 "and so far, he's watching a man point at everything." ──
  { const st = cut(4), we = Wd('everything', 4);
    add({ id: 'S04', at: st, note: 'the engineer side-eyes the driver, who points left, right, up, everywhere', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const x = dayX(t); place(TD, x, 'in'); dialsAt(TD, t, 64);
      TD.eng.group.visible = TD.drv.group.visible = true; TD.cnd.group.visible = false;
      const ph = Math.floor(lt / 0.45) % 3; TD.drv.set({ legs: 'sit', mood: 'neutral', talk: talk(t), armR: ph === 0 ? [95, -10] : ph === 1 ? [150, 0] : [60, -20], armL: ph === 2 ? [95, -10] : [30, -60], look: [ph === 1 ? 0 : 0.7, ph === 1 ? -0.8 : 0] });
      TD.eng.set({ mood: 'sly', look: [0.8, 0.1], armR: [60, -90], holdR: PROPS.paper('NOTES'), v: 'n' });
      cabShot(TD, x, [2.15, 1.75, -1.05], [2.05, 1.7, -0.9], [0.5, 1.4, 0.0], null, k, { ...LOOKS.room, fov: 58 });
      blit();
    } });
    cue(st, 'whoosh'); cue(we, 'boing', { gain: 0.45 }); }

  // ── 5-10 · "The signal. Green! The clock. On time! The speedometer. Eighty!" ──
  const callShot = (id, li, lbl, what, armR, word, after) => {
    const st = cut(li);
    add({ id, at: st, note: `close-up: ${what}`, draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const x = dayX(t); place(TD, x, 'in'); dialsAt(TD, t, what === 'speedometer' ? lerp(70, 80, k) : 66);
      TD.eng.group.visible = TD.cnd.group.visible = false; TD.drv.group.visible = true;
      if (what === 'signal') { const s = TD.sigs.find((q) => q.position.x > x) || TD.sigs[0]; s.set('green'); shoot(TD.scene, [], V3(s.position.x - 9, 3.6, 1.2), V3(s.position.x - 6, 4.0, 0.8), V3(s.position.x, 4.4, -2.1), null, k, { ...LOOKS.street, fov: 40 }, 8); }
      else cabShot(TD, x, what === 'clock' ? [1.25, 1.6, 0.6] : [1.25, 1.6, -0.2], what === 'clock' ? [1.45, 1.5, 0.45] : [1.45, 1.5, -0.4], [1.83, 1.26, what === 'clock' ? 0.35 : -0.55], null, k, { ...LOOKS.room, fov: 40, aperture: 0.002 }, 0.5);
      blit();
    } });
    const st2 = cut(li + 1), w2 = Wd(word, li + 1);
    add({ id: id + 'b', at: st2, note: `driver points and shouts "${lbl}"`, draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const x = dayX(t); place(TD, x, 'in'); dialsAt(TD, t, 70);
      TD.eng.group.visible = TD.cnd.group.visible = false; TD.drv.group.visible = true;
      TD.drv.set({ legs: 'sit', mood: 'angry', talk: talk(t), armR, armL: [30, -60], look: what === 'signal' ? [0.8, -0.3] : [0.6, 0.6] });
      cabShot(TD, x, [2.2, 1.55 + after * 0.1, -0.2 - after * 0.3], [2.05, 1.6, -0.35 - after * 0.3], [0.95, 1.5, -0.55], null, k, { ...LOOKS.room, fov: 46, roll: (after - 1) * 0.06 });
      blit(); shout(lbl, clamp((t - w2 + 0.05) / 0.18), 560, 430);
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(w2, 'pop', { gain: 0.8 });
  };
  callShot('S05', 5, 'Green!', 'signal', [95, -10], 'green', 0);
  callShot('S06', 7, 'On time!', 'clock', [80, -40], 'on', 1);
  callShot('S07', 9, 'Eighty!', 'speedometer', [75, -40], 'eighty', 2);

  // ── 8 · L11-12 "The engineer leans over and whispers to the conductor, is he okay?" ──
  { const st = cut(11);
    add({ id: 'S08', at: st, note: 'the engineer leans to the conductor at the back of the cab and whispers', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const x = dayX(t); place(TD, x, 'in'); dialsAt(TD, t, 72);
      [TD.eng, TD.cnd, TD.drv].forEach((p) => (p.group.visible = true));
      TD.eng.set({ mood: 'worried', lean: -10, talk: talk(t, t > Wd('is', 12)), armL: [70, -110], look: [-0.7, 0], sweat: 1 }); TD.cnd.set({ mood: 'neutral', look: [0.6, 0], blink: blink(t) }); TD.drv.set({ legs: 'sit', armR: [95, -10], mood: 'angry', talk: talk(t) });
      cabShot(TD, x, [2.0, 1.7, 0.5], [1.8, 1.65, 0.4], [-0.25, 1.5, 0.3], null, k, { ...LOOKS.room, fov: 58 });
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); }

  // ── 9 · L13-14 "And the conductor just points at him. Visitor!" ──
  { const st = cut(13), wv = Wd('visitor', 14);
    add({ id: 'S09', at: st, note: 'the conductor turns and points right at the engineer; punch-in on "Visitor!"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const x = dayX(t); place(TD, x, 'in'); dialsAt(TD, t, 72);
      [TD.eng, TD.cnd].forEach((p) => (p.group.visible = true)); TD.drv.group.visible = false;
      const pa = eo(clamp((t - st - 0.4) / 0.3)); TD.cnd.set({ mood: t > wv ? 'angry' : 'neutral', armL: pointArm(pa), talk: talk(t, t > wv - 0.05), look: [0.8, 0] });
      TD.eng.set({ mood: t > wv ? 'shock' : 'worried', sweat: 1, look: [-0.7, 0] });
      const punch = eo(clamp((t - wv) / 0.2));
      cabShot(TD, x, mix(V3(1.3, 1.65, 0.3), V3(0.7, 1.75, -0.4), punch).toArray(), mix(V3(1.2, 1.65, 0.2), V3(0.6, 1.75, -0.5), punch).toArray(), [-0.4, 1.6, -0.3], null, k, { ...LOOKS.room, fov: 46 });
      blit(); shout('Visitor!', clamp((t - wv) / 0.18), 540, 430);
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wv, 'pop'); cue(wv + 0.1, 'boing', { gain: 0.5 }); }

  // ── 10 · L15-16 "So he bets the driver a bowl of ramen that he can drive the whole line without pointing at a thing." ──
  { const st = cut(15), wr = Wd('ramen', 15);
    add({ id: 'S10', at: st, note: 'the engineer, smug, holds up a finger; a thought cloud with a steaming bowl of ramen', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const x = dayX(t); place(TD, x, 'in'); dialsAt(TD, t, 72);
      [TD.eng, TD.drv].forEach((p) => (p.group.visible = true)); TD.cnd.group.visible = false;
      TD.eng.set({ mood: 'smug', armR: [150, -10], talk: talk(t), look: [0.6, -0.2], blink: blink(t) }); TD.drv.set({ legs: 'sit', mood: 'sly', look: [-0.6, 0], armL: [70, -110], armR: [70, -110] });
      cabShot(TD, x, [2.15, 1.6, -1.05], [2.05, 1.7, -0.9], [0.45, 1.45, 0.15], null, k, { ...LOOKS.room, fov: 58, roll: 0.04 });
      blit(); bubble(700, 470, 220, clamp((t - wr + 0.3) / 0.3), () => ramenIcon(0.9, 0));
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wr, 'sparkle', { gain: 0.6 }); }

  // ── 11 · L17 "First two stations, perfect stops," (outside at the station) ──
  { const st = cut(17);
    add({ id: 'S11', at: st, note: 'TOKYO platform: the train glides in and stops exactly at the marker; the crowd claps', draw(lt, d, t, blit) {
      const k = clamp(lt / d); const x = 140 + 9 - 30 * Math.pow(1 - eo(clamp(k * 1.4)), 2); place(TD, x, 'out');
      TD.crowd.forEach((p, i) => p.set({ mood: k > 0.7 ? 'happy' : 'neutral', armL: k > 0.7 ? [60 + Math.sin(t * 18 + i) * 20, -110] : [8, 6], armR: k > 0.7 ? [60 + Math.cos(t * 18 + i) * 20, -110] : [8, 6] }));
      shoot(TD.scene, TD.crowd, V3(158, 3.2, 10), V3(152, 2.6, 9.5), V3(140, 2.2, 1.5), null, eio(k), { ...LOOKS.street, fov: 50 }, 10);
      blit();
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slide', { dur: 1.2, gain: 0.4 }); cue(L(18) - 0.3, 'ding', { gain: 0.6 }); }

  // ── 12 · L18 "and he's already picking his ramen toppings." ──
  { const st = cut(18), wt = Wd('toppings', 18);
    add({ id: 'S12', at: st, note: 'the engineer at the controls, grinning; toppings pop into his ramen thought cloud', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const x = dayX(t); place(TD, x, 'in'); dialsAt(TD, t, 60);
      TD.drv.group.visible = TD.cnd.group.visible = false; TD.eng.group.visible = true; TD.eng.at(0.95, 0.04, -0.55);
      TD.eng.set({ legs: 'sit', mood: 'happy', armR: [60, -60], armL: [30, -60], look: [0.3, -0.6], blink: blink(t) });
      cabShot(TD, x, [2.2, 1.5, -0.1], [2.1, 1.45, -0.3], [0.95, 1.2, -0.55], null, k, { ...LOOKS.room, fov: 50 });
      blit(); bubble(720, 450, 220, 1, () => ramenIcon(0.9, Math.min(3, 1 + Math.floor(clamp((t - st) / (wt - st)) * 3))));
      TD.eng.at(0.1, 0.04, 0.55);
    } });
    cue(st, 'whoosh', { gain: 0.5 }); [0, 0.25, 0.5].forEach((o) => cue(st + 0.3 + o, 'pop', { gain: 0.5 })); }

  // ── 13 · L19-20 "But by the tenth, his eyes are doing that thing where you read a whole page and remember nothing." (dusk) ──
  { const st = cut(19), wn = Wd('nothing', 20);
    add({ id: 'S13', at: st, note: 'dusk: the same straight track hypnotically scrolling; the engineer\'s eyes go glassy, half shut', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const x = duskX(t); place(TK, x, 'in'); dialsAt(TK, t, 80);
      TK.drv.group.visible = TK.cnd.group.visible = false; TK.eng.group.visible = true; TK.eng.at(0.95, 0.04, -0.55);
      TK.eng.set({ legs: 'sit', mood: 'tired', armR: [40, -60], armL: [30, -60], look: [0.2, 0], blink: lt > d * 0.6 ? 0.6 : 0, bob: Math.sin(t * 2) * 4 });
      cabShot(TK, x, lt < d * 0.45 ? [-0.2, 1.75, 0.2] : [2.1, 1.45, -0.3], lt < d * 0.45 ? [0.2, 1.7, 0.0] : [2.0, 1.45, -0.45], lt < d * 0.45 ? [6, 1.2, -0.1] : [0.95, 1.2, -0.55], null, k, { ...LOOKS.room, fov: 46 });
      TK.eng.at(0.1, 0.04, 0.55);
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st, 'chug', { dur: L(21) - st, gain: 0.3 }); }

  // ── 14 · L21 "Then, he glides right past a red signal." (outside, dusk) ──
  { const st = cut(21), wr = Wd('red', 21);
    add({ id: 'S14', at: st, note: 'dusk: the signal glows RED; the train glides straight past it', draw(lt, d, t, blit) {
      const k = clamp(lt / d); const s = TK.sigs.find((q) => q.position.x > 340) || TK.sigs[3]; s.set('red');
      const x = lerp(s.position.x - 22, s.position.x + 12, k); place(TK, x, 'out');
      shoot(TK.scene, [], V3(s.position.x + 7, 2.2, 6), V3(s.position.x + 5, 2.6, 6.5), V3(s.position.x, 4.0, -2.1), V3(s.position.x - 4, 2.6, 0), eio(k), { ...LOOKS.street, fov: 50 }, 7);
      blit();
    } });
    cue(st, 'whoosh'); cue(wr, 'alarm', { gain: 0.35 }); cue(st + 0.6, 'zip', { gain: 0.5 }); }

  // ── 15 · L22-24 "The driver's hand shoots out, slams the brake, and points. Red!" ──
  { const st = cut(22), wb = Wd('brake', 22), wr = Wd('red', 24);
    add({ id: 'S15', at: st, note: 'the driver lunges in, slams the red brake lever, sparks; points back and shouts "Red!"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const x = duskX(Math.min(t, wb)) + (t > wb ? (1 - Math.exp(-(t - wb) * 3)) * 6 : 0); place(TK, x, 'in'); dialsAt(TK, t, t > wb ? Math.max(0, 80 - (t - wb) * 60) : 80);
      [TK.drv, TK.eng].forEach((p) => (p.group.visible = true)); TK.cnd.group.visible = false; TK.drv.at(0.7, 0.04, -0.15); TK.eng.at(0.95, 0.04, -0.75);
      TK.c.lever.rotation.z = t > wb ? -0.9 : 0;
      TK.drv.set({ mood: 'angry', armL: t < wb ? [lerp(30, 110, eo(clamp((t - st) / (wb - st)))), -20] : [70, 30], armR: t > wr - 0.3 ? pointArm(1) : [30, -60], talk: talk(t, t > wr - 0.05), look: [0.8, 0], lean: t < wb ? 8 : 0 });
      TK.eng.set({ legs: 'sit', mood: t > wb ? 'shock' : 'tired', sweat: t > wb ? 1 : 0, look: [-0.4, 0] });
      const shake = t > wb && t < wb + 0.5 ? Math.sin(t * 80) * 0.03 : 0;
      cabShot(TK, x, [2.0, 1.6 + shake, 0.6], [1.9, 1.6 + shake, 0.4], [0.8, 1.5, -0.4], null, k, { ...LOOKS.room, fov: 50, roll: shake });
      TK.drv.at(0.95, 0.04, -0.55); TK.eng.at(0.1, 0.04, 0.55);
      blit(); shout('Red!', clamp((t - wr) / 0.18), 560, 430, '#FF5A5A');
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wb, 'slam', { gain: 0.9 }); cue(wb + 0.02, 'slide', { dur: 1.0, gain: 0.6 }); cue(wr, 'pop'); }

  // ── 16 · L25 "The engineer was looking right at it." ──
  { const st = cut(25);
    add({ id: 'S16', at: st, note: 'slow push on the engineer\'s stunned face, the red signal glowing in the windshield behind', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const s = TK.sigs.find((q) => q.position.x > 340) || TK.sigs[3]; const x = s.position.x + 4; place(TK, x, 'in'); dialsAt(TK, t, 0);
      TK.drv.group.visible = TK.cnd.group.visible = false; TK.eng.group.visible = true; TK.eng.at(0.95, 0.04, -0.55);
      TK.eng.set({ legs: 'sit', mood: 'shock', sweat: 1, look: [0, 0], blink: 0 });
      cabShot(TK, x, [2.15, 1.45, -0.1], [1.8, 1.4, -0.45], [0.95, 1.25, -0.55], null, k, { ...LOOKS.room, fov: 46 });
      TK.eng.at(0.1, 0.04, 0.55);
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.4 }); }

  // ── 17-18 · L26-30 the mechanism: brain wanders off, hand + mouth pull it back ──
  { const st = cut(26);
    add({ id: 'S17', at: st, note: 'mechanism: big cartoon head — the eye keeps staring at the signal while the brain floats out on a string, asleep', draw(lt, d, t, blit) {
      const k = clamp(lt / d); blit(); brainScene(t, 0, k);
    } });
    cue(st, 'whoosh'); cue(Wd('wanders', 28), 'slide', { dur: 1.2, gain: 0.4 }); }
  { const st = cut(29), wc = Wd('check', 30);
    add({ id: 'S18', at: st, note: 'mechanism: a pointing hand and a shouting mouth yank the brain back in; it wakes up — CHECK!', draw(lt, d, t, blit) {
      const k = clamp(lt / d); blit(); brainScene(t, 1, k);
    } });
    cue(st, 'whoosh'); cue(Wd('point', 29), 'pop'); cue(Wd('loud', 29), 'boing', { gain: 0.5 }); cue(wc, 'ding'); }

  // ── 19 · L31-32 "In 1994, Japanese railway researchers tested it, and it cut mistakes by almost eighty-five percent." ──
  { const st = cut(31), wc = Wd('cut', 32);
    add({ id: 'S19', at: st, note: 'research lab, 1994: two scientists point at a mini signal; the MISTAKES chart drops 85%', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d));
      labA.set({ mood: 'happy', armR: pointArm(1), talk: talk(t), look: [-0.7, 0] }); labB.set({ mood: t > wc ? 'shock' : 'neutral', armL: [60, -110], holdL: PROPS.paper('DATA'), v: 'd', look: [-0.5, 0.3] });
      shoot(LAB.scene, [labA, labB], V3(0.2, 1.7, 2.0), V3(0.4, 1.65, 1.2), V3(0.2, 1.4, -3), null, k, { ...LOOKS.room, fov: 46 });
      blit(); chart(clamp((t - wc + 1.2) / 2.0));
    } });
    cue(st, 'whoosh'); cue(Wd('1994', 31), 'ding', { gain: 0.5 }); cue(wc + 0.3, 'slide', { dur: 0.8, gain: 0.5 }); cue(L(33) - 0.5, 'sparkle', { gain: 0.6 }); }

  // ── 20 · L33-34 "Today, even New York subway conductors point at a striped board before they open the doors." ──
  { const st = cut(33), wb = Wd('board', 34);
    add({ id: 'S20', at: st, note: 'New York subway platform: a conductor leans out of the car window and points at the black-and-white board', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); nyc.set({ mood: 'neutral', armR: pointArm(eo(clamp((t - wb + 0.6) / 0.3))), look: [0.8, -0.1], talk: talk(t, t > wb) });
      shoot(NY.scene, [nyc], V3(-1.6, 1.8, 2.4), V3(-1.0, 1.7, 1.6), V3(0.5, 1.6, -2.0), null, k, { ...LOOKS.room, fov: 50 });
      blit();
    } });
    cue(st, 'whoosh'); cue(wb, 'ding', { gain: 0.6 }); }

  // ── 21 · L35-38 "And the engineer paid for the ramen, pointed at the bill, and shouted, Expensive!" ──
  { const st = cut(35), wp = Wd('pointed', 36), wx = Wd('expensive', 38);
    add({ id: 'S21', at: st, note: 'night ramen shop: the driver slurps happily; the engineer stares at a long bill, points at it and shouts "Expensive!"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / Math.min(d, 2.4)));
      rmDrv.set({ mood: 'laugh', armR: [80, -90], blink: blink(t), look: [0.6, 0] }); rmChef.set({ mood: 'happy', armL: [60, -110], armR: [60, -110] });
      rmEng.set({ mood: t > wx ? 'shock' : 'worried', armR: t > wp ? pointArm(1) : [70, -90], holdR: t > wp ? null : PROPS.paper('BILL'), v: t > wp ? 'p' : 'b', talk: talk(t, t > wx - 0.05), sweat: 1, look: [0.5, 0.4] });
      shoot(RM.scene, [rmEng, rmDrv, rmChef], V3(0.6, 1.8, 2.4), V3(1.0, 1.7, 1.2), V3(1.6, 1.5, -2.6), null, k, { ...LOOKS.room, fov: 48 });
      blit(); receipt(clamp((t - st - 0.2) / 0.4) * (t > wx ? 0 : 1), t > wp); shout('Expensive!', clamp((t - wx) / 0.18), 540, 470);
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(wp, 'pop'); cue(wx, 'boing'); cue(wx + 0.05, 'stamp', { gain: 0.6 }); }

  return { shots: S, cues: CUES };
}
