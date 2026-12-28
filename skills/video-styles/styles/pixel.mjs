// Pixel game quest: a 192 x 108 pixel view (x 36 to 228, y 20 to 128) drawn 10 times larger. Moves jump by whole pixels (steps).
import {build, face, rng} from '../kit/film.mjs';
export const C = {sky: '#17132b', far: '#241d42', mid: '#33295a', ground: '#3d2f4f', top: '#6b4f7d', ink: '#0d0a1a', white: '#fff4dc', gold: '#ffcc4a', red: '#f2545b', green: '#5fd38d', blue: '#58a6ff', wood: '#8a5a3c', woodD: '#5e3b2a'};
export const style = {ground: C.sky, fonts: ['PixelifySans.ttf'], css: face('Pixelify Sans', 'PixelifySans.ttf') + 'text{font-family:"Pixelify Sans";font-variant-ligatures:none}#root svg{shape-rendering:crispEdges}'};
const R = rng(5);
export const px = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
// A sprite is rows of letters; the palette turns each letter into a colour, "." is empty.
export const sprite = (rows, pal, x = 0, y = 0) => rows.map((r, j) => [...r.matchAll(/([^.])\1*/g)].map(m => px(x + m.index, y + j, m[0].length, 1, pal[m[1]])).join('')).join('');
const BODY = ['...hhhhhh...', '..hhhhhhhh..', '..hffffffh..', '..ffeffeff..', '..ffffffff..', '...ffmmff...', '..ssssssss..', '.ssssssssss.', '.fssssssssf.', '.fssssssssf.', '..ssssssss..', '..pppppppp..', '..ppp..ppp..', '..ppp..ppp..', '..kkk..kkk..'];
const LOOK = [['#3a2415', '#c98f63', '#4f86c6'], ['#15100c', '#8d5a3a', '#d1584f'], ['#7a3b1c', '#e0ac7e', '#5fae74'], ['#1c1412', '#a86d47', '#c98be0'], ['#5b4a3a', '#d39a6c', '#e39a4a']];
export const hero = (id, x, y, [h, f, s] = LOOK[0], apron) => `<g transform="translate(${x} ${y})"><g id="@${id}">${sprite(BODY, {h, f, s, e: C.ink, m: '#7a3b30', p: '#2c3350', k: C.ink})}${apron ? px(3, 7, 6, 5, apron) : ''}</g></g>`;
const TICKET = ['wwwwwwww', 'wkkkkkkw', 'wwwwwwww', 'wkkkkwww', 'wwwwwwww', 'wrrrrrww', 'wrrrrrrw', 'wrrrrrww', 'wwwwwwww', 'w.ww.ww.'], CUP = ['.s..s...', '..s..s..', 'wwwwwww.', 'wbbbbbww', 'wwwwww.w', 'wwwwwwww', '.wwwww..'], HEART = ['.rr.rr.', 'rrrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'];
const tk = (id, x, y) => `<g transform="translate(${x} ${y})"><g id="@${id}">${sprite(TICKET, {w: C.white, k: '#9a8f86', r: C.red})}</g></g>`;
export const text = (x, y, s, t, c = C.white, a = 'middle') => `<text x="${x}" y="${y}" font-size="${s}" fill="${c}" text-anchor="${a}">${t}</text>`;
export const panel = (x, y, w, h, edge = C.white) => px(x + 1, y, w - 2, h, edge) + px(x, y + 1, w, h - 2, edge) + px(x + 1, y + 1, w - 2, h - 2, C.ink);
export const walk = (s, id, t, dx, d = .5) => { const n = Math.max(2, Math.abs(Math.round(dx / 2))); s.to(id, t, {x: `+=${dx}`}, d, `steps(${n})`); s.js += `tl.to(${s.q(id)},{y:-1,duration:.09,repeat:${Math.floor(d / .09 / 2) * 2 - 1},yoyo:true,ease:"steps(1)"},${t});\n`; };
export const blink = (s, id, t) => { s.js += `tl.set(${s.q(id)},{opacity:1},${t});`; };

