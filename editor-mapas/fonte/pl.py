import base64,json,urllib.request,io,time,sys
from PIL import Image
API='https://api.pixellab.ai/v2'
def req(method,path,body=None):
    r=urllib.request.Request(API+path,method=method,data=json.dumps(body).encode() if body is not None else None,headers={'Content-Type':'application/json','Authorization':'Bearer dummy'})
    try:
        with urllib.request.urlopen(r,timeout=300) as f:
            raw=f.read();ct=f.headers.get('Content-Type','')
            return json.loads(raw) if 'json' in ct else raw
    except urllib.error.HTTPError as e:return {'HTTPERR':e.code,'body':e.read().decode()[:1500]}
def b64img(im):
    buf=io.BytesIO();im.save(buf,'PNG');return {'type':'base64','base64':base64.b64encode(buf.getvalue()).decode(),'format':'png'}
def poll(job,every=5,limit=900):
    t=time.time()
    while time.time()-t<limit:
        r=req('GET',f'/background-jobs/{job}')
        st=r.get('status');
        if st in('completed','failed'):return r
        time.sleep(every)
    return {'status':'timeout'}
