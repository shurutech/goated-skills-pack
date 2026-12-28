// The camera for the material styles. It averages many exposures per frame, each with the lens and the
// key light moved a little: real soft shadows, real blur away from the focus point, clean edges.
import * as THREE from './three.module.js';
import {RoomEnvironment} from './RoomEnvironment.js';
export {THREE};
export const rng = (s = 7) => () => (s = (s * 16807) % 2147483647) / 2147483647; // same picture every render
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ease = x => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2;
export const out = x => 1 - (1 - x) ** 3;
export const go = (t, t0, d, a, b, e = ease) => a + (b - a) * e(clamp((t - t0) / d));          // one move
export const path = (t, keys, e = ease) => { let v = keys[0][1]; for (const [t0, to, d = .5] of keys.slice(1)) v = v.map((x, i) => go(t, t0, d, x, to[i], e)); return v; }; // moves one after another
export const pic = (w, h, draw, srgb = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const x = new THREE.CanvasTexture(c); if (srgb) x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 8; x.wrapS = x.wrapT = THREE.RepeatWrapping; return x; };
// Grey bump picture made from a height function h(x,y) in 0..1.
export const bump = (w, h, f) => pic(w, h, g => { const d = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = 255 * clamp(f(x, y)), i = (y * w + x) * 4; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); }, false);
export function noise(seed = 3) { // smooth value noise that tiles every 256 cells
  const r = rng(seed), p = Float32Array.from({length: 65536}, r), at = (x, y) => p[((y & 255) << 8) | (x & 255)], s = u => u * u * (3 - 2 * u);
  const n = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = s(x - i), v = s(y - j); return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v; };
  return (x, y, o = 4) => { let a = 0, k = .5; for (let i = 0; i < o; i++) { a += k * n(x, y); x *= 2.03; y *= 2.03; k *= .5; } return a / (1 - .5 ** o); };
}

export function studio(canvas, {ground = '#120e0b', fov = 28, key = {pos: [-14, 26, 10], color: '#ffd9b0', power: 3.4, size: 3.2}, fill = .28, reach = 26, lens = .28, samples = 28, exposure = 1, vignette = .55, grain = .02, glow = 0} = {}) {
  const W = 1920, H = 1080, R = new THREE.WebGLRenderer({canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance'});
  R.setPixelRatio(1); R.setSize(W, H, false); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.toneMapping = THREE.NoToneMapping;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(fov, W / H, .5, 300);
  scene.background = new THREE.Color(ground); const pm = new THREE.PMREMGenerator(R); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = fill;
  const L = new THREE.DirectionalLight(key.color, key.power); L.castShadow = true; L.shadow.mapSize.set(2048, 2048); Object.assign(L.shadow.camera, {left: -reach, right: reach, top: reach, bottom: -reach, near: 1, far: 120}); L.shadow.bias = -.0006; L.shadow.normalBias = .03; scene.add(L, L.target);
  const opt = {type: THREE.HalfFloatType, minFilter: THREE.LinearFilter}, one = new THREE.WebGLRenderTarget(W, H, opt), sum = new THREE.WebGLRenderTarget(W, H, {...opt, type: THREE.FloatType, depthBuffer: false});
  const flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), qs = new THREE.Scene(); qs.add(quad); quad.frustumCulled = false;
  const vs = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const add = new THREE.ShaderMaterial({vertexShader: vs, fragmentShader: 'varying vec2 u;uniform sampler2D m;uniform float k;void main(){gl_FragColor=vec4(texture2D(m,u).rgb*k,1.);}', uniforms: {m: {value: one.texture}, k: {value: 1 / samples}}, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, depthTest: false, depthWrite: false});
  const end = new THREE.ShaderMaterial({vertexShader: vs, depthTest: false, depthWrite: false, uniforms: {m: {value: sum.texture}, s: {value: 0}, e: {value: exposure}, v: {value: vignette}, g: {value: grain}, b: {value: glow}}, fragmentShader: `varying vec2 u;uniform sampler2D m;uniform float s,e,v,g,b;
float h(vec2 p){p=fract(p*vec2(123.34,456.21)+s);p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){vec3 c=texture2D(m,u).rgb*e;if(b>0.){vec3 w=vec3(0.);float a=h(gl_FragCoord.xy)*6.28;for(int i=0;i<72;i++){float d=pow((float(i)+.5)/72.,1.7)*.16;a+=2.39996;w+=min(texture2D(m,u+vec2(cos(a)*.5625,sin(a))*d).rgb,vec3(6.))*exp(-d*17.);}c+=w*e*b/72.;}vec2 q=(u-.5)*vec2(1.25,1.);c*=1.-v*smoothstep(.22,.85,length(q));
c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));c+=(h(gl_FragCoord.xy*.71)-.5)*g;gl_FragColor=vec4(c,1.);}`});
  const r = rng(11), J = Array.from({length: samples}, (_, i) => { const a = i * 2.39996, d = Math.sqrt((i + .5) / samples), b = r() * 6.283, q = Math.sqrt(r()); return {l: [Math.cos(a) * d, Math.sin(a) * d], k: [Math.cos(b) * q, Math.sin(b) * q], p: [r() - .5, r() - .5]}; });
  const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), F = new THREE.Vector3(), P = new THREE.Vector3();
  // eye and look are [x,y,z]; everything at the look point stays sharp.
  const shoot = (eye, look, frame = 0, open = lens) => {
    P.set(...eye); F.set(...look); cam.position.copy(P); cam.lookAt(F); cam.updateMatrixWorld(); cam.matrixWorld.extractBasis(X, Y, Z);
    R.setRenderTarget(sum); R.setClearColor(0, 1); R.clear();
    for (const j of J) {
      cam.position.copy(P).addScaledVector(X, j.l[0] * open).addScaledVector(Y, j.l[1] * open); cam.lookAt(F); cam.setViewOffset(W, H, j.p[0], j.p[1], W, H);
      L.position.set(key.pos[0] + j.k[0] * key.size + look[0], key.pos[1], key.pos[2] + j.k[1] * key.size + look[2]); L.target.position.set(look[0], 0, look[2]);
      R.setRenderTarget(one); R.clear(); R.render(scene, cam);
      quad.material = add; R.autoClear = false; R.setRenderTarget(sum); R.render(qs, flat); R.autoClear = true;
    }
    end.uniforms.s.value = (Math.floor(frame / 3) * .137) % 1; quad.material = end; R.setRenderTarget(null); R.render(qs, flat);
  };
  return {scene, cam, R, shoot, ready: () => R.compileAsync(scene, cam)};
}
