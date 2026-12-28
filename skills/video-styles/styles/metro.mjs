// Night metro map: thick lines with 45-degree bends, stations, and trains to follow. One line colour = one job.
import {build, face} from '../kit/film.mjs';
export const C = {bg: '#0f1418', land: '#151c22', river: '#12283a', white: '#f4f1ea', dim: '#5d6b76', red: '#ef4b3f', green: '#2fb673', amber: '#ffbe3d', faint: '#25313a'};
export const style = {ground: C.bg, fonts: ['Overpass.ttf'], css: face('Overpass', 'Overpass.ttf') + 'text{font-family:"Overpass";font-weight:800}'};
export const city = () => `<rect width="1920" height="1080" fill="${C.bg}"/>${[[90, 90, 420, 230], [600, 60, 300, 180], [1330, 420, 260, 150], [180, 690, 380, 260], [1690, 80, 260, 320], [1180, 850, 420, 190], [980, 60, 210, 90]].map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="26" fill="${C.land}"/>`).join('')}<path d="M-40 1010 H420 L700 730 V640 L1010 330 H1420 L1800 -50" fill="none" stroke="${C.river}" stroke-width="84" stroke-linejoin="round"/><path d="M-20 130 H260 L560 430 V1100 M1960 930 H1500 L1240 1110 M1180 -20 V120 L1420 360 H1960" fill="none" stroke="${C.faint}" stroke-width="12" stroke-linejoin="round"/>`;
export const track = (id, d, c, w = 26) => `<path id="@${id}" class="dr" pathLength="1" d="${d}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/>`;
export const station = (id, x, y, name, {dy = -64, a = 'middle', s = 50, dx = 0} = {}) => `<g transform="translate(${x} ${y})"><g id="@${id}"><circle r="30" fill="${C.bg}" stroke="${C.white}" stroke-width="12"/><text x="${dx}" y="${dy}" font-size="${s}" fill="${C.white}" text-anchor="${a}">${name}</text></g></g>`;
export const train = (id, c = C.white, icon = 'person') => `<g id="@${id}"><rect x="-44" y="-29" width="88" height="58" rx="20" fill="${c}" stroke="${C.bg}" stroke-width="7"/>${icon === 'person' ? `<circle cy="-7" r="8.5" fill="${C.bg}"/><path d="M-15 17 Q0 -4 15 17 Z" fill="${C.bg}"/>` : `<path d="M-13 -13 H11 L8 14 H-10 Z M11 -7 q13 1 0 14" fill="none" stroke="${C.bg}" stroke-width="5.5" stroke-linejoin="round"/>`}</g>`;
// Drives a train through corner points at a steady speed; returns the arrival time.
export const drive = (s, id, t, pts, speed = 1100) => { for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], d = Math.hypot(b[0] - a[0], b[1] - a[1]) / speed; s.to(id, t, {x: b[0], y: b[1]}, +d.toFixed(3), pts.length === 2 ? 'power2.inOut' : i === 1 ? 'power1.in' : i === pts.length - 1 ? 'power1.out' : 'none'); t += d; } return t; };

