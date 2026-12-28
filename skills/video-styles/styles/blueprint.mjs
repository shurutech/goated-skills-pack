// Living blueprint: a machine in white lines on navy that opens up and runs. Line = part, amber = the thing
// that travels, red = stuck, green = working.
import {build, face} from '../kit/film.mjs';
export const C = {bg: '#0c2744', fill: '#123556', grid: '#1a3f63', line: '#dcebff', dim: '#86aacf', go: '#ffc44d', bad: '#ff6f61', ok: '#7fe0b0'};
export const style = {ground: C.bg, fonts: ['ShareTechMono.ttf', 'SairaCondensed.ttf'],
  css: face('Share Tech Mono', 'ShareTechMono.ttf') + face('Saira Condensed', 'SairaCondensed.ttf') + 'text{font-family:"Share Tech Mono"}.b{font-family:"Saira Condensed";font-weight:600}'};
const L = (w = 5, c = C.line) => `stroke="${c}" stroke-width="${w}" fill="none" stroke-linejoin="round" stroke-linecap="round"`;
export const sheet = () => { let g = ''; for (let x = 0; x <= 1920; x += 40) g += `<path d="M${x} 0 V1080" stroke="${C.grid}" stroke-width="${x % 200 ? 1 : 2.5}"/>`; for (let y = 0; y <= 1080; y += 40) g += `<path d="M0 ${y} H1920" stroke="${C.grid}" stroke-width="${y % 200 ? 1 : 2.5}"/>`; return `<rect width="1920" height="1080" fill="${C.bg}"/>${g}<rect x="28" y="28" width="1864" height="1024" ${L(3, C.dim)}/>`; };
export const label = (x, y, t, s = 40, c = C.line, a = 'middle') => `<text x="${x}" y="${y}" font-size="${s}" fill="${c}" text-anchor="${a}">${t}</text>`;
export const gear = (id, x, y, r, teeth = 12, c = C.line) => { let d = ''; const k = 2 * Math.PI / teeth; for (let i = 0; i < teeth; i++) for (const [f, q] of [[0, r], [.12, r * 1.17], [.42, r * 1.17], [.54, r]]) { const a = (i + f) * k; d += `${d ? 'L' : 'M'}${(q * Math.cos(a)).toFixed(1)} ${(q * Math.sin(a)).toFixed(1)}`; } return `<g transform="translate(${x} ${y})"><g id="@${id}"><path d="${d}Z" ${L(5, c)} style="fill:${C.fill}"/><circle r="${r * .62}" ${L(3, C.dim)}/><circle r="${r * .2}" ${L(5, c)}/>${[0, 1, 2, 3].map(i => `<path d="M0 ${-r * .24} V${-r * .58}" transform="rotate(${i * 90})" ${L(5, c)}/>`).join('')}</g></g>`; };
export const spin = (s, id, t, d, turns, ease = 'none') => s.to(id, t, {rotation: `+=${360 * turns}`, svgOrigin: '0 0'}, d, ease);
export const rivets = (x, y, n, gap) => Array.from({length: n}, (_, i) => `<circle cx="${x + i * gap}" cy="${y}" r="6" ${L(3, C.dim)}/>`).join('');
export const hatch = (x, y, w) => Array.from({length: Math.floor(w / 14)}, (_, i) => `<path d="M${x + i * 14 + 10} ${y} l-14 18" ${L(3, C.dim)}/>`).join('');
export const cup = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-40 -44 H40 L31 44 H-31 Z M40 -26 q34 2 3 42" ${L(5)}/></g>`;
const ticket = id => `<g id="@${id}"><rect x="-44" y="-56" width="88" height="112" rx="4" fill="#3a3a2c" stroke="${C.go}" stroke-width="5"/><path d="M-26 -30 H26 M-26 -10 H10" ${L(5, C.go)}/><g transform="translate(-2 26) scale(.42)"><path d="M-40 -34 H40 L31 34 H-31 Z M40 -20 q30 2 3 34" ${L(11, C.go)}/></g></g>`;
const order = id => `<g id="@${id}"><circle r="34" fill="#3a3a2c" stroke="${C.go}" stroke-width="5"/><circle cy="-8" r="10" fill="${C.go}"/><path d="M-17 20 Q0 -4 17 20 Z" fill="${C.go}"/></g>`;

