import glob,os,re,sys
# Every memory file is on an index, and every index link points at a file.
M=sys.argv[1] if len(sys.argv)>1 else (os.environ.get('TRANSCRIPTS') or os.path.expanduser('~/.claude/projects/'+re.sub(r'[^A-Za-z0-9]','-',os.getcwd())))+'/memory'
fs={os.path.basename(f) for f in glob.glob(M+'/*.md')}
idx={f for f in fs if f=='MEMORY.md' or f.startswith('index-')}
linked=set()
for i in idx:linked|=set(re.findall(r'\]\(([^)]+\.md)\)',open(M+'/'+i).read()))
dead=sorted(linked-fs);unlisted=sorted(fs-linked-idx)
print('files',len(fs),'dead links',dead,'unlisted',unlisted)
sys.exit(1 if dead or unlisted else 0)
