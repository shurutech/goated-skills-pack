import json, math, wave, os, html
INK, DIM, ACC, RED, GRN, BLU = "var(--ink)", "var(--dim)", "var(--acc)", "var(--red)", "var(--grn)", "var(--blu)"
ORDER = []
# ---------- seeded hand-drawn geometry ----------
def h(n, s):
    x = math.sin(n * 127.1 + s * 311.7) * 43758.5453
    return (x - math.floor(x)) * 2 - 1

def f(v): return f'{v:.1f}'

def line(x1, y1, x2, y2, s=1, wob=3, ov=7):
    L = math.hypot(x2 - x1, y2 - y1) or 1; ux, uy = (x2 - x1) / L, (y2 - y1) / L
    a1, a2 = ov * abs(h(1, s)), ov * abs(h(2, s))
    ax, ay, bx, by = x1 - ux * a1, y1 - uy * a1, x2 + ux * a2, y2 + uy * a2
    m = wob * h(3, s)
    return f'M{f(ax)} {f(ay)} Q{f((ax+bx)/2-uy*m)} {f((ay+by)/2+ux*m)} {f(bx)} {f(by)}'

def rect(x, y, w, hh, s=1, wob=3):
    return ' '.join([line(x, y, x + w, y, s, wob), line(x + w, y, x + w, y + hh, s + 1, wob),
                     line(x + w, y + hh, x, y + hh, s + 2, wob), line(x, y + hh, x, y, s + 3, wob)])

def ell(cx, cy, rx, ry, s=1, wob=3, extra=0.12):
    N = 16; pts = []
    for i in range(int(N * (1 + extra)) + 1):
        a = i / N * 2 * math.pi - 0.6
        r = 1 + h(i % N * 13 + 5, s) * wob / 100 + (i / N) * 0.03
        pts.append((cx + math.cos(a) * rx * r, cy + math.sin(a) * ry * r))
    d = f'M{f(pts[0][0])} {f(pts[0][1])}'
    for j in range(1, len(pts) - 1):
        p, q = pts[j], pts[j + 1]
        d += f' Q{f(p[0])} {f(p[1])} {f((p[0]+q[0])/2)} {f((p[1]+q[1])/2)}'
    return d

def arrow(x1, y1, x2, y2, bend=0.18, s=1, head=26):
    mx, my = (x1 + x2) / 2, (y1 + y2) / 2; L = math.hypot(x2 - x1, y2 - y1) or 1
    cx, cy = mx - (y2 - y1) * bend, my + (x2 - x1) * bend
    tx, ty = x2 - cx, y2 - cy; tl = math.hypot(tx, ty) or 1; tx, ty = tx / tl, ty / tl
    def rot(a): return (-tx * math.cos(a) + ty * math.sin(a), -ty * math.cos(a) - tx * math.sin(a))
    l1, l2 = rot(0.45), rot(-0.45)
    return (f'M{f(x1)} {f(y1)} Q{f(cx)} {f(cy)} {f(x2)} {f(y2)} '
            f'M{f(x2)} {f(y2)} l{f(l1[0]*head)} {f(l1[1]*head)} M{f(x2)} {f(y2)} l{f(l2[0]*head)} {f(l2[1]*head)}')

def tick(x, y, sz=40, s=1):
    return f'M{f(x)} {f(y)} L{f(x+sz*.35)} {f(y+sz*.4+h(1,s)*2)} L{f(x+sz)} {f(y-sz*.55)}'

def cross(x, y, sz=40, s=1):
    return line(x, y, x + sz, y + sz, s, 2, 4) + ' ' + line(x + sz, y, x, y + sz, s + 5, 2, 4)

def tally(x, y, n, hh=90, gap=26, s=1):
    d, i = [], 0
    while i < n:
        k = min(5, n - i)
        for j in range(min(4, k)):
            xx = x + j * gap
            d.append(line(xx, y, xx + h(j, s) * 4, y + hh, s + i + j, 2, 3))
        if k == 5:
            d.append(line(x - 14, y + hh * .75, x + 3 * gap + 14, y + hh * .2, s + i, 2, 3))
        x += 4 * gap + 46; i += k
    return ' '.join(d)

