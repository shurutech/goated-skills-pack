import re,os,glob,json,collections
import sys
S=sys.argv[1]
txt=open(S+'/user_msgs.txt').read()
msgs=re.findall(r'=== (\S+) (\w+)\n(.*?)(?=\n=== |\Z)',txt,flags=re.S)
cats={
 'waiting/slow':r"waiting|too much time|taking.*time|stuck|hours? now|what is up|speed (it )?up|fasten|so long|running since|done yet|how much time",
 'simplify':r"simple words|too much info|tmi\b|simplif|don't understand|do not understand|not able to understand|very short|crisp|one.?liner|too (much |many )?(text|words)|text.?heavy|more visual|visually|less text",
 'layout':r"overlap|spacing|align|placement|cent(er|re)|too (big|small)|cut off|doesn't fit",
 'did-you-review/be-sure':r"reviewed|review.*(properly|thorough|deep)|be (super |very )?sure|recheck|check again|thorough|are you (very )?sure|make no mistakes|attack (it|this)|from (a )?(different|consumer|user) perspective",
 'proper-fix/web-search':r"proper (fix|way)|right way|web ?search.*convention|convention",
 'just-do-it':r"don't ask|do not ask|handle it|permission|what are you waiting|why aren't you",
 'status?':r"where are we|what is left|what's left|progress|what next|what now|merged or not|deployed or not|deployment done|clean ?up done",
 'links':r"give me link|links? (of|to|for)|link of|where is (the|my) (video|file|page)|open it for me",
 'skills-skipped':r"without going through the skills|use (the )?skills|not following the workflow",
 'design-reject':r"looks? (really )?bad|liked n(one|either)|didn't like|do not like|not happy|sucks|looks broken|seems to be broken|not helpful|inconsistent",
 'continue':r"^(continue|yes|do it|go( ahead)?|proceed)\W*$",
}
def wk(ts):
    import datetime
    d=datetime.date.fromisoformat(ts[:10]);return (d-datetime.timedelta(days=d.weekday())).isoformat()
tot=collections.Counter();c=collections.defaultdict(collections.Counter)
for ts,sid,m in msgs:
    if m.startswith('<command-name>') or m.startswith('<bash-') or '[Request interrupted' in m:continue
    w=wk(ts);tot[w]+=1
    low=m.lower()[:600]
    for k,r in cats.items():
        if re.search(r,low):c[k][w]+=1
ws=sorted(w for w in tot if w)
print('cat\t'+'\t'.join(ws));print('total\t'+'\t'.join(str(tot[w]) for w in ws))
for k in cats:print(k+'\t'+'\t'.join(f"{c[k][w]} ({100*c[k][w]//max(tot[w],1)}%)" for w in ws))
