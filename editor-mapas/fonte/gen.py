# submit PixelLab jobs (tilesets / map objects) with the 10-job limit, poll, save results
import sys,json,time,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pl import req
tasks=json.load(open(sys.argv[1]));outp=sys.argv[2]
res=json.load(open(outp)) if os.path.exists(outp) else {}
pend={}
def check():
    for n,j in list(pend.items()):
        st=req('GET','/background-jobs/'+j).get('status')
        if st in('completed','failed'):pend.pop(n);res[n]['status']=st;print('done',n,st,flush=True);json.dump(res,open(outp,'w'))
for t in tasks:
    if t['name'] in res and res[t['name']].get('status')=='completed':continue
    while len(pend)>=8:check();time.sleep(8)
    while True:
        r=req('POST',t['path'],t['body'])
        if r.get('HTTPERR')==429:time.sleep(15);continue
        break
    print('submit',t['name'],str(r)[:120],flush=True)
    res[t['name']]={'submit':r,'kind':t['path']};json.dump(res,open(outp,'w'))
    if 'background_job_id' in r:pend[t['name']]=r['background_job_id']
while pend:check();time.sleep(8)
print('ALLDONE',flush=True)
