// Night light: almost everything is black, and only what matters glows. One colour per meaning.
// Light is the story: a far trip crosses the dark, and what is known stays lit.
import {THREE, studio, rng, go, path, pic, clamp, ease, out} from './lens.js';
export const look = {ground: '#000000', fonts: [['Overpass', 'Overpass.ttf']]};
const plan = at => ({q: at('Every question'), back: at('and all the way'), copy: at('leaves one'), door: at('right by'), now: at('Now the next'), once: at('gets it'), word: at('That nearby'), end: at('cache.', true)});
export const fx = at => { const c = plan(at); return [[c.q, 'whoosh', .2, .6], [c.back - .15, 'ping', .2, .7], [c.back + .1, 'whoosh', .2, .7], [c.door, 'chime', .16, 1], [c.once, 'ping', .26, 1.3], [c.word - .35, 'ping', .2, 1.5], [c.word, 'whoosh', .14, 1.2]]; };
export async function make(canvas, at) {
  const S = studio(canvas, {ground: '#000000', fov: 30, key: {pos: [-10, 20, 12], color: '#6f8fc0', power: .16, size: 4}, fill: .012, lens: .16, exposure: 1.05, vignette: .3, grain: .014, glow: .8, samples: 18}), c = plan(at), r = rng(21), hot = (k, p) => new THREE.Color(k).multiplyScalar(p);
  const W = '#dfe9ff', A = '#ff9320', B = '#3fa9ff', top = [];
  // the floor is black glass: everything is drawn a second time, upside down, under it
  const add = o => { const m = o.clone(); S.scene.add(o, m); top.push([o, m]); return o; }, sync = () => top.forEach(([o, m]) => { m.position.set(o.position.x, -o.position.y, o.position.z); m.rotation.set(-o.rotation.x, o.rotation.y, -o.rotation.z); m.scale.set(o.scale.x, -o.scale.y, o.scale.z); m.visible = o.visible; });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({color: '#05070b', roughness: .55, transparent: true, opacity: .86, depthWrite: false})); floor.rotation.x = -Math.PI / 2; floor.renderOrder = 2; S.scene.add(floor);
  const glow = (geo, k, p) => add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({color: hot(k, p)}))), lamp = (k, d = 14) => { const l = new THREE.PointLight(k, 0, d, 1.7); S.scene.add(l); return l; };
  const D = [-7, 3], T = [9, -27], C = new THREE.CatmullRomCurve3([[D[0] + 1.6, .55, D[1]], [1, .55, -3], [-3, .55, -11], [6.5, .55, -17], [T[0], .55, T[1] + 2.6]].map(p => new THREE.Vector3(...p)));
  // path: small studs that light as the question passes
  const N = 90, stud = new THREE.InstancedMesh(new THREE.SphereGeometry(.09, 12, 8), new THREE.MeshBasicMaterial(), N), pts = C.getSpacedPoints(N - 1), O = new THREE.Object3D(); pts.forEach((p, i) => { O.position.set(p.x, .06, p.z); O.updateMatrix(); stud.setMatrixAt(i, O.matrix); }); stud.frustumCulled = false; S.scene.add(stud);
  // the door: an open doorway with a lit room behind it, spilling onto the floor; the tower: dark stone with one lit room
  const sill = add(new THREE.Mesh(new THREE.PlaneGeometry(2.7, 4.9), new THREE.MeshBasicMaterial({map: pic(270, 490, (g, w, h) => { const q = g.createRadialGradient(w * .5, h * .62, 20, w * .5, h * .6, h * .72); q.addColorStop(0, '#fff1d8'); q.addColorStop(.5, '#e2b887'); q.addColorStop(1, '#6b4526'); g.fillStyle = q; g.fillRect(0, 0, w, h); })}))); sill.position.set(D[0] - .6, 2.45, D[1] - 1.7); const doorL = lamp('#ffd3a0', 17); doorL.position.set(D[0] - .6, 2.2, D[1] - .4);
  const wood = new THREE.MeshStandardMaterial({color: '#6b4a30', roughness: .7}), plank = (w, h, d, x, y, z, turn = 0) => { const o = add(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wood)); o.position.set(x, y, z); o.rotation.y = turn; return o; };
  plank(.3, 5.2, .4, D[0] - 2.1, 2.6, D[1] - 1.6); plank(.3, 5.2, .4, D[0] + .9, 2.6, D[1] - 1.6); plank(3.3, .3, .4, D[0] - .6, 5.2, D[1] - 1.6); plank(.12, 4.8, 2.5, D[0] - 2.5, 2.45, D[1] - .35, -.35); // frame, and the door itself standing open
  const stone = new THREE.MeshStandardMaterial({color: '#2b3342', roughness: .8}), solid = (g, x, y, z) => { const o = add(new THREE.Mesh(g, stone)); o.position.set(x, y, z); return o; }; solid(new THREE.CylinderGeometry(1.25, 1.9, 7.6, 40), T[0], 3.8, T[1]); solid(new THREE.CylinderGeometry(1.75, 1.5, .4, 40), T[0], 7.7, T[1]); solid(new THREE.ConeGeometry(1.75, 1.8, 40), T[0], 10.5, T[1]);
  const room = glow(new THREE.CylinderGeometry(1.15, 1.15, 1.8, 40), A, 1); room.position.set(T[0], 8.75, T[1]); const roomL = lamp(A, 40); roomL.position.set(T[0], 7, T[1] + 4);
  const ped = solid(new THREE.CylinderGeometry(.62, .78, 1.5, 40), D[0] + 2.7, .75, D[1] - 3), gemG = new THREE.OctahedronGeometry(.42), orbG = new THREE.LatheGeometry([[0, -.52], [.5, -.52], [.47, -.38], [.2, .28], [.17, .34], [.3, .44], [.35, .62], [.3, .8], [.17, .92], [0, .97]].map(p => new THREE.Vector2(...p)), 48);
  const roam = lamp(W, 13), stand = lamp(A, 11); const who = [W, B, '#58c79a'].map(k => ({o: glow(orbG, k, 1.15), k})), gem = [0, 1, 2, 3].map(() => ({o: glow(gemG, A, 1.2)}));
  const keeper = add(new THREE.Mesh(orbG, new THREE.MeshStandardMaterial({color: '#e8c79a', roughness: .6, emissive: '#7a4a1c', emissiveIntensity: .55}))); // the one who keeps the answers
  // the word: beads of light, laid left to right on the floor in front of the door
  const k = document.createElement('canvas'); k.width = 700; k.height = 260; const g = k.getContext('2d'); g.font = '800 210px Overpass'; g.textAlign = 'center'; g.fillText('cache', 350, 185); const d = g.getImageData(0, 0, 700, 260).data, bead = []; for (let x = 0; x < 700; x += 7) for (let y = 0; y < 260; y += 7) if (d[(y * 700 + x) * 4 + 3] > 140) bead.push([(x - 350) * .0175 + (r() - .5) * .03, (y - 185) * .0175 + (r() - .5) * .03]);
  const word = new THREE.InstancedMesh(new THREE.SphereGeometry(.052, 10, 8), new THREE.MeshBasicMaterial({color: hot(A, 1.2)}), bead.length); word.frustumCulled = false; S.scene.add(word);
  const put = (x, y, z, q, a) => { q.o.position.set(x, y, z); q.o.visible = a > .01; q.o.scale.setScalar(Math.max(a, .001)); if (q.k && a > .01 && x > -20) { roam.position.set(x, y + .6, z); roam.color.set(q.k); roam.intensity = 24 * a; } };
  await S.ready();
  return t => {
    roam.intensity = 0; doorL.intensity = 60; stand.position.set(D[0] + 2.7, 2.7, D[1] - 2.6); stand.intensity = 26 * clamp((t - c.door + .2) / .3);
    const tb = c.back - .1, u = t < tb ? go(t, c.q + .1, tb - c.q - .15, 0, 1) : go(t, tb + .15, c.copy - tb - .5, 1, 0), P = C.getPointAt(u), far = clamp((t - tb + .1) / .2), hop = (s, d, h = .8) => { const v = (t - s) / d; return v > 0 && v < 1 ? h * Math.sin(Math.PI * v) : 0; };
    for (let i = 0; i < N; i++) { const q = i / (N - 1), seen = far ? 1 : clamp((u - q) * 30), near = Math.exp(-(((q - u) * 26) ** 2)) * (t < c.copy ? 1 : 0), fade = go(t, c.now, 1, 1, .25), v = .05 + .42 * seen * fade + 2.4 * near; stud.setColorAt(i, hot(W, v)); } stud.instanceColor.needsUpdate = true;
    room.material.color.copy(hot(A, .3 + .95 * far * go(t, c.copy, 1.5, 1, .35))); roomL.intensity = 60 + 240 * far * go(t, c.copy, 1.5, 1, .3);
    const ox = go(t, c.now - .1, .7, P.x, -26, x => x * x); put(ox, .55, P.z, who[0], out(clamp((t - .1) / .4)));
    // the answer rides home, then a copy stays on the stand
    put(ox, 2 + .06 * Math.sin(t * 5), P.z, gem[0], far); const e = go(t, c.copy, .8, 0, 1), px = D[0] + 2.7, pz = D[1] - 3; put(P.x + (px - P.x) * e, 2 + (2.05 - 2) * e + hop(c.copy, .8, 1.1), P.z + (pz - P.z) * e, gem[1], t > c.copy ? 1 + .35 * Math.exp(-Math.max(0, t - c.door) * 4) * (t > c.door ? 1 : 0) : 0);
    keeper.position.set(px + 1.5, .55 + hop(c.copy, .5, .5) + hop(c.once, .35, .25), pz + .1);
    [[1, c.now, c.once], [2, c.word - .95, c.word - .35]].forEach(([i, a, b]) => { const x = go(t, b + .45, .8, go(t, a, b - a, -24, px - 1.5, out), -26, v => v * v), z = pz + 2; put(x, .55, z, who[i], t > a ? 1 : 0); const m = go(t, b, .28, 0, 1, out); put(t < b + .3 ? px + (x - px) * m : x, t < b + .3 ? 2.05 + (2 - 2.05) * m + hop(b, .28, .5) : 2, pz + (z - pz) * m, gem[i + 1], t > b ? 1 : 0); });
    const n = clamp((t - c.word) / (c.end - c.word - .25)); bead.forEach(([x, z], i) => { const q = clamp(n * bead.length * 1.02 - i, 0, 1); O.position.set(.7 + x, .06 + (1 - q) * .8, 5.4 + z); O.scale.setScalar(q || .0001); O.updateMatrix(); word.setMatrixAt(i, O.matrix); }); O.scale.setScalar(1); word.instanceMatrix.needsUpdate = true; word.visible = n > 0;
    gem.forEach((q, i) => { q.o.rotation.y = t * 1.3 + i; }); sync();
    const v = path(t, [[0, [-9, 5.4, 21, -3.2, 2.4, 0]], [c.q + .15, [-6.5, 7.4, 22, 1.2, 3.4, -10], 1.8], [c.back + .5, [-6.4, 5.4, 19.5, -2.6, 3, 0], 1.8], [c.word - .5, [-1.2, 8.6, 21.5, -1.2, 1.3, 2.2], 1.4]]); S.shoot(v.slice(0, 3), v.slice(3), Math.round(t * 30));
  };
}
