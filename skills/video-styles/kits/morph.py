# Morph style (3Blue1Brown spirit) for Manim: black, serif, one colour per meaning, things turn into other things.
# Every reveal is placed by the words of the recorded line. Copy beside script.md and import * from it.
import json, re, wave, os, hashlib
import numpy as np
from manim import *
P=os.path.dirname(os.path.abspath(__file__)); FONT="STIX Two Text"
HERO="#FFE14D"; ANS="#58C4DD"; WORK="#5CD0B3"; STORE="#C78D46"; BAD="#FC6255"; DIM="#8A8F98"; INK="#F2F2F2"
def lines():
    out={};k=None
    for l in open(P+"/script.md",encoding="utf-8"):
        if l.startswith("### "): k=l[4:].strip();n=0
        elif l.startswith("NARR: "): out[f"{k}_{n}"]=l[6:].strip();n+=1
    return out
L=lines()
def dur(k):
    with wave.open(f"{P}/assets/vo/{k}.wav") as w: return w.getnframes()/w.getframerate()
def T(s,size=36,color=INK,**k): # drawn large then shrunk: keeps letter spacing even
    # an invisible strut gives every label the same height, so words in a row share one baseline
    u=Text("Áp"+s,font=FONT,font_size=120,color=color,**k).scale(size/120); ref=u[:2]; t=u[2:]
    return VGroup(t,Line([t.get_left()[0],ref.get_bottom()[1],0],[t.get_left()[0],ref.get_top()[1],0],stroke_width=0)).center()
def box(name,color,w=2.6,h=1.1,size=30,sub=None):
    r=RoundedRectangle(corner_radius=.14,width=w,height=h,stroke_color=color,stroke_width=3.5,fill_color=color,fill_opacity=.16)
    t=T(name,size)
    if t.width>w-.3: t.scale_to_fit_width(w-.3)
    g=VGroup(r,t)
    if sub:
        s=T(sub,20,DIM); s.scale_to_fit_width(min(s.width,w-.3)); VGroup(t,s).arrange(DOWN,buff=.1).move_to(r); g.add(s)
    return g
def note(s="1",color=HERO,k=1.):
    r=Rectangle(width=.95,height=.6,stroke_color=color,stroke_width=3,fill_color="#1a1a1a",fill_opacity=1)
    return VGroup(r,T(s,24,color)).scale(k)
def dot(r=.13): return Dot(radius=r,color=HERO)
def page(w=1.7,h=2.2,color=INK,n=7):
    r=Rectangle(width=w,height=h,stroke_color=color,stroke_width=3,fill_color="#141414",fill_opacity=1)
    ls=VGroup(*[Line(ORIGIN,RIGHT*w*(.72 if i%3 else .5),stroke_width=3,color=DIM) for i in range(n)]).arrange(DOWN,buff=h*.09,aligned_edge=LEFT).move_to(r)
    return VGroup(r,ls)
def clock(r=.5,color=INK):
    c=Circle(radius=r,color=color,stroke_width=3.5); h=Line(c.get_center(),c.get_center()+UP*r*.75,color=color,stroke_width=4)
    m=VGroup(*[Line(UP*r*.88,UP*r,color=color,stroke_width=2).rotate(a*PI/6,about_point=ORIGIN) for a in range(12)])
    return VGroup(c,m,h)
def cyl(name,color=STORE,w=2.6,h=1.5,size=30,sub=None):
    c=Cylinder2(w,h,color); t=T(name,size); g=VGroup(c,t)
    if sub: s=T(sub,20,DIM); VGroup(t,s).arrange(DOWN,buff=.08).move_to(c).shift(DOWN*.1); g.add(s)
    else: t.move_to(c).shift(DOWN*.1)
    return g
def Cylinder2(w,h,color):
    e=.18*w/2; top=Ellipse(width=w,height=2*e,color=color,stroke_width=3.5,fill_color=color,fill_opacity=.3).shift(UP*(h/2-e))
    body=VMobject(color=color,stroke_width=3.5,fill_color=color,fill_opacity=.16)
    a=ArcBetweenPoints(LEFT*w/2+DOWN*(h/2-e),RIGHT*w/2+DOWN*(h/2-e),angle=PI*.35)
    body.set_points_as_corners([LEFT*w/2+UP*(h/2-e),LEFT*w/2+DOWN*(h/2-e)]); body.append_points(a.points); body.add_line_to(RIGHT*w/2+UP*(h/2-e))
    return VGroup(body,top)
def link(a,b,color=DIM,**k): return Arrow(a,b,buff=.12,color=color,stroke_width=3.5,tip_length=.18,max_tip_length_to_length_ratio=.3,**k)

_W=Write
def Write(m,**k): return _W(m[0],**k) # letters only: the strut must never be drawn
class Film(Scene):
    key=None
    def setup(self): self.cues=[];self.fxs=[]
    @property
    def now(self): return self.renderer.time
    def say(self,i,gap=.45):
        if self.cues: self.end(gap)
        k=f"{self.key}_{i}"; self.k=k; self.s=self.now; self.d=dur(k); self.x=re.sub(r"\s+"," ",L[k])
        self.cues.append(dict(file=k+".wav",start=self.s,end=self.s+self.d,text=self.x))
    def til(self,phrase,lead=.25):
        i=self.x.find(phrase); assert i>=0,(self.k,phrase)
        t=self.s+self.d*i/len(self.x)-lead
        if t-self.now>.02: self.wait(t-self.now)
    def end(self,pad=.45):
        t=self.s+self.d+pad
        if t-self.now>.02: self.wait(t-self.now)
        elif self.now-t>.8: print("LATE",self.k,round(self.now-t,2))
    def fx(self,name,gain=.35,rate=1.,cut=None): self.fxs.append([self.now,name,gain,rate,cut])
    def p(self,*a,t=.8,**k): self.play(*a,run_time=t,**k)
    def close(self,keep=None,t=.8):
        self.end(.3); ms=[m for m in self.mobjects if m is not keep]
        if ms: self.play(*[FadeOut(m) for m in ms],run_time=t)
        self.wait(.15)
        os.makedirs(P+"/cues",exist_ok=True); json.dump(dict(key=self.key,dur=self.now,cues=self.cues,fx=self.fxs),open(f"{P}/cues/{self.key}.json","w"))
    def tear_down(self): # every scene leaves its timing for morph.sh
        super().tear_down(); json.dump(dict(key=self.key,dur=self.now,cues=self.cues,fx=self.fxs),open(P+"/cues.json","w"))