export const demo = s => {
  const Y = 480, O = [700, Y], X = [560, 450, 340, 230], Q = [1420, 1310, 1200, 1090];
  s.add(`<g id="@cam">${city()}${track('main', `M-100 ${Y} H700`, C.red)}${track('old', `M700 ${Y} H1300`, C.red)}
${track('exit', `M700 ${Y} L930 250 H2050`, C.green)}${track('branch', `M700 ${Y} L950 730 H1640`, C.amber)}
<g id="@plat"><rect x="1020" y="684" width="472" height="92" rx="46" fill="${C.bg}" stroke="${C.white}" stroke-width="10"/><path d="M1050 730 H1462" stroke="${C.amber}" stroke-width="8" stroke-dasharray="2 22" stroke-linecap="round"/></g>
${station('order', ...O, 'order', {dy: -56, dx: -24, a: 'end'})}<g id="@mk">${station('make', 1300, Y, 'make coffee', {dy: -80})}<g transform="translate(1300 ${Y})"><circle id="@ring" class="dr" pathLength="1" r="52" stroke="${C.amber}" stroke-width="11" transform="rotate(-90)"/></g></g>
${[0, 1, 2, 3].map(i => train('k' + i, C.amber, 'cup')).join('')}${[0, 1, 2, 3, 4].map(i => train('p' + i)).join('')}
<g id="@stop"><rect x="110" y="590" width="470" height="112" rx="56" fill="${C.red}"/><text x="345" y="668" font-size="62" fill="${C.white}" text-anchor="middle">line stopped</text></g>
<g id="@got"><rect x="945" y="120" width="250" height="96" rx="48" fill="${C.green}"/><text x="1070" y="187" font-size="56" fill="${C.bg}" text-anchor="middle">got it</text></g>
<text id="@word" x="1256" y="935" font-size="170" fill="${C.amber}" text-anchor="middle">queue</text>
<g id="@tick"><rect x="640" y="742" width="230" height="76" rx="38" fill="${C.bg}" stroke="${C.amber}" stroke-width="6"/><text x="755" y="796" font-size="46" fill="${C.amber}" text-anchor="middle">ticket</text></g></g>`);
  const one = s.at('One person'), take = s.at('takes the'), make = s.at('makes it'), fix = s.at('The fix'), wr = s.at('write a'), got = s.at('say got'), nx = s.at('serve the'), wait = s.at('The tickets'), word = s.at('called a queue'), end = s.at('queue.', true);
  s.js += `gsap.set(${s.q(['p0', 'p1', 'p2', 'p3', 'p4'])},{x:-140,y:${Y}});gsap.set(${s.q(['k0', 'k1', 'k2', 'k3'])},{x:${O[0]},y:${Y},opacity:0});\n`;
  s.cam(0, 760, Y, 1.22).draw('main', 0, .55).draw('old', .4, .45).pop('order', .4).pop('make', .75).fx('whoosh', .1, .25);
  drive(s, 'p0', .8, [[-140, Y], O], 900); X.forEach((x, i) => drive(s, 'p' + (i + 1), 1.05 + i * .22, [[-140, Y], [x, Y]], 750));
  s.cam(one - .2, 800, Y + 20, 1.18, .9).fx('click-soft', take, .4);
  const a = drive(s, 'p0', take + .25, [O, [1300, Y]], 950); s.draw('ring', Math.max(a, make), 1.3).fx('click-soft', make, .4);
  s.pop('stop', make + .35, .3).fx('error', make + .35, .3); s.js += `tl.to(${s.q(['p1', 'p2', 'p3', 'p4'])},{y:"+=5",duration:.06,yoyo:true,repeat:7},${make + .35});\n`;
  // the fix: a green way out for people, an amber way down for tickets
  s.out(['stop', 'p0', 'ring'], fix - .1, .25).cam(fix - .1, 960, 540, 1, .8).to('old', fix, {opacity: 0}, .3).to('mk', fix, {x: 340, y: 250}, .7).draw('exit', fix + .15, .6).draw('branch', fix + .15, .6).fx('whoosh', fix + .1, .35);
  const out = [O, [930, 250], [2080, 250]], beat = [wr - .05, nx - .2, nx + .4, wait - .1];
  beat.forEach((t, i) => { s.js += `tl.set(${s.q('k' + i)},{opacity:1},${t + .3});\n`; drive(s, 'p' + (i + 1), t, [[i ? 560 : X[0], Y], O], 700);
    drive(s, 'p' + (i + 1), t + .4, out, 1500); drive(s, 'k' + i, t + .4, [O, [950, 730], [Q[i], 730]], 1100); s.fx('click-soft', t + .3, .45, 1 + i * .1);
    for (let j = i + 2; j < 5; j++) s.to('p' + j, t + .25, {x: X[j - 1] + 110 * (i + 1)}, .3); });
  s.pop('tick', wr + .15, .3).pop('got', got, .3).fx('ping', got, .25).out('got', wait).out('tick', wait);
  s.from('plat', wait - .1, {opacity: 0, scaleX: .2, transformOrigin: '50% 50%'}, .45); s.from('word', word, {opacity: 0, y: -50}, .3, 'back.out(2)').fx('impact-bass-1', word, .28);
  const e = end + .15; drive(s, 'k0', e, [[Q[0], 730], [1640, 730]], 700); s.js += `tl.fromTo(${s.q('ring')},{strokeDashoffset:1,opacity:0},{strokeDashoffset:0,opacity:1,duration:1.1,ease:"none",immediateRender:false},${e + .4});\n`; [1, 2, 3].forEach(i => s.to('k' + i, e + .2, {x: Q[i - 1]}, .4)); s.fx('click-soft', e + .35, .4);
};
if (process.argv[1] === import.meta.filename) build(process.argv[2], style, {queue: demo});
