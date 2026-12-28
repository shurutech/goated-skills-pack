// Kitchen table: real-looking objects moved by hand, one small push at a time (12 pictures a second).
// Things stand for things: peg dolls are people, paper slips are messages, letter tiles are the new word.
import {THREE, studio, rng, go, path, pic, bump, noise, clamp, out} from './lens.js';
export const look = {ground: '#120c08', fonts: [['Special Elite', 'SpecialElite.ttf'], ['Permanent Marker', 'PermanentMarker.ttf']]};
const plan = at => ({one: at('One person'), take: at('takes the'), make: at('makes it'), fix: at('The fix'), wr: at('write a'), got: at('say got'), nx: at('serve the'), wait: at('The tickets'), word: at('called a'), end: at('queue.', true)});
export const fx = at => { const c = plan(at); return [[.5, 'click-soft', .3, .7], [c.take, 'click-soft', .4, .8], [c.make - .2, 'click-soft', .35, .7], [c.fix, 'whoosh', .2], [c.wr + .1, 'click-soft', .45, 1.2], [c.got + .15, 'impact-bass-1', .22, 1.4], [c.nx, 'click-soft', .4, .9], [c.nx + .7, 'click-soft', .4, 1], [c.wait, 'click-soft', .4, 1.1], ...[0, 1, 2, 3, 4].map(i => [c.word + i * .13, 'click-soft', .5, 1.1 + i * .08])]; };

