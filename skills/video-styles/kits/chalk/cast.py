"""Chalk people. Origin is the middle of the feet; a person is about 560 units tall."""
import json, html
INK="#efece3"
def blob(d, fill, w=5, stroke=INK, cls='bo', extra=''):
    return f'<path class="{cls}" d="{d}" style="fill:{fill};stroke:{stroke};stroke-width:{w}" {extra}/>'
def actor(id, x, y, s, acts, coat='#39506b', skin='#c98d62', hair='short', hairc='#2a211c', extra=(), flip=False, robot=False):
    ex=set(extra); P=[]
    p=P.append
    p(f'<g transform="translate(0 {y})"><g id="{id}" data-actor=\'{json.dumps(acts)}\' data-x="{x}" data-y="{y}" data-s="{s}"><g class="sz"><g class="sway">')
    if flip: p('<g transform="scale(-1 1)">')
    # legs and shoes
    p(blob('M-44 -150 L-48 -10 L-14 -10 L-6 -140 L6 -140 L14 -10 L48 -10 L44 -150 Z', '#2b3230'))
    p(blob('M-58 0 Q-58 -18 -34 -18 L-10 -16 L-10 0 Z','#151917')); p(blob('M58 0 Q58 -18 34 -18 L10 -16 L10 0 Z','#151917'))
    # arms behind body pivot at the shoulder, hanging down
    def arm(side):
        k=-1 if side=='L' else 1
        prop=''
        if side=='R':
            if 'clipboard' in ex: prop=blob('M66 -196 L150 -206 L158 -96 L74 -86 Z','#8a6a43')+blob('M78 -184 L142 -192 L148 -108 L84 -100 Z','#efece3',3)+blob('M96 -164 L132 -168 M98 -146 L134 -150 M100 -128 L128 -132','none',4,'#59615d')
            if 'ladle' in ex: prop='<g class="lad">'+blob('M96 -150 L132 -262','none',8)+blob('M112 -268 Q124 -300 154 -288 Q164 -262 138 -254 Q118 -252 112 -268 Z','#9aa39e')+'</g><g class="big" style="opacity:0"><g transform="translate(94 -148) rotate(180)">'+blob('M0 24 L0 -150','none',11)+blob('M-34 -186 Q-34 -226 0 -228 Q34 -226 34 -186 Q30 -150 0 -148 Q-30 -150 -34 -186 Z','#9aa39e')+blob('M-25 -190 Q0 -212 25 -190 Q18 -164 0 -162 Q-18 -164 -25 -190 Z','#f2dfae',3)+'</g></g>'
            if 'case' in ex: prop=blob('M52 -132 L142 -132 L142 -66 L52 -66 Z','#7a4f33')+blob('M82 -132 Q97 -154 112 -132','none',5)
            if 'phone' in ex: prop=blob('M84 -196 L118 -196 L118 -134 L84 -134 Z','#151917')+blob('M90 -188 L112 -188 L112 -144 L90 -144 Z','#7fb2f0',2)
        return (f'<g class="a{side}">'+prop+blob(f'M{k*58} -304 Q{k*96} -300 {k*102} -240 L{k*108} -158 L{k*78} -154 L{k*70} -236 Z',coat)+f'<circle cx="{k*70}" cy="-284" r="20" style="fill:{coat}"/>'
                +blob(f'M{k*110} -160 Q{k*116} -132 {k*94} -130 Q{k*74} -132 {k*78} -158 Z', '#9aa39e' if robot else skin)+'</g>')
    p(arm('L'))
    # torso
    p(blob('M-62 -312 Q0 -334 62 -312 L74 -140 Q0 -124 -74 -140 Z', coat))
    if 'chefcoat' in ex:
        p(blob('M-6 -318 L10 -132','none',3,'#8f9893'))
        for yy in (-290,-250,-210,-170): p(f'<circle cx="-22" cy="{yy}" r="5" style="fill:#59615d"/><circle cx="24" cy="{yy}" r="5" style="fill:#59615d"/>')
    if 'tie' in ex: p(blob('M-10 -318 L10 -318 L14 -226 L0 -206 L-14 -226 Z','#c2503f',3))
    if 'leaf' in ex: p(blob('M22 -268 Q52 -296 56 -252 Q36 -238 22 -268 Z','#8fd19e',3))
    if 'apron' in ex: p(blob('M-44 -272 L44 -272 L56 -138 Q0 -124 -56 -138 Z','#efece3',4))
    if 'badge' in ex: p(blob('M18 -276 L52 -276 L52 -234 L18 -234 Z','#f4c542',3))
    if 'screen' in ex: p(blob('M-40 -286 L40 -286 L40 -206 L-40 -206 Z','#151917',4)+blob('M-28 -246 L-10 -246 L0 -270 L10 -222 L20 -246 L30 -246','none',4,'#8fd19e'))
    p(''.join(f'<circle cx="{k*62}" cy="-284" r="22" style="fill:{coat}"/>' for k in (-1,1)))
    p(arm('R'))
    # head
    p('<g class="head">')
    if 'longback' in ex: p(blob('M-78 -448 Q-92 -330 -66 -318 L66 -318 Q92 -330 78 -448 Z',hairc))
    if robot:
        p(blob('M-12 -344 L12 -344 L12 -318 L-12 -318 Z','#59615d')); p(blob('M-74 -500 Q0 -516 74 -500 L78 -360 Q0 -346 -78 -360 Z','#9aa39e'))
        p(blob('M0 -508 L0 -546','none',6)); p('<circle cx="0" cy="-552" r="12" style="fill:#ef7b6b;stroke:#efece3;stroke-width:4"/>')
    else:
        p(blob('M-18 -352 L18 -352 L20 -312 L-20 -312 Z',skin,4)); p(blob('M-70 -440 Q-72 -516 0 -518 Q72 -516 70 -440 Q68 -346 0 -342 Q-68 -346 -70 -440 Z',skin))
        if hair=='short': p(blob('M-74 -440 Q-84 -534 2 -536 Q86 -532 74 -440 Q62 -490 24 -492 Q-30 -488 -56 -478 Z',hairc,4))
        if hair=='bun': p(blob('M-74 -430 Q-84 -532 0 -534 Q84 -532 74 -430 Q60 -486 0 -492 Q-60 -486 -74 -430 Z',hairc,4)+blob('M-26 -532 Q-30 -574 4 -574 Q36 -570 28 -532 Z',hairc,4))
        if hair=='longback': p(blob('M-76 -400 Q-92 -534 4 -534 Q92 -534 76 -400 Q66 -470 10 -496 Q-50 -480 -76 -400 Z',hairc,4))
        if hair=='curly': p(blob('M-76 -436 Q-102 -470 -78 -496 Q-76 -536 -38 -532 Q-10 -560 22 -536 Q62 -544 70 -508 Q104 -484 78 -436 Q70 -478 34 -486 Q-20 -482 -52 -484 Z',hairc,4))
        if hair=='grey': p(blob('M-74 -436 Q-90 -480 -66 -500 L-58 -456 Z M74 -436 Q90 -480 66 -500 L58 -456 Z','#b9beb8',4))
        if hair=='scarf': p(blob('M-78 -420 Q-92 -540 0 -542 Q92 -540 78 -420 Q84 -330 46 -312 L-46 -312 Q-84 -330 -78 -420 Z M-54 -430 Q-56 -350 0 -346 Q56 -350 54 -430 Q50 -490 0 -492 Q-50 -490 -54 -430 Z',hairc,4,extra='fill-rule="evenodd"'))
    if 'chefhat' in ex: p(blob('M-66 -492 L-70 -550 Q-112 -566 -92 -606 Q-70 -636 -38 -620 Q-4 -656 34 -622 Q74 -638 92 -604 Q108 -566 70 -550 L66 -492 Q0 -508 -66 -492 Z','#efece3',5,'#8f9893'))
    if 'cap' in ex: p(blob('M-76 -488 Q-70 -556 0 -556 Q70 -556 76 -488 L116 -484 L114 -472 L-76 -478 Z','#39506b'))
    p('<g class="br">'+blob('M-46 -470 Q-32 -480 -16 -472','none',6,'#1b201e' if not robot else INK)+blob('M46 -470 Q32 -480 16 -472','none',6,'#1b201e' if not robot else INK)+'</g>')
    if robot: p('<g class="eyes"><rect x="-46" y="-458" width="32" height="30" rx="6" style="fill:#7fd9f0"/><rect x="14" y="-458" width="32" height="30" rx="6" style="fill:#7fd9f0"/></g>')
    else: p('<g class="eyes"><circle cx="-29" cy="-442" r="8" style="fill:#1b201e"/><circle cx="29" cy="-442" r="8" style="fill:#1b201e"/></g>')
    if 'glasses' in ex: p(blob('M-52 -460 L-8 -460 L-10 -424 L-50 -424 Z M8 -460 L52 -460 L50 -424 L10 -424 Z M-8 -446 L8 -446','none',5,'#efece3'))
    if not robot: p(blob('M-2 -432 Q8 -420 -4 -418','none',4,'#1b201e'))
    if 'moustache' in ex: p(blob('M-34 -406 Q-16 -424 0 -412 Q16 -424 34 -406 Q14 -402 0 -408 Q-14 -402 -34 -406 Z','#3a3f3c',3,'#3a3f3c'))
    p(f'<path class="ms" d="M-26 -402 Q0 -380 26 -402" style="fill:none;stroke:{INK if robot else "#1b201e"};stroke-width:6"/>')
    p('<ellipse class="mo" cx="0" cy="-394" rx="20" ry="17" style="fill:#3a1512;stroke:#1b201e;stroke-width:4"/>')
    p('</g>')
    if flip: p('</g>')
    p('</g></g></g></g>')
    return ''.join(P)
