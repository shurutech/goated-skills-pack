# The sample for the Morph style: why two people can buy one seat. Run with morph.sh.
from morph import *
config.frame_width=12; config.frame_height=6.75 # closer than Manim's default: the picture fills the frame
class lock(Film):
    key="lock"
    def construct(s):
        A,B=HERO,ANS; seat=RoundedRectangle(corner_radius=.22,width=1.9,height=1.9,stroke_color=INK,stroke_width=5); n=T("1 seat left",40).next_to(seat,UP,.4)
        a=Dot(LEFT*5.2,radius=.24,color=A); b=Dot(RIGHT*5.2,radius=.24,color=B); s.wait(.3); s.p(Create(seat),FadeIn(n),t=.4); s.say(0)
        s.til("Two people"); s.fx("click-soft",.3); s.p(GrowFromCenter(a),GrowFromCenter(b),t=.4)
        la=Line(a.get_center(),LEFT*1.05,color=A,stroke_width=5); lb=Line(b.get_center(),RIGHT*1.05,color=B,stroke_width=5)
        s.til("tap it"); s.fx("click-soft",.5); s.p(Create(la),Create(lb),t=.5); fa=T("free",44,WORK).next_to(a,UP,.35); fb=T("free",44,WORK).next_to(b,UP,.35)
        s.til("both see"); s.fx("ping",.2); s.p(Write(fa),Write(fb),t=.5)
        s.say(1,.3); half=lambda c,side: Intersection(Rectangle(width=.94,height=1.9).move_to(side*.47),RoundedRectangle(corner_radius=.2,width=1.84,height=1.84),stroke_width=0,fill_color=c,fill_opacity=.9); ha,hb=half(A,LEFT),half(B,RIGHT)
        s.fx("whoosh",.2); s.p(FadeOut(la),FadeOut(lb),Transform(a,ha),Transform(b,hb),FadeOut(fa[0]),FadeOut(fb[0]),t=.5)
        two=T("2 owners",40,BAD).move_to(n); s.til("two owners",.3); s.fx("error",.2); s.p(Transform(n,two),seat.animate.set_stroke(BAD),t=.3); s.p(Wiggle(VGroup(seat,a,b),scale_value=1.05,rotation_angle=.03*TAU),t=.5)
        s.say(2,.3); ring=Arc(radius=1.65,start_angle=PI+.42,angle=TAU-.84,color=WORK,stroke_width=8); a2=Dot(LEFT*4.7,radius=.24,color=A); b2=Dot(LEFT*5.6,radius=.24,color=B)
        s.p(Transform(a,a2),Transform(b,b2),FadeOut(n),seat.animate.set_stroke(INK).scale(.62),Create(ring),t=.7)
        s.til("the first tap"); s.p(a.animate.move_to(ORIGIN),t=.55); full=Circle(radius=1.65,color=WORK,stroke_width=8).rotate(PI)
        s.til("shuts the door"); s.fx("impact-bass-1",.25); s.p(Transform(ring,full),Transform(a,RoundedRectangle(corner_radius=.13,width=1.18,height=1.18,stroke_width=0,fill_color=A,fill_opacity=.9)),t=.35)
        s.til("The second one"); s.p(b.animate.move_to(LEFT*1.95),t=.4,rate_func=rush_into); s.fx("click-soft",.4); s.p(b.animate.shift(LEFT*.55),t=.25)
        s.til("sees it is"); q=T("taken",44,BAD).next_to(b,UP,.4); s.p(FadeIn(q,shift=UP*.15),t=.35)
        s.til("That door"); s.p(FadeOut(q),b.animate.set_opacity(.35),Indicate(ring,color=WORK,scale_factor=1.06),t=.6)
        w=T("lock",130,WORK).move_to(RIGHT*4.1); s.til("called",.1); s.fx("impact-bass-1",.25,1.2); s.p(Write(w),t=.7); s.end(1.9)