const wood = (n, a, b, sx = 1, sy = 14) => pic(1024, 1024, (g, w, h) => { const A = new THREE.Color(a), B = new THREE.Color(b), d = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = n(x / 150 * sx, y / 90, 3), k = clamp(.5 + .5 * Math.sin((y / h * sy + q * 5) * 6.283)) * .55 + n(x / 40 * sx, y / 2.2, 3) * .6 - .08, i = (y * w + x) * 4; for (const [c, o] of [['r', 0], ['g', 1], ['b', 2]]) d.data[i + o] = 255 * (A[c] + (B[c] - A[c]) * clamp(k)) ** (1 / 2.2); d.data[i + 3] = 255; } g.putImageData(d, 0, 0); });
export function props() {
  const n = noise(5), M = (o) => new THREE.MeshStandardMaterial(o), sh = m => { m.castShadow = m.receiveShadow = true; return m; }, mesh = (g, m) => sh(new THREE.Mesh(g, m));
  const table = wood(n, '#120a06', '#4b2e1b', .5, 5), pale = wood(n, '#c99a62', '#e9c793', 1, 7); table.wrapS = table.wrapT = THREE.MirroredRepeatWrapping; table.repeat.set(2.4, 2.4);
  const lathe = (p, m, s = 48) => mesh(new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), s), m);
  const peg = color => { const g = new THREE.Group(), paint = M({color, roughness: .55}), w = M({map: pale, roughness: .6});
    const body = []; for (let i = 0; i <= 14; i++) { const k = i / 14; body.push([.78 - .3 * k ** 1.6 + .05 * Math.sin(k * 3.1), k * 2.1]); }
    g.add(lathe([[0, 0], [.74, 0], ...body, [0, 2.12]], paint)); const h = mesh(new THREE.SphereGeometry(.62, 40, 28), w); h.position.y = 2.6; g.add(h); return g; };
  const paper = (w, h, draw, curl = .22, tint = '#efe5cf') => { const geo = new THREE.PlaneGeometry(w, h, 16, 16), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / w, y = p.getY(i) / h; p.setZ(i, curl * (Math.max(0, y) ** 2 * 3 + (x + .5) * Math.max(0, -y) * .6)); } geo.computeVertexNormals(); geo.rotateX(-Math.PI / 2);
    const m = mesh(geo, M({map: pic(512, Math.round(512 * h / w), (g, W, H) => { g.fillStyle = tint; g.fillRect(0, 0, W, H); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(90,60,20,${.05 * n(i, 3)})`; g.fillRect(n(i, 9, 1) * W, n(9, i, 1) * H, 2, 9 * n(i, i, 1)); } draw(g, W, H); }), roughness: .92, side: THREE.DoubleSide})); const o = new THREE.Group(); m.position.y = .03; o.add(m); return o; };
  const mug = color => { const g = new THREE.Group(), c = M({color, roughness: .22, envMapIntensity: 1.6}); g.add(lathe([[0, 0], [1.05, 0], [1.2, .15], [1.32, 2.1], [1.26, 2.16], [1.18, 2.1], [1.06, .3], [0, .25]], c, 64)); const t = mesh(new THREE.TorusGeometry(.62, .15, 16, 40, Math.PI * 1.1), c); t.position.set(1.28, 1.12, 0); t.rotation.z = -Math.PI * .55; g.add(t);
    const q = mesh(new THREE.CircleGeometry(1, 48), M({color: '#2b1206', roughness: .3, envMapIntensity: .35})); q.geometry.rotateX(-Math.PI / 2); g.add(q); g.userData.fill = k => { q.visible = k > .01; q.position.y = .3 + 1.55 * k; q.scale.setScalar(1.05 + .12 * k); }; return g; };
  const tile = ch => mesh(new THREE.BoxGeometry(2, .5, 2), [0, 1, 2, 3, 4, 5].map(i => M({roughness: .5, map: i !== 2 ? pale : pic(256, 256, g => { g.drawImage(pale.image, 0, 0, 256, 256); g.fillStyle = '#24140a'; g.font = '190px "Special Elite"'; g.textAlign = 'center'; g.fillText(ch, 128, 196); })})));
  return {M, mesh, peg, paper, mug, tile, table, pale, n, lathe};
}
export async function make(canvas, at) {
  const S = studio(canvas, {ground: look.ground, fov: 30, key: {pos: [-15, 22, -9], color: '#ffce9a', power: 3.3, size: 4}, fill: .3, lens: .2}), P = props(), {M, mesh} = P, c = plan(at), add = (o, x = 0, y = 0, z = 0, r = 0) => { o.position.set(x, y, z); o.rotation.y = r; S.scene.add(o); return o; };
  const tb = mesh(new THREE.PlaneGeometry(120, 120), M({map: P.table, roughness: .5, bumpMap: bump(512, 512, (x, y) => P.n(x / 20, y / 1.6, 3)), bumpScale: 1.2})); tb.rotation.x = -Math.PI / 2; S.scene.add(tb);
  const board = add(mesh(new THREE.BoxGeometry(6.6, .55, 3), M({map: P.pale, roughness: .6})), .6, .28, -2.4, .03);
  const col = ['#8f2f20', '#b97a1c', '#2b4a60', '#5e3a4e', '#8d8574'], q = col.map(k => add(P.peg(k)));
  const boss = add(P.peg('#2c5a40')), two = add(P.peg('#2c5a40')), mug = add(P.mug('#e8dfcc'), 8.6, 0, -4.4, -.5);
  const cup = (g, x, y, s) => { g.lineWidth = 12; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#2b1b10'; g.beginPath(); g.moveTo(x - s, y - s); g.lineTo(x - s * .7, y + s); g.lineTo(x + s * .7, y + s); g.lineTo(x + s, y - s); g.closePath(); g.stroke(); g.beginPath(); g.arc(x + s * 1.05, y - s * .1, s * .45, -1.2, 1.5); g.stroke(); };
  const slip = got => P.paper(2.3, 3, (g, w, h) => { g.fillStyle = '#2b1b10'; g.textAlign = 'center'; g.font = '92px "Special Elite"'; g.fillText('ticket', w / 2, 120); g.fillRect(50, 160, w - 100, 5); cup(g, w / 2 - 12, 330, 88); if (got) { g.save(); g.translate(w / 2, 520); g.rotate(-.12); g.strokeStyle = g.fillStyle = '#1f7a4d'; g.lineWidth = 12; g.strokeRect(-190, -76, 380, 128); g.font = '112px "Permanent Marker"'; g.fillText('got it', 0, 28); g.restore(); } });
  const T = [0, 1, 2, 3].map(() => [add(slip(false)), add(slip(true))]), stamp = add(new THREE.Group()); { const w = M({color: '#7a2f1f', roughness: .35}); stamp.add(P.lathe([[0, .5], [.5, .5], [.32, 1.1], [.3, 1.9], [.62, 2.5], [.5, 3.1], [0, 3.25]], w)); const b = mesh(new THREE.BoxGeometry(2, .5, 1), M({map: P.pale})); b.position.y = .25; stamp.add(b); }
  const tiles = [...'queue'].map((ch, i) => add(P.tile(ch)));
  const X = [-2.9, -5.4, -7.9, -10.4, -12.9], rowX = i => 8.3 - i * 2.75, beat = [c.wr, c.nx - .15, c.nx + .55, c.wait - .35], r = rng(5), J = Array.from({length: 64}, () => [r() - .5, r() - .5, r() - .5]);
  const hop = (t, t0, d, h = 1.1) => { const k = (t - t0) / d; return k > 0 && k < 1 ? h * Math.sin(Math.PI * k) : 0; };
  await S.ready(); let last = -1;
  return time => {
    const f = Math.floor(time * 12 + 1e-4), t = f / 12; if (f === last) return; last = f; const j = (i) => J[(i * 7 + f) % 64];
    const set = (o, x, y, z, i, tilt = 0) => { const w = j(i); o.position.set(x + w[0] * .035, y, z + w[1] * .035); o.rotation.set(0, w[2] * .05, tilt); };
    q.forEach((o, i) => { let x = X[i] + go(t, .1 + i * .16, .5, -9, 0, out), y = hop(t, .1 + i * .16, .5, .5), z = 1.2 + (i % 2) * .25;
      if (i === 0) { x = go(t, c.fix - .3, .5, x, -2.9); }
      for (let k = 0; k < 4; k++) { const b = beat[k]; if (i === k) { x = go(t, b + .75, .9, x, -24, u => u * u); z = go(t, b + .5, .5, z, 5.2); y += hop(t, b + .5, .4, .8); } else if (i > k) { x = go(t, b + .75 + (i - k) * .06, .35, x, X[i - k - 1]); y += hop(t, b + .75 + (i - k) * .06, .35, .35); } }
      const cross = t > c.make + .2 && t < c.fix ? Math.sin(f * 1.4 + i * 1.3) * .1 : 0; set(o, x, y, z, i, cross); });
    const bx = path(t, [[0, [-.6, -4.6]], [c.take + .55, [6.1, -4.7], .7], [c.fix - .15, [-.6, -4.6], .55]]); set(boss, bx[0], .02 + hop(t, c.take, .3, .5) + hop(t, c.take + .55, .7, .4), bx[1], 9);
    two.visible = t > c.fix - .1; set(two, go(t, c.fix - .1, .6, 17, 6.1, out), hop(t, c.fix - .1, .6, .4), -4.7, 12);
    mug.userData.fill(t < c.fix ? go(t, c.make, 1.3, 0, .55, u => u) : t < c.end ? go(t, c.fix, 2.6, .55, 1, u => u) : go(t, c.end + .55, 1.1, 0, .6, u => u));
    T.forEach(([a, b], i) => { const s = beat[i], ink = s + (i ? .32 : c.got - c.wr + .3), done = i === 0 && t > c.end + .1; const on = t > s + .05; a.visible = on && t < ink; b.visible = on && t >= ink;
      let x = go(t, s, .3, .2, 1.4, out), z = go(t, s, .3, -4, -2.3, out), y = .56; const m = i ? ink + .15 : ink + .35; x = go(t, m, .5, x, rowX(i)); z = go(t, m, .5, z, 2.7); y = go(t, m, .5, y, .02) + hop(t, m, .5, .8);
      if (i === 0) { x = go(t, c.end + .1, .5, x, 8.6); z = go(t, c.end + .1, .5, z, -.6); y += hop(t, c.end + .1, .5, 1.2); } for (const o of [a, b]) { o.position.set(x + j(20 + i)[0] * .03, y, z + j(20 + i)[1] * .03); o.rotation.y = J[i][0] * .22; } });
    const st = beat.map((s, i) => s + (i ? .32 : c.got - c.wr + .3)).find(k => t < k + .3 && t > k - .35); stamp.visible = st !== undefined; if (stamp.visible) set(stamp, 1.4, .6 + 5 * Math.abs(clamp((t - st) / .33, -1, 1)), -1.6, 3);
    tiles.forEach((o, i) => { const s = c.word + i * .13; o.visible = t > s - .15; set(o, -3.1 + i * 2.25, .25 + go(t, s - .15, .25, 3, 0, u => u * u), 6.6 + J[i][1] * .16, 30 + i); o.rotation.y += J[i][2] * .16; });
    const v = path(t, [[0, [-3.6, 12, 22, -2.8, 1, -.8]], [c.one - .1, [1, 12.5, 18.5, .6, 1, -1.6], 1], [c.fix - .2, [.6, 13.5, 17, 1.2, .8, -.8], 1], [c.wait - .1, [2, 17.5, 18.5, 2.2, .3, 1.9], 1.2]]); S.shoot(v.slice(0, 3), v.slice(3), f, go(t, c.wait, 1, .2, .15));
  };
}