export const demo = s => {
  const Y = 520, X0 = [420, 330, 240, 150, 60];
  s.add(`${sheet()}
<g id="@left"><path id="@pipe" class="dr" pathLength="1" d="M-400 ${Y - 52} H520 M-400 ${Y + 52} H520" ${L()}/>
 <path id="@boxL" class="dr" pathLength="1" d="M960 250 H520 V${Y - 52} M520 ${Y + 52} V800 H960" ${L(7)}/>
 <g id="@botL" class="det">${rivets(548, 278, 9, 44)}${rivets(548, 772, 9, 44)}<path d="M560 800 v58 h70 v-58 M560 858 h70" ${L(5)}/>${hatch(560, 858, 70)}</g>
 <path id="@cutL" d="M960 250 l-16 60 l28 70 l-26 90 l30 80 l-28 90 l22 80 l-10 80" ${L(4, C.dim)} stroke-dasharray="14 10"/>
 <g id="@gA">${gear('gearA', 740, Y, 120, 12, C.ok)}</g>
 <g id="@down"><path d="M690 800 V1100 M790 800 V1100" ${L()}/></g>
 ${[0, 1, 2, 3, 4].map(i => `<g transform="translate(${X0[i]} ${Y})">${order('o' + i)}</g>`).join('')}</g>
<g id="@right"><path id="@boxR" class="dr" pathLength="1" d="M960 250 H1400 V800 H960" ${L(7)}/><g id="@botR">${rivets(990, 278, 9, 44)}${rivets(990, 772, 9, 44)}<path d="M1290 800 v58 h70 v-58 M1290 858 h70" ${L(5)}/>${hatch(1290, 858, 70)}<circle cx="1310" cy="370" r="46" ${L(5)}/><path id="@needle" d="M1310 370 L1282 346" ${L(5, C.go)}/><path d="M1276 388 a38 38 0 1 1 68 0" ${L(3, C.dim)}/></g><path id="@cutR" d="M960 250 l-16 60 l28 70 l-26 90 l30 80 l-28 90 l22 80 l-10 80" ${L(4, C.dim)} stroke-dasharray="14 10"/><g id="@gB">${gear('gearB', 1085, Y, 120, 12, C.ok)}</g>
 <g id="@cupg">${cup(1310, Y + 20, 1.1)}<clipPath id="@cc"><path d="M1268 ${Y - 26} H1352 L1343 ${Y + 66} H1277 Z"/></clipPath><g clip-path="url(#@cc)"><rect id="@fill" x="1260" y="${Y - 26}" width="110" height="94" fill="${C.go}" opacity=".85"/></g></g></g>
<g id="@big">${gear('gear', 900, Y, 165, 14)}</g>
<g id="@t1">${label(690, 205, 'takes orders', 46)}<path d="M740 222 L812 372" ${L(3, C.dim)}/></g><g id="@t2">${label(1220, 205, 'makes coffee', 46)}<path d="M1180 222 L1010 382" ${L(3, C.dim)}/></g>
<g id="@name">${label(900, 752, 'one person', 44)}</g>
<g id="@stop"><rect x="70" y="660" width="380" height="104" rx="8" fill="${C.bg}" stroke="${C.bad}" stroke-width="6"/><text class="b" x="260" y="735" font-size="70" fill="${C.bad}" text-anchor="middle">line stopped</text></g>
<g id="@rail"><path d="M680 ${Y + 74} H1240 M700 ${Y + 74} v26 M1220 ${Y + 74} v26" ${L()}/>${[0, 1, 2, 3, 4, 5, 6].map(i => `<circle cx="${735 + i * 75}" cy="${Y + 87}" r="10" ${L(3, C.dim)}/>`).join('')}</g>
${[0, 1, 2, 3].map(i => `<g transform="translate(620 ${Y + 8})">${ticket('k' + i)}</g>`).join('')}
<g id="@la">${label(480, 200, 'takes orders', 46)}</g><g id="@lb">${label(1440, 200, 'makes coffee', 46)}</g>
<g id="@got"><path d="M44 322 h192 v92 h-60 l-34 40 v-40 h-98 z" fill="${C.bg}" stroke="${C.ok}" stroke-width="6" stroke-linejoin="round"/><text class="b" x="140" y="389" font-size="66" fill="${C.ok}" text-anchor="middle">got it</text></g>
<g id="@dim"><path d="M700 380 H1220 M700 356 V404 M1220 356 V404 M722 370 L700 380 L722 390 M1198 370 L1220 380 L1198 390" ${L(4, C.go)}/></g><text id="@word" class="b" x="960" y="340" font-size="170" fill="${C.go}" text-anchor="middle">queue</text>
<g id="@tag"><rect x="1500" y="944" width="392" height="108" fill="${C.bg}" stroke="${C.dim}" stroke-width="3"/>${label(1696, 990, 'the coffee line', 34)}${label(1696, 1032, 'made-up example', 28, C.dim)}</g>`);
  const one = s.at('One person'), take = s.at('takes the'), make = s.at('makes it'), fix = s.at('The fix'), wr = s.at('write a'), got = s.at('say got'), nx = s.at('serve the'), wait = s.at('The tickets'), word = s.at('called a queue');
  s.js += `gsap.set(${s.q(['cutL', 'cutR', 'gA', 'gB', 'down', 'rail', 'k0', 'k1', 'k2', 'k3'])},{opacity:0});gsap.set(${s.q('fill')},{y:96});\n`;
  s.draw('pipe', .1, .7).draw('boxL', .25, .8).draw('boxR', .25, .8).fade('tag', .5).fx('whoosh', .15, .2);
  X0.forEach((x, i) => s.from('o' + i, .5 + i * .16, {x: -500 - i * 60}, .8, 'power2.out')); s.pop('big', .8); spin(s, 'gear', 1, one - 1, 1);
  s.fade('cupg', 1); s.fade('name', one);
  s.fade('t1', take, .2).fx('click-soft', take, .4); s.to('o0', take, {x: 330}, .5).out('o0', take + .45, .15); spin(s, 'gear', one, take + .5 - one, .6);
  s.fade('t2', make, .2).fx('click-soft', make, .4); s.to('fill', make, {y: 40}, 1.1, 'none'); s.js += `tl.to(${s.q('gear')},{rotation:"+=7",duration:.07,yoyo:true,repeat:9,svgOrigin:"0 0"},${make + .25});\n`;
  s.pop('stop', make + .35, .3).fx('error', make + .35, .3);
  // open the machine
  s.out(['stop', 't1', 't2', 'name', 'big'], fix - .1, .25).to('left', fix, {x: -260}, .7).to('right', fix, {x: 260}, .7).fx('whoosh', fix, .35).fx('click', fix + .65, .4);
  s.to(['cutL', 'cutR'], fix + .1, {opacity: 1}, .3).fade('botL', .8).fade('botR', .8); s.to('needle', make + .3, {rotation: 105, svgOrigin: '1310 370'}, 1.2).to('needle', fix + .3, {rotation: 40, svgOrigin: '1310 370'}, .6);
  s.to(['gA', 'gB'], fix + .25, {opacity: 1}, .3).to(['rail', 'down'], fix + .5, {opacity: 1}, .3).fade('la', fix + .6).fade('lb', fix + .6);
  spin(s, 'gearA', fix + .4, 15.2 - fix - .4, 5); spin(s, 'gearB', wait, 15.2 - wait, 2);
  const beat = [wr + .1, nx, nx + .55, wait - .2], slot = [518, 402, 286, 170];
  beat.forEach((t, i) => { s.js += `tl.set(${s.q('k' + i)},{opacity:1},${t + .15});\n`; s.to('k' + i, t + .15, {x: slot[i]}, .6, 'power2.out').fx('click-soft', t + .15, .45, 1 + i * .08);
    if (i < 3) { s.to('o' + (i + 1), t - .1, {x: 740 - X0[i + 1]}, .3).to('o' + (i + 1), t + .25, {y: 640}, .5, 'power2.in'); for (let j = i + 2; j < 5; j++) s.to('o' + j, t + .1, {x: 90 * (i + 1)}, .35); } });
  s.pop('got', got, .3).fx('ping', got, .25).out('got', wait - .1);
  s.to('fill', wait + .1, {y: 0}, 1.4, 'none');
  s.fade('dim', word - .25, .25).from('word', word, {opacity: 0, y: 40}, .3).fx('impact-bass-1', word, .28);
  const e = s.at('queue.', true) + .2; s.to('k0', e, {x: 720, opacity: 0}, .5).to('fill', e + .1, {y: 96}, .15).to('fill', e + .5, {y: 0}, 1, 'none').to('k1', e + .25, {x: 518}, .4).to('k2', e + .3, {x: 402}, .4).to('k3', e + .35, {x: 286}, .4).fx('click-soft', e + .3, .35);
};
if (process.argv[1] === import.meta.filename) build(process.argv[2], style, {queue: demo});