export const demo = s => {
  let sky = px(0, 0, 240, 135, C.sky), G = 104; for (let i = 0; i < 46; i++) sky += px((R() * 240) | 0, (R() * 62) | 0, 1, 1, R() > .7 ? C.white : '#6c5f9c');
  sky += sprite(['..mmmm..', '.mmmmmm.', 'mmmmmddm', 'mmmmmdmm', 'mdmmmmmm', 'mmmmmmmm', '.mmmmmm.', '..mmmm..'], {m: '#ffe9b0', d: '#e3c787'}, 141, 25);
  const city = (seed, base, c, lit) => { const q = rng(seed); let g = '', x = -4; while (x < 244) { const w = 12 + (q() * 14 | 0), h = 14 + (q() * 26 | 0); g += px(x, base - h, w, h, c); for (let a = x + 2; a < x + w - 2; a += 4) for (let b = base - h + 3; b < base - 3; b += 5) if (q() > .62) g += px(a, b, 1, 2, lit); x += w + (q() * 5 | 0); } return g; };
  const LX = [128, 108, 88, 68, 48], Y = G - 15;
  s.add(`<g transform="scale(10) translate(-36 -20)">${sky}${city(9, G, C.far, '#5a4a86')}${city(21, G, C.mid, C.gold)}
${px(142, 52, 98, 52, '#4a3350')}${px(142, 50, 98, 3, C.woodD)}${Array.from({length: 10}, (_, i) => px(142 + i * 10, 53, 5, 7, C.red) + px(147 + i * 10, 53, 5, 7, C.white)).join('')}${px(150, 64, 84, 40, '#2b1d33')}
${px(0, G, 240, 31, C.ground)}${px(0, G, 240, 2, C.top)}${Array.from({length: 40}, () => px((R() * 240) | 0, G + 4 + (R() * 25 | 0), 3, 1, '#52406a')).join('')}
${px(150, 97, 84, 7, '#4d3348')}<g transform="translate(-2 -7)">${px(208, 80, 18, 24, '#8f9bb3')}${px(210, 82, 14, 8, C.ink)}${px(212, 84, 3, 2, C.red)}${px(217, 84, 5, 2, C.green)}${px(210, 100, 14, 2, '#5b6680')}</g><g id="@steam">${sprite(CUP, {w: C.white, b: C.wood, s: '#cfc4e6'}, 211, 85)}</g>
${hero('bar', 158, Y - 7, ['#2a1a10', '#b57a50', '#f4efe0'], C.green)}${hero('cook', 192, Y - 7, ['#c2562f', '#e6b58a', '#f4efe0'], C.blue)}
${px(148, 94, 34, 10, C.wood)}${px(146, 92, 38, 3, '#b27a50')}${px(152, 95, 1, 7, C.woodD)}${px(164, 95, 1, 7, C.woodD)}${px(176, 95, 1, 7, C.woodD)}
${LX.map((x, i) => hero('c' + i, x, Y, LOOK[i])).join('')}
${LX.slice(1).map((x, i) => `<g id="@b${i}">${px(x + 5, Y - 9, 2, 5, C.gold)}${px(x + 5, Y - 3, 2, 2, C.gold)}</g>`).join('')}
<g id="@ask">${panel(121, 70, 18, 14)}${px(127, 84, 3, 2, C.white)}${sprite(CUP, {w: C.white, b: C.wood, s: '#cfc4e6'}, 126, 74)}</g>
<g id="@got">${panel(141, 62, 46, 15, C.green)}${px(162, 77, 3, 2, C.green)}${text(164, 73, 11, 'got it!', C.green)}</g>
<g id="@slots">${[0, 1, 2, 3].map(i => panel(154 + i * 16, 33, 14, 15, C.gold)).join('')}</g>
<g id="@item">${panel(64, 44, 72, 26, C.gold)}${sprite(TICKET, {w: C.white, k: '#9a8f86', r: C.red}, 70, 52)}${text(106, 55, 9, 'new item', C.gold)}${text(106, 66, 11, 'ticket')}</g>
${[0, 1, 2, 3].map(i => tk('k' + i, 160, 80)).join('')}
${panel(40, 24, 92, 15)}${text(46, 35, 10, '<tspan id="@l1">1: the stuck line</tspan>', C.white, 'start')}${text(46, 35, 10, '<tspan id="@l2">2: the fix</tspan>', C.white, 'start')}${[0, 1, 2].map(i => sprite(HEART, {r: '#4b3a5e'}, 197 + i * 9, 24) + `<g id="@h${i}">${sprite(HEART, {r: C.red}, 197 + i * 9, 24)}</g>`).join('')}
<g id="@stop">${panel(44, 48, 94, 19, C.red)}${text(91, 62, 13, 'line stopped', C.red)}</g>
<g id="@win">${panel(42, 42, 96, 42, C.gold)}${text(90, 54, 9, 'new word', C.gold)}${text(90, 77, 29, 'queue')}</g>
<g id="@wipe">${Array.from({length: 9}, (_, j) => Array.from({length: 16}, (_, i) => `<rect class="w" x="${i * 15}" y="${j * 15}" width="15" height="15" fill="${C.ink}"/>`).join('')).join('')}</g></g>`);
  const take = s.at('takes the'), make = s.at('makes it'), fix = s.at('The fix'), wr = s.at('write a'), got = s.at('say got'), nx = s.at('serve the'), wait = s.at('The tickets'), word = s.at('called a queue');
  const on = (id, t) => s.js += `tl.set(${s.q(id)},{opacity:1},${t});\n`, off = (id, t) => s.js += `tl.set(${s.q(id)},{opacity:0},${t});\n`;
  s.js += `gsap.set(${s.q(['steam', 'cook', 'b0', 'b1', 'b2', 'b3', 'ask', 'got', 'slots', 'item', 'k0', 'k1', 'k2', 'k3', 'l2', 'stop', 'win'])},{opacity:0});tl.to("#${s.key}-wipe .w",{opacity:0,duration:.01,stagger:{each:.05,grid:[9,16],axis:"x"}},.1);\n`;
  s.fx('sparkle', .2, .2); on('ask', take); s.fx('pop', take, .35); off('ask', make);
  walk(s, 'bar', make - .1, 32, .5); on('steam', make + .4); s.fx('click', make + .4, .3);
  [0, 1, 2, 3].forEach(i => { on('b' + i, make + .3 + i * .12); s.fx('pop', make + .3 + i * .12, .2, .8); }); off('h2', make + .5); off('h1', make + .9); on('stop', make + .55); s.fx('error', make + .55, .3);
  off(['stop', 'b0', 'b1', 'b2', 'b3', 'l1', 'steam'], fix); on(['l2', 'cook'], fix); walk(s, 'bar', fix, -32, .45);
  on('item', wr - .1); s.fx('chime', wr - .1, .3); off('item', got - .12); on('slots', got - .1); on('got', got + .15); s.fx('ping', got + .15, .25); off('got', nx + .5);
  const beat = [got + .2, nx + .1, nx + .75, wait + .1];
  beat.forEach((t, i) => { on('k' + i, t); s.to('k' + i, t, {x: -3 + i * 16, y: -44}, .4, 'steps(12)').fx('click-soft', t, .5, 1 + i * .12);
    s.to('c' + i, t + .1, {y: 14}, .16, 'steps(4)'); walk2(s, 'c' + i, t + .26, 250 - LX[i], .95); for (let j = i + 1; j < 5; j++) walkTo(s, 'c' + j, t + .2, 20 * (i + 1), .4); });
  on('win', word - .05); s.fx('sparkle', word - .05, .3).fx('impact-bass-1', word, .2); on('h1', word + .3); on('h2', word + .5);
  const e = s.at('queue.', true) + .15; s.to('k0', e, {x: 40, y: 2}, .35, 'steps(10)'); off('k0', e + .36); on('steam', e + .4); s.fx('click', e + .4, .3); [1, 2, 3].forEach(i => s.to('k' + i, e + .3, {x: -3 + (i - 1) * 16}, .3, 'steps(8)'));
};
const walkTo = (s, id, t, x, d) => s.to(id, t, {x}, d, `steps(${Math.round(10)})`), walk2 = (s, id, t, x, d) => s.to(id, t, {x}, d, `steps(${Math.round(x / 3)})`);
if (process.argv[1] === import.meta.filename) build(process.argv[2], style, {queue: demo});
