import re,os
import json,glob,os,sys,re
P=os.environ.get('TRANSCRIPTS') or os.path.expanduser('~/.claude/projects/'+re.sub(r'[^A-Za-z0-9]','-',os.getcwd()))
out=[]
stats=[]
for f in glob.glob(P+'/*.jsonl'):
    sid=os.path.basename(f)[:8]
    n_user=0;n_asst=0;first=None;last=None;tools={};skills=[];memw=0;compact=0
    for line in open(f,errors='replace'):
        try:d=json.loads(line)
        except:continue
        ts=d.get('timestamp')
        if ts:
            first=first or ts; last=ts
        t=d.get('type')
        if d.get('isSidechain'):continue
        if t=='summary' or d.get('isCompactSummary'):compact+=1
        m=d.get('message') or {}
        c=m.get('content')
        if t=='user':
            if d.get('isMeta') or d.get('isCompactSummary'):continue
            txt=None
            if isinstance(c,str):txt=c
            elif isinstance(c,list):
                parts=[x.get('text','') for x in c if isinstance(x,dict) and x.get('type')=='text']
                if parts and not any(isinstance(x,dict) and x.get('type')=='tool_result' for x in c):txt='\n'.join(parts)
            if txt:
                txt=re.sub(r'<(system-reminder|browser_instruction|ide_opened_file|bash-stdout|bash-stderr)>.*?</\1>','',txt,flags=re.S).strip()
                if not txt or txt.startswith('<task-notification') or txt.startswith('<local-command') or txt.startswith('Caveat:') or '<command-name>' in txt and len(txt)<300 and 'command-args' not in txt:continue
                n_user+=1
                out.append((ts or '',sid,txt))
        elif t=='assistant':
            n_asst+=1
            if isinstance(c,list):
                for x in c:
                    if isinstance(x,dict) and x.get('type')=='tool_use':
                        nm=x.get('name');tools[nm]=tools.get(nm,0)+1
                        inp=x.get('input') or {}
                        if nm=='Skill':skills.append(inp.get('skill'))
                        if nm in('Write','Edit') and '/memory/' in str(inp.get('file_path','')):memw+=1
    stats.append((first or '',sid,last or '',n_user,n_asst,compact,memw,tools.get('Agent',0)+tools.get('Task',0),tools.get('AskUserQuestion',0),','.join(dict.fromkeys([s for s in skills if s]))))
out.sort();stats.sort()
with open(sys.argv[1]+'/user_msgs.txt','w') as w:
    for ts,sid,txt in out:
        w.write(f'=== {ts[:16]} {sid}\n{txt[:1500]}\n')
with open(sys.argv[1]+'/stats.tsv','w') as w:
    w.write('first\tsid\tlast\tuser\tasst\tcompact\tmemwrites\tagents\task\tskills\n')
    for s in stats:w.write('\t'.join(map(str,s))+'\n')
print(len(out),len(stats))