# ---------- icons (drawn in a 100x100 box, then placed) ----------
ICON = {
 'plane': 'M50 6 Q58 14 58 36 L96 60 L96 70 L58 60 L56 82 L68 90 L68 96 L50 92 L32 96 L32 90 L44 82 L42 60 L4 70 L4 60 L42 36 Q42 14 50 6 Z',
 'store': 'M10 45 L50 15 L90 45 M18 45 L18 90 L82 90 L82 45 M40 90 L40 62 L60 62 L60 90 M10 45 L90 45',
 'recipe': 'M20 8 L80 8 L80 92 L20 92 Z M32 28 L68 28 M32 44 L68 44 M32 60 L60 60 M32 76 L54 76',
 'label': 'M14 10 L86 10 L86 90 L14 90 Z M14 30 L86 30 M24 46 L76 46 M24 60 L76 60 M24 74 L60 74',
 'coins': 'M20 70 Q50 60 80 70 Q50 80 20 70 M20 70 L20 82 Q50 94 80 82 L80 70 M26 52 Q52 42 78 52 Q52 62 26 52 M26 52 L26 63 M78 52 L78 63 M32 34 Q54 24 76 34 Q54 44 32 34 M32 34 L32 45 M76 34 L76 45',
 'jar': 'M30 12 L70 12 L70 24 L30 24 Z M24 24 Q14 34 18 50 L18 88 L82 88 L82 50 Q86 34 76 24 M30 52 L70 52 M30 66 L64 66',
 'upload': 'M50 72 L50 16 M30 36 L50 16 L70 36 M14 62 L14 88 L86 88 L86 62',
 'shield': 'M50 8 L86 22 Q86 66 50 92 Q14 66 14 22 Z M40 40 Q42 28 52 30 Q62 33 56 44 Q50 50 50 58 M50 70 L50 72',
 'plug': 'M36 10 L36 30 M64 10 L64 30 M24 30 L76 30 L76 48 Q76 70 50 70 Q24 70 24 48 Z M50 70 L50 92',
 'salt': 'M32 30 Q32 14 50 14 Q68 14 68 30 L72 88 L28 88 Z M42 22 L42 23 M50 20 L50 21 M58 22 L58 23 M30 44 L70 44',
 'cup': 'M18 34 L74 34 L68 86 L24 86 Z M74 44 Q92 46 88 62 Q84 72 70 70 M36 24 Q32 16 38 8 M52 24 Q48 16 54 8',
 'run': 'M58 10 A8 8 0 1 0 58.1 10 M54 26 L44 56 L58 72 L52 92 M44 56 L28 88 M50 34 L68 46 L80 40 M50 34 L32 44 L24 36',
 'box': 'M14 34 L50 18 L86 34 L86 78 L50 94 L14 78 Z M14 34 L50 50 L86 34 M50 50 L50 94',
 'menu': 'M22 8 L78 8 L78 92 L22 92 Z M34 24 L66 24 M34 40 L58 40 M62 40 L66 40 M34 54 L58 54 M62 54 L66 54 M34 68 L58 68 M62 68 L66 68',
 'cal': 'M14 18 L86 18 L86 88 L14 88 Z M14 36 L86 36 M32 10 L32 26 M68 10 L68 26',
 'lock': 'M24 46 L76 46 L76 90 L24 90 Z M34 46 L34 30 Q34 12 50 12 Q66 12 66 30 L66 46 M50 62 L50 74',
 'mag': 'M42 12 A28 28 0 1 0 42.1 12 M62 62 L90 90',
 'doc': 'M20 8 L64 8 L82 26 L82 92 L20 92 Z M64 8 L64 26 L82 26 M32 44 L70 44 M32 58 L70 58 M32 72 L58 72',
 'play': 'M14 18 L86 18 L86 82 L14 82 Z M42 36 L64 50 L42 64 Z',
 'phone': 'M30 6 L70 6 L70 94 L30 94 Z M44 84 L56 84 M42 14 L58 14',
 'hand': 'M8 56 L28 40 L46 46 L60 38 L92 56 M28 40 L40 60 Q50 70 60 62 L74 72 M60 62 L70 52',
 'hotel': 'M20 92 L20 14 L80 14 L80 92 M34 28 L44 28 M56 28 L66 28 M34 44 L44 44 M56 44 L66 44 M34 60 L44 60 M56 60 L66 60 M44 92 L44 76 L56 76 L56 92 M10 92 L90 92',
 'factory': 'M10 90 L10 46 L34 60 L34 46 L58 60 L58 46 L82 60 L82 20 L90 20 L90 90 Z M24 76 L32 76 M46 76 L54 76 M68 76 L76 76',
 'pos': 'M20 10 L80 10 L80 60 L20 60 Z M30 22 L56 22 M30 36 L46 36 M14 60 L86 60 L92 90 L8 90 Z',
 'calc': 'M24 6 L76 6 L76 94 L24 94 Z M32 16 L68 16 L68 34 L32 34 Z M36 48 L40 48 M50 48 L54 48 M64 48 L68 48 M36 64 L40 64 M50 64 L54 64 M64 64 L68 64 M36 80 L40 80 M50 80 L54 80 M64 80 L68 80',
 'scale': 'M50 10 L50 90 M30 90 L70 90 M14 40 L86 22 M14 40 L4 66 L24 66 Z M86 22 L76 48 L96 48 Z',
 'gift': 'M14 38 L86 38 L86 54 L14 54 Z M20 54 L20 90 L80 90 L80 54 M50 38 L50 90 M50 38 Q34 14 26 26 Q22 36 50 38 Q66 14 74 26 Q78 36 50 38',
 'person': 'M50 12 A16 16 0 1 0 50.1 12 M18 92 Q20 52 50 50 Q80 52 82 92',
 'hat': 'M10 78 Q50 92 90 78 M28 78 L32 30 Q50 22 68 30 L72 78 M32 62 Q50 68 68 62',
 'quote': 'M20 30 Q8 50 22 62 Q34 70 38 56 Q40 44 26 44 M28 22 Q18 30 20 44 M60 30 Q48 50 62 62 Q74 70 78 56 Q80 44 66 44 M68 22 Q58 30 60 44',
}

