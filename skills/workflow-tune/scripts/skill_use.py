import re,os
import glob,os,re,collections
P=os.path.expanduser('~/.claude/projects');K=os.path.expanduser('~/.claude/skills')
dirs=[d for d in os.listdir(K) if not d.startswith('.') and d not in('_shared','synced')]
ev=collections.Counter()
pat=re.compile(r'skills/([\w\-]+)/|"skill"\s*:\s*"([\w\-]+)"|<command-name>/([\w\-]+)')
n=0
for f in glob.glob(P+'/*/*.jsonl')+glob.glob(P+'/*/*/subagents/*.jsonl'):
    n+=1
    for line in open(f,errors='replace'):
        if 'skill' not in line and 'command-name' not in line:continue
        for a,b,c in pat.findall(line):
            ev[a or b or c]+=1
print('transcripts scanned (all projects)',n)
used=sorted((d,ev[d]) for d in dirs if ev[d]>0);un=sorted(d for d in dirs if ev[d]==0)
print('USED',used);print('NO EVIDENCE',len(un),un)
