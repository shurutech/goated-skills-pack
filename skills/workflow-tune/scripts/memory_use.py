import re,os
import json,glob,os,re,collections
P=os.environ.get('TRANSCRIPTS') or os.path.expanduser('~/.claude/projects/'+re.sub(r'[^A-Za-z0-9]','-',os.getcwd()))
reads=collections.Counter();sess_reads=collections.defaultdict(set);writes=collections.Counter()
for f in glob.glob(P+'/*.jsonl')+glob.glob(P+'/*/subagents/*.jsonl'):
    sid=os.path.basename(f)[:8]
    for line in open(f,errors='replace'):
        if '/memory/' not in line:continue
        try:d=json.loads(line)
        except:continue
        c=(d.get('message') or {}).get('content')
        if not isinstance(c,list):continue
        for x in c:
            if isinstance(x,dict) and x.get('type')=='tool_use':
                inp=x.get('input') or {}
                fp=str(inp.get('file_path',''))
                if '/memory/' in fp:
                    b=os.path.basename(fp)
                    if x['name']=='Read':reads[b]+=1;sess_reads[sid].add(b)
                    elif x['name'] in('Write','Edit'):writes[b]+=1
                cmd=str(inp.get('command',''))
                for b in re.findall(r'/memory/([\w\-.]+\.md)',cmd):reads[b]+=1
M=P+'/memory'
allf=[os.path.basename(x) for x in glob.glob(M+'/*.md')]
never=[f for f in allf if reads[f]==0 and f!='MEMORY.md']
print('files',len(allf),'opened at least once in the saved sessions:',len(allf)-len(never)-1,'never read:',len(never))
print('top reads',reads.most_common(25))
print('top writes',writes.most_common(15))
print('sessions reading any memory file:',len(sess_reads))
idx=open(M+'/MEMORY.md').read()
linked=set(re.findall(r'\]\(([^)]+\.md)\)',idx))
print('main-index linked never read:',len([f for f in linked if reads[f]==0]),'of',len(linked))
# names of skills that no longer exist, still mentioned in memory
skills=set(os.listdir(os.path.expanduser('~/.claude/skills'))) if os.path.isdir(os.path.expanduser('~/.claude/skills')) else set()
mentioned=collections.Counter()
for f in allf:
    for n in re.findall(r'`([a-z][a-z0-9]+(?:-[a-z0-9]+)+)` skill',open(M+'/'+f).read()):
        if n not in skills:mentioned[n]+=1
print('skills named in memory that are not installed',mentioned.most_common(20))