def icon(name, x, y, size=100, cls='ink', t=0, d=0.7, extra=''):
    sc = size / 100
    return (f'<g transform="translate({f(x)} {f(y)}) scale({sc:.3f})"><path class="{cls} bo" '
            f'style="stroke-width:{6/sc:.1f}" d="{ICON[name]}" data-a="draw" data-t="{t:.2f}" data-d="{d}" {extra}/></g>')

# ---------- markup emitters ----------
class Scene:
    def __init__(s, key): s.key, s.svg, s.html, s.n = key, [], [], 0
    def _id(s): s.n += 1; return f'{s.key}-{s.n}'
    def path(s, d, t, dur=0.7, cls='ink', w=5, o=None, st=None):
        ex = f' data-o="{o:.2f}"' if o is not None else ''
        s.svg.append(f'<path id="{s._id()}" class="{cls} bo" style="stroke-width:{w}" d="{d}" data-a="draw" data-t="{t:.2f}" data-d="{dur}"{ex}/>')
    def icon(s, name, x, y, size, t, cls='ink', dur=0.7, o=None):
        ex = f'data-o="{o:.2f}"' if o is not None else ''
        s.svg.append(icon(name, x, y, size, cls, t, dur, ex).replace('<path ', f'<path id="{s._id()}" ', 1))
    def text(s, txt, x, y, size, t, a='write', d=None, color=INK, o=None, align='left', w=None, extra='', cls=''):
        d = d if d is not None else max(0.35, min(1.4, len(txt) * 0.035))
        st = f'left:{x}px;top:{y}px;font-size:calc({size}px * var(--fs,1));color:{color};'
        if align == 'center': st = f'left:{x}px;top:{y}px;font-size:calc({size}px * var(--fs,1));color:{color};transform:translateX(-50%);text-align:center;'
        if align == 'right': st = f'right:{1920-x}px;top:{y}px;font-size:calc({size}px * var(--fs,1));color:{color};text-align:right;'
        if w: st += f'width:{w}px;white-space:normal;'
        ex = f' data-o="{o:.2f}"' if o is not None else ''
        inner = html.escape(txt).replace('\n', '<br>')
        if align == 'center' and a in ('write', 'fade'):
            # centred text: translate lives on the wrapper, effects on the inner span
            s.html.append(f'<div class="tx {cls}" style="{st}"><span id="{s._id()}" class="bo" style="display:inline-block" data-a="{a}" data-t="{t:.2f}" data-d="{d:.2f}"{ex} {extra}>{inner}</span></div>')
        else:
            s.html.append(f'<div id="{s._id()}" class="tx bo {cls}" style="{st}" data-a="{a}" data-t="{t:.2f}" data-d="{d:.2f}"{ex} {extra}>{inner}</div>')
    def count(s, to, x, y, size, t, d=1.3, pre='', suf='', color=INK, o=None, align='left', raw=False):
        s.text(f'{pre}{to if raw else format(to, ",")}{suf}', x, y, size, t, a='count', d=d, color=color, o=o, align=align,
               extra=f'data-to="{to}" data-pre="{html.escape(pre)}" data-suf="{html.escape(suf)}"' + (' data-raw="1"' if raw else ''), cls='num')
    def source(s, txt, t, o=None):
        s.text(txt, 192, 994, 40, t, a='fade', d=0.4, color=DIM, o=o, cls='src')
    def raw(s, svg=None, htm=None):
        if svg: s.svg.append(svg)
        if htm: s.html.append(htm)

