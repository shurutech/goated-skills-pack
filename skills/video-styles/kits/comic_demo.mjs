// The worked example for the comic. Copy as scenes.mjs beside script.md, then: make.sh comic <film folder>.
// ### rate
// NARR: Omar opens one door. Six hundred people walk in at the same time.
// OMAR: One at a time, please!
// NARR: So the door lets in ten a minute. That rule is called a rate limit.
const {K, T, box, shade, burst, bubble, g, build} = await import(process.env.KITS + '/comic.mjs');
const door = `${shade(-170, -330, 340, 660)}${box(-170, -330, 340, 660, K.coral)}<circle cx="110" cy="20" r="20" fill="${K.must}" stroke="${K.ink}" stroke-width="8"/>`;
build(process.argv[2], {rate: s => {
  const many = s.w(0, 'Six hundred'), rule = s.w(2, 'ten a minute'), name = s.w(2, 'called');
  s.shot(0, K.teal, g('door', 1400, 560, 1.2, door) + s.who('omar', 'om', 560, 560, 1.25));
  s.from('door', .25, {x: 900});
  s.shot(many - .1, K.coral, g('n', 960, 520, 1, T(0, 120, '600', 520, {f: K.cream, o: 26})) + g('sub', 960, 860, 1, T(0, 0, 'all at once', 110, {f: K.ink})));
  s.slam('n', many + .1); s.pop('sub', many + .8);
  s.shot(s.L[1] - .2, K.must, s.who('omar', 'oz', 620, 600, 1.5) + g('b', 1330, 380, 1, bubble(['ONE AT', 'A TIME!'], {w: 640, size: 100})));
  s.pop('b', s.L[1]); s.talk('oz', 1); s.mood('oz', s.L[1], 'angry');
  s.shot(s.L[2] - .15, K.teal, g('d2', 520, 560, 1.2, door) + g('ten', 1260, 430, 1, burst(300, 400, 14, K.must, '10', 260)) + g('lim', 1260, 940, 1, T(0, 0, 'rate limit', 170, {f: K.cream, o: 18})));
  s.pop('ten', rule); s.slam('lim', name + .3);
}}, {rate: 'The door'});
