// Detective board: photos, cards and red string on a dark cork wall, seen by a moving camera.
import {build, face, rng} from '../kit/film.mjs';
export const C = {wall: '#1f1610', cork: '#2b1e15', paper: '#eadfc6', card: '#d9c9a4', ink: '#241a12', string: '#d63a2f', mark: '#e0483b', ok: '#3f8f5b', brass: '#e8b84a'};
export const style = {ground: C.wall, fonts: ['SpecialElite.ttf', 'PermanentMarker.ttf'],
  css: face('Special Elite', 'SpecialElite.ttf') + face('Permanent Marker', 'PermanentMarker.ttf') + '.t{font-family:"Special Elite"}.m{font-family:"Permanent Marker"}'};
const R = rng(11);
export const typed = (x, y, s, t, c = C.ink) => `<text class="t" x="${x}" y="${y}" font-size="${s}" fill="${c}" text-anchor="middle">${t}</text>`;
export const marker = (x, y, s, t, c = C.mark) => `<text class="m" x="${x}" y="${y}" font-size="${s}" fill="${c}" text-anchor="middle">${t}</text>`;
export const wall = () => `<rect x="-900" y="-700" width="4200" height="2800" fill="${C.cork}"/>` + Array.from({length: 900}, () => `<circle cx="${(-900 + R() * 4200) | 0}" cy="${(-700 + R() * 2800) | 0}" r="${(1.5 + R() * 4).toFixed(1)}" fill="${R() > .5 ? '#4a3524' : '#1a110b'}"/>`).join('');
export const lamp = `<defs><filter id="@press" x="0" y="0" width="1" height="1"><feColorMatrix type="matrix" values=".34 .62 .12 0 0 .31 .58 .11 0 0 .25 .48 .09 0 0 0 0 0 1 0" result="g"/><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/><feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1.5 0 0 0 -.62"/><feComposite in2="g" operator="in" result="n"/><feMerge><feMergeNode in="g"/><feMergeNode in="n"/></feMerge></filter><pattern id="@dots" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><circle cx="3.5" cy="3.5" r="1.7" fill="#16110b" opacity=".34"/></pattern><radialGradient id="@lamp" cx="50%" cy="42%" r="68%"><stop offset="0" stop-color="#ffcf8a" stop-opacity=".16"/><stop offset=".5" stop-color="#000" stop-opacity=".06"/><stop offset="1" stop-color="#000" stop-opacity=".78"/></radialGradient></defs><rect width="1920" height="1080" fill="url(#@lamp)"/>`;
export const pin = (id, x, y) => `<g id="@${id}"><ellipse cx="${x + 7}" cy="${y + 12}" rx="13" ry="8" fill="#000" opacity=".4"/><circle cx="${x}" cy="${y}" r="13" fill="#b3261c"/><circle cx="${x - 4}" cy="${y - 5}" r="4.5" fill="#ff9d8f"/></g>`;
// A paper thing at x,y (its centre), tilted; it lands with s.pinUp().
export const paper = (id, x, y, w, h, tilt, inner, fill = C.paper) => `<g transform="translate(${x} ${y}) rotate(${tilt})"><g id="@${id}"><rect x="${-w / 2 + 9}" y="${-h / 2 + 13}" width="${w}" height="${h}" fill="#000" opacity=".42"/><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="3" fill="${fill}"/>${inner}</g></g>`;
export const photo = (id, x, y, w, h, tilt, scene, label) => paper(id, x, y, w, h, tilt, `<svg x="${-w / 2 + 20}" y="${-h / 2 + 20}" width="${w - 40}" height="${h - 100}" viewBox="0 0 ${w - 40} ${h - 100}"><g filter="url(#@press)"><rect width="100%" height="100%" fill="#b0ab9a"/><rect width="100%" height="38%" fill="#cbc6b4"/>${scene}</g><rect width="100%" height="100%" fill="url(#@dots)"/></svg>${typed(0, h / 2 - 28, 36, label)}`);
export const person = (x, y, k, shirt, hair, mouth = 'M-9 14 H9') => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-62 130 Q-58 66 -20 54 L20 54 Q58 66 62 130 Z" fill="${shirt}"/><path d="M-14 24 H14 V56 L0 72 L-14 56 Z" fill="#8a5f3f"/><path d="M-31 -8 Q-31 -42 0 -42 Q31 -42 31 -8 Q30 24 14 36 Q0 44 -14 36 Q-30 24 -31 -8 Z" fill="#c69468"/><path d="M4 -42 Q31 -40 31 -8 Q30 24 14 36 Q6 41 0 41 Q16 14 10 -14 Z" fill="#6f4a30" opacity=".6"/><path d="M-36 2 Q-44 -52 2 -54 Q44 -50 36 4 Q32 -20 18 -26 Q-14 -22 -26 -28 Q-34 -16 -36 2 Z" fill="${hair}"/><path d="M-22 -9 Q-14 -14 -6 -9 M7 -9 Q15 -14 23 -9" stroke="#1b1410" stroke-width="4" fill="none"/><ellipse cx="-14" cy="-1" rx="6" ry="4" fill="#1b1410"/><ellipse cx="15" cy="-1" rx="6" ry="4" fill="#1b1410"/><path d="M1 0 L-4 13 H4" stroke="#4d301d" stroke-width="3.4" fill="none"/><path d="${mouth}" transform="translate(0 10) scale(.8)" stroke="#2c1810" stroke-width="5" fill="none" stroke-linecap="round"/></g>`;
export const string = (id, x1, y1, x2, y2, sag = 26) => { const d = `M${x1} ${y1} Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + sag} ${x2} ${y2}`; return `<path id="@${id}s" class="dr" pathLength="1" d="${d}" transform="translate(5 12)" stroke="#000" stroke-opacity=".4" stroke-width="7"/><path id="@${id}" class="dr" pathLength="1" d="${d}" stroke="${C.string}" stroke-width="6"/>`; };
export const land = (s, id, t, pinId) => { s.from(id, t, {opacity: 0, scale: 1.35, rotation: 7, transformOrigin: '50% 50%'}, .28, 'power3.in').fx('click-soft', t + .22, .5); if (pinId) s.from(pinId, t + .2, {opacity: 0, y: -46}, .14, 'power2.in'); };
export const tie = (s, id, t, d = .5) => s.draw(id, t, d).draw(id + 's', t, d).fx('whoosh-short', t, .14, 1.2);
const cup = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-30 -24 H30 L24 34 H-24 Z" fill="#efe6d2" stroke="${C.ink}" stroke-width="5"/><path d="M30 -12 q24 2 2 30" fill="none" stroke="${C.ink}" stroke-width="6"/><path d="M-10 -38 q8 -10 0 -20 M10 -38 q8 -10 0 -20" stroke="${C.ink}" stroke-width="4" fill="none"/></g>`;
const ticket = (id, x, y, tilt) => paper(id, x, y, 150, 190, tilt, `<path d="M-52 -58 H52 M-52 -28 H30" stroke="${C.ink}" stroke-width="6" opacity=".55"/>${cup(0, 34, .95)}`);