CSS = """
@font-face{font-family:"Caveat";src:url("assets/fonts/Caveat-700-latin.woff2") format("woff2");font-weight:700;font-display:block}
#root{position:absolute;inset:0;overflow:hidden;font-family:var(--font,"Caveat",cursive);font-weight:var(--fw,700);color:var(--ink)}
#root .bg{position:absolute;inset:0;background:var(--bg,url("assets/board.png") center/cover)}
#root svg.art{position:absolute;inset:0;width:1920px;height:1080px;overflow:visible}
#root svg.art path{fill:none;stroke-linecap:round;stroke-linejoin:round}
#root .ink{stroke:var(--ink)}#root .dim{stroke:var(--dim)}#root .acc{stroke:var(--acc)}#root .red{stroke:var(--red)}#root .grn{stroke:var(--grn)}#root .blu{stroke:var(--blu)}
#root .tx{position:absolute;white-space:nowrap;line-height:var(--lh,1.05);letter-spacing:var(--ls,0.005em);text-shadow:var(--glow,none)}
#root svg.art{filter:var(--sglow,none)}
#root .num{font-variant-numeric:tabular-nums}
#root .chalk{filter:var(--grain,url(#chalkf-KEY))}
#root .bar{position:absolute;height:74px;border:4px solid var(--ink);border-radius:var(--rad,6px 3px 7px 4px);transform-origin:left center;
  background:repeating-linear-gradient(-55deg,color-mix(in srgb,var(--ink) 55%,transparent) 0 4px,transparent 4px 17px)}
#root .bar.acc{border-color:var(--acc);background:repeating-linear-gradient(-55deg,color-mix(in srgb,var(--acc) 75%,transparent) 0 4px,transparent 4px 15px)}
#root .stamp{position:absolute;border:7px solid var(--red);color:var(--red);border-radius:10px;padding:2px 26px;font-size:calc(88px * var(--fs,1));letter-spacing:.06em}
"""

