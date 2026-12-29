"""The worked example for the chalk styles. Copy as scenes.py beside script.md, then: make.sh chalk <film folder>.
### backup
NARR: Mina keeps every photo on one phone. Then the phone falls in the lake.
MINA: So the photos are gone?
NARR: Not if a copy lives somewhere else. That spare copy is called a backup."""
from chalk import build, mouth
from cast import actor
from lib import INK, DIM, ACC, RED, GRN
def backup(s, at, L):
    fall, gone, copy, word = at('Then the phone'), at('So the photos'), at('Not if a copy'), at('That spare')
    s.path('M60 900 Q500 894 1000 902 T1860 898', .1, .8, 'dim', 4)
    s.raw(svg=actor('mina', 420, 900, 1.05, [[.1, 'show'], [.8, 'arm', 'R', -70], [fall, 'arm', 'R', 0], [fall + .4, 'jump'], [fall + .4, 'look', 8], [gone - .2, 'mood', 'sad'], [word, 'mood', 'smile'], *mouth(L, 'MINA')], coat='#7a3f4a', hair='longback', extra=('longback',)))
    s.icon('phone', 800, 330, 230, .7, dur=.8, o=fall + .5); s.text('all her photos', 915, 580, 60, 1.6, color=DIM, align='center', o=fall)
    s.path('M700 860 Q780 830 860 860 T1020 860 T1180 860', fall, .5, 'blu', 7); s.icon('phone', 850, 640, 200, fall + .5, cls='red', dur=.4); s.fx.append([fall + .5, 'impact-bass-1', .25, 1.2])
    s.icon('box', 1400, 330, 300, copy + .3, cls='grn', dur=.8); s.path('M1080 640 C1200 600 1260 540 1370 500', copy + .9, .6, 'acc', 6); s.fx.append([copy + .3, 'whoosh', .15, 1])
    s.text('backup', 1550, 650, 170, word + .9, color=ACC, align='center'); s.fx.append([word + .9, 'ping', .2, 1])
build({'backup': backup})