export const demo = s => {
  s.add(`<g id="@cam">${wall()}
${photo('line', 420, 420, 560, 440, -3, [0, 1, 2, 3, 4].map(i => person(68 + i * 97, 190 + (i % 2) * 8, 1.15, ['#7a5a3c', '#4f6b73', '#8b4a3b', '#5b6b45', '#6b5876'][i], ['#1b1410', '#3a2415', '#15100c', '#2a1a10', '#4a2d18'][i], 'M-10 18 Q0 8 10 18')).join(''), 'the line, 8:58')}
${paper('q', 420, 92, 610, 106, 1.5, marker(0, 20, 52, 'why did it stop?', C.ink), C.card)}
${photo('one', 1060, 400, 380, 460, 2, person(170, 170, 2, '#33594a', '#1b1410'), 'one person')}
${paper('take', 1580, 240, 400, 170, 3, typed(-34, 14, 40, 'takes orders') + `<path d="M130 -34 h44 v50 h-24 l-14 16 v-16 h-6 z" fill="${C.ink}"/>`, C.card)}
${paper('make', 1580, 560, 400, 170, -2, typed(-34, 14, 40, 'makes coffee') + cup(150, 6, .8), C.card)}
${paper('fix', 400, 1010, 330, 400, -4, typed(0, -128, 46, 'TICKET') + `<path d="M-120 -100 H120" stroke="${C.ink}" stroke-width="4" stroke-dasharray="12 9"/>${cup(0, 26, 1.7)}${typed(0, 150, 38, '1 coffee')}`)}
<g transform="translate(450 1130) rotate(-13)"><g id="@stamp"><rect x="-150" y="-54" width="300" height="108" rx="10" fill="${C.paper}" stroke="${C.ok}" stroke-width="10"/>${marker(0, 24, 70, 'GOT IT', C.ok)}</g></g>
${photo('next', 960, 1010, 380, 420, 3, person(170, 160, 1.9, '#8b4a3b', '#3a2415', 'M-13 10 Q0 24 13 10'), 'next, please')}
${string('wire', 1240, 880, 2160, 880, 40)}
${[0, 1, 2, 3].map(i => ticket('k' + i, 1360 + i * 215, 1000, [-4, 3, -2, 5][i])).join('')}
${marker(1690, 1260, 170, '<tspan id="@word">QUEUE</tspan>', C.brass)}<path id="@under" class="dr" pathLength="1" d="M1370 1302 Q1690 1270 2010 1306" stroke="${C.brass}" stroke-width="12" stroke-linecap="round"/>
<path id="@ring" class="dr" pathLength="1" d="M900 260 C1000 130 1260 170 1270 390 C1280 640 1060 690 930 620 C800 540 830 300 960 220" stroke="${C.mark}" stroke-width="13" stroke-linecap="round"/>
${string('s1', 420, 222, 1060, 192)}${string('s2', 1060, 192, 1580, 170)}${string('s3', 1060, 192, 1580, 488)}${string('s4', 400, 830, 960, 818)}${string('s5', 960, 818, 1240, 880, 10)}
${pin('p1', 420, 222)}${pin('p2', 1060, 192)}${pin('p3', 1580, 170)}${pin('p4', 1580, 488)}${pin('p5', 400, 830)}${pin('p6', 960, 818)}${pin('p7', 1240, 880)}${pin('p8', 2160, 880)}</g>${lamp}`);
  const one = s.at('One person'), too = s.at('makes it'), fix = s.at('The fix'), got = s.at('say got it'), nx = s.at('serve the'), wait = s.at('The tickets'), word = s.at('called a queue');
  s.cam(0, 420, 400, 1.75).cam(.1, 420, 380, 1.6, 2, 'sine.out');
  land(s, 'line', .15, 'p1'); land(s, 'q', s.at('stop?') - .3);
  s.cam(one - .35, 1130, 390, 1.32, .8); tie(s, 's1', one - .3, .4); land(s, 'one', one - .05, 'p2');
  tie(s, 's2', s.at('takes the') - .1, .3); land(s, 'take', s.at('takes the') + .1, 'p3');
  tie(s, 's3', too - .1, .3); land(s, 'make', too + .1, 'p4'); s.draw('ring', s.at('it too') + .1, .5).fx('whoosh-short', s.at('it too') + .1, .3, .8);
  s.cam(fix - .45, 660, 1000, 1.4, .8); land(s, 'fix', fix + .1, 'p5');
  s.from('stamp', got, {opacity: 0, scale: 2.1, transformOrigin: '50% 50%'}, .16, 'power3.in').fx('impact-bass-1', got + .12, .3, 1.3);
  tie(s, 's4', nx - .15, .3); land(s, 'next', nx, 'p6');
  s.cam(wait - .45, 1680, 1050, 1.4, .8); tie(s, 's5', wait - .5, .3); tie(s, 'wire', wait - .2, .4); s.fade('p7', wait - .5, .1).fade('p8', wait + .1, .1);
  [0, 1, 2, 3].forEach(i => { land(s, 'k' + i, wait - .15 + i * .3); });
  s.from('word', word, {opacity: 0}, .12, 'none').draw('under', word + .35, .35).fx('impact-bass-1', word, .25);
  s.cam(s.at('queue.', true) + .15, 1160, 685, .8, 1.2);
};
if (process.argv[1] === import.meta.filename) build(process.argv[2], style, {queue: demo});