JS = r"""
(function(){
var KEY="__KEY__";
var hosts=document.querySelectorAll('[data-composition-id="'+KEY+'"]');
var seen=new Set(),els=[];
hosts.forEach(function(hh){hh.querySelectorAll('[data-a]').forEach(function(e){if(!seen.has(e)){seen.add(e);els.push(e)}})});
var tl=gsap.timeline({paused:true});
var H=function(n,s){var x=Math.sin(n*127.1+s*311.7)*43758.5453;return (x-Math.floor(x))*2-1};
var fmt=function(e,v){var n=Math.round(v);return e.dataset.pre+(e.dataset.raw?String(n):n.toLocaleString('en-US'))+e.dataset.suf};
els.forEach(function(e){
  var a=e.dataset.a,t=+e.dataset.t||0,d=+(e.dataset.d||0.6);
  if(a==='draw'){
    var ps=e.tagName.toLowerCase()==='path'?[e]:Array.prototype.slice.call(e.querySelectorAll('path'));
    ps.forEach(function(p){
      var L=p.getTotalLength()+2;p.style.strokeDasharray=L+' '+L;
      tl.fromTo(p,{strokeDashoffset:L},{strokeDashoffset:0,duration:d,ease:'power1.inOut'},t);
      tl.fromTo(p,{opacity:0},{opacity:1,duration:0.02},t);});
  }else if(a==='write'){
    tl.fromTo(e,{clipPath:'inset(-40% 102% -40% -4%)'},{clipPath:'inset(-40% -16% -40% -4%)',duration:d,ease:'power1.inOut'},t);
  }else if(a==='fade'){
    tl.fromTo(e,{opacity:0,filter:'blur(8px)'},{opacity:1,filter:'blur(0px)',duration:d,ease:'power3.out'},t);
  }else if(a==='pop'){
    tl.fromTo(e,{opacity:0,scale:0.3,transformOrigin:'50% 50%'},{opacity:1,scale:1,duration:d,ease:'back.out(2)'},t);
  }else if(a==='stamp'){
    tl.fromTo(e,{opacity:0,scale:2.4,rotation:-9,transformOrigin:'50% 50%'},{opacity:1,scale:1,rotation:-7,duration:0.22,ease:'power4.in'},t);
  }else if(a==='grow'){
    tl.fromTo(e,{scaleX:0},{scaleX:1,duration:d,ease:'power3.out'},t);
  }else if(a==='count'){
    var o={v:0},to=+e.dataset.to;
    tl.fromTo(e,{opacity:0},{opacity:1,duration:0.15},t);
    tl.fromTo(o,{v:0},{v:to,duration:d,ease:'power2.out',onUpdate:function(ee,oo){return function(){ee.textContent=fmt(ee,oo.v)}}(e,o)},t);
  }else if(a==='dots'){
    var cs=Array.prototype.slice.call(e.querySelectorAll('circle'));var st=d/Math.max(1,cs.length);
    cs.forEach(function(c,i){var r=+c.getAttribute('r');tl.fromTo(c,{attr:{r:0}},{attr:{r:r},duration:0.25,ease:'back.out(3)'},t+i*st)});
  }else if(a==='cam'){
    JSON.parse(e.dataset.k).forEach(function(k){tl.to(e,{x:k[2],y:k[3],scale:k[4],duration:k[1],ease:'power2.inOut'},k[0])});
  }else if(a==='dimto'){
    tl.to(e,{opacity:+e.dataset.v,duration:0.4,ease:'power2.inOut'},t);
  }
  if(e.dataset.o){tl.to(e,{opacity:0,filter:'blur(6px)',duration:0.3,ease:'power2.in'},+e.dataset.o);}
});
/* ---- actors: each <g data-actor> carries a JSON list of keyed actions ---- */
hosts.forEach(function(hh){hh.querySelectorAll('[data-actor]').forEach(function(g){
  var q=function(c){return g.querySelector('.'+c)},A=JSON.parse(g.dataset.actor),x0=+g.dataset.x,y0=+g.dataset.y,sc=+g.dataset.s;
  var sway=q('sway'),head=q('head'),aL=q('aL'),aR=q('aR'),eyes=q('eyes'),mo=q('mo'),ms=q('ms'),br=q('br');
  var sz=q('sz');gsap.set(g,{x:x0});gsap.set(sz,{scale:sc,svgOrigin:'0 0'});
  gsap.set(mo,{scaleY:0.05,opacity:0,svgOrigin:'0 -398'});
  A.forEach(function(k){var t=k[0],a=k[1];
    if(a==='in'){var from=k[2];tl.fromTo(g,{x:from},{x:x0,duration:k[3],ease:'power1.out'},t);
      var n=Math.max(2,Math.round(k[3]/0.22));for(var i=0;i<n;i++)tl.to(sway,{y:i%2?0:-14,rotation:i%2?1.6:-1.6,svgOrigin:'0 0',duration:k[3]/n,ease:'sine.inOut'},t+i*k[3]/n);
      tl.to(sway,{y:0,rotation:0,svgOrigin:'0 0',duration:.18},t+k[3]);}
    else if(a==='go'){tl.to(g,{x:k[2],duration:k[3],ease:'power1.inOut'},t);
      var m=Math.max(2,Math.round(k[3]/0.22));for(var j=0;j<m;j++)tl.to(sway,{y:j%2?0:-14,rotation:j%2?1.6:-1.6,svgOrigin:'0 0',duration:k[3]/m,ease:'sine.inOut'},t+j*k[3]/m);
      tl.to(sway,{y:0,rotation:0,svgOrigin:'0 0',duration:.18},t+k[3]);}
    else if(a==='show'){tl.fromTo(g,{opacity:0},{opacity:1,duration:.2},t);}
    else if(a==='hide'){tl.to(g,{opacity:0,duration:.25},t);}
    else if(a==='say'){ // k[2]: openness samples at 15 per second
      tl.set(ms,{opacity:0},t);tl.set(mo,{opacity:1},t);
      k[2].forEach(function(v,i){tl.set(mo,{scaleY:Math.max(.08,v/9),svgOrigin:'0 -398'},t+i/15)});
      var e=t+k[2].length/15;tl.set(mo,{opacity:0},e);tl.set(ms,{opacity:1},e);
      for(var h=t,c=0;h<e-.75;h+=.62,c++)tl.to(head,{rotation:(c%2?-1:1)*(1.5+H(c+x0,9)*1.2),y:c%3?0:-4,svgOrigin:'0 -330',duration:.5,ease:'sine.inOut'},h);
      tl.to(head,{rotation:0,y:0,svgOrigin:'0 -330',duration:.3},e);}
    else if(a==='arm'){var el=k[2]==='L'?aL:aR,px=k[2]==='L'?-78:78;tl.to(el,{rotation:k[3],svgOrigin:px+' -290',duration:k[4]||.35,ease:'back.out(1.6)'},t);}
    else if(a==='big'){tl.set(q('big'),{opacity:k[2]},t);tl.set(q('lad'),{opacity:1-k[2]},t);}
    else if(a==='look'){tl.to(eyes,{x:k[2],y:k[3]||0,duration:.18,ease:'power2.out'},t);}
    else if(a==='brow'){tl.to(br,{y:k[2],duration:.18,ease:'power2.out'},t);}
    else if(a==='jump'){tl.to(sway,{y:-46,duration:.16,ease:'power2.out'},t);tl.to(sway,{y:0,duration:.24,ease:'bounce.out'},t+.16);}
    else if(a==='shake'){for(var z=0;z<6;z++)tl.to(head,{x:z%2?-9:9,duration:.07},t+z*.07);tl.to(head,{x:0,duration:.07},t+.42);}
    else if(a==='size'){tl.to(sz,{scale:k[2],svgOrigin:'0 0',duration:k[3]||.5,ease:'power2.inOut'},t);}
    else if(a==='nod'){tl.to(head,{y:14,duration:.14},t);tl.to(head,{y:0,duration:.2},t+.14);}
    else if(a==='mood'){tl.set(ms,{attr:{d:({smile:'M-26 -402 Q0 -380 26 -402',flat:'M-22 -396 L22 -396',sad:'M-24 -388 Q0 -406 24 -388',smirk:'M-20 -394 Q8 -388 26 -406'})[k[2]]}},t);}
  });
  for(var b=.8+Math.abs(H(x0,4))*2,n2=0;b<__DUR__-.3;b+=2.6+Math.abs(H(n2++,x0%97))*2.4){tl.to(eyes,{scaleY:.08,svgOrigin:'0 -442',duration:.06},b);tl.to(eyes,{scaleY:1,svgOrigin:'0 -442',duration:.09},b+.08);}
})});
/* ---- props: simple moves keyed on any element ---- */
hosts.forEach(function(hh){hh.querySelectorAll('[data-mv]').forEach(function(e){JSON.parse(e.dataset.mv).forEach(function(k){tl.to(e,Object.assign({duration:k[1],ease:k[3]||'power2.inOut'},k[2]),k[0])})})});
var boil=[];hosts.forEach(function(hh){hh.querySelectorAll('.bo').forEach(function(e){if(boil.indexOf(e)<0)boil.push(e)})});
var render=function(){var step=Math.floor(tl.time()*30/3);
  for(var i=0;i<boil.length;i++){var e=boil[i];
    if(e.tagName.toLowerCase()==='path'){e.setAttribute('transform','translate('+(H(step*3+i*97,3)*1.3).toFixed(2)+' '+(H(step*3+1+i*97,3)*1.3).toFixed(2)+')');}
    else{e.style.translate=(H(step*3+i*97,5)*1.1).toFixed(2)+'px '+(H(step*3+1+i*97,5)*1.1).toFixed(2)+'px';e.style.rotate=(H(step*3+2+i*97,5)*0.25).toFixed(3)+'deg';}}};
tl.eventCallback('onUpdate',render);
tl.set({}, {}, __DUR__);
render();
window.__timelines=window.__timelines||{};
window.__timelines[KEY]=tl;
})();
"""

def scene_file(sc, dur):
    k = sc.key
    filt = (f'<svg width="0" height="0" style="position:absolute"><filter id="chalkf-{k}" x="-5%" y="-5%" width="110%" height="110%">'
            f'<feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="{ORDER.index(k)+3}" result="n"/>'
            f'<feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.3 1.58" result="m"/>'
            f'<feComposite in="SourceGraphic" in2="m" operator="in"/></filter></svg>')
    return (f'<template>\n<style>{CSS.replace("KEY", k)}</style>\n'
            f'<div id="root" data-composition-id="{k}" data-width="1920" data-height="1080">\n'
            f'<div class="bg"></div>{filt}\n<div class="chalk" style="position:absolute;inset:0">'
            f'<svg class="art" viewBox="0 0 1920 1080">\n' + '\n'.join(sc.svg) + '\n</svg>\n' + '\n'.join(sc.html) +
            f'\n</div></div>\n<script>{JS.replace("__KEY__", k).replace("__DUR__", f"{dur:.2f}")}</script>\n</template>\n')

