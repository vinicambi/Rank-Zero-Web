# Ajudante da API do Tripo (a chave é colocada pelo proxy do ambiente; aqui vai só um marcador).
#   python3 arte/tripo.py tarefa '{"type":"image_to_model",...}'   -> cria tarefa e espera terminar
#   python3 arte/tripo.py ver TASK_ID                               -> mostra a tarefa
#   python3 arte/tripo.py baixar URL ARQUIVO
import sys, json, time, urllib.request
API = 'https://api.tripo3d.ai/v2/openapi'
H = {'Authorization': 'Bearer proxy-injected', 'Content-Type': 'application/json', 'User-Agent': 'curl/8.5.0'}

def req(metodo, caminho, corpo=None):
    r = urllib.request.Request(API + caminho, data=json.dumps(corpo).encode() if corpo else None, headers=H, method=metodo)
    try:
        with urllib.request.urlopen(r, timeout=120) as f: return json.loads(f.read())
    except urllib.error.HTTPError as e: return {'erro': e.code, 'corpo': e.read().decode()[:800]}

def esperar(tid, limite=1800):
    t0 = time.time()
    while time.time() - t0 < limite:
        d = req('GET', f'/task/{tid}')
        st = d.get('data', {}).get('status')
        print(time.strftime('%H:%M:%S'), st, d.get('data', {}).get('progress'), flush=True)
        if st not in ('queued', 'running'): return d
        time.sleep(8)
    return d

if __name__ == '__main__':
    cmd = sys.argv[1]
    if cmd == 'tarefa':
        d = req('POST', '/task', json.loads(sys.argv[2])); print(json.dumps(d))
        tid = d.get('data', {}).get('task_id')
        if tid: print(json.dumps(esperar(tid), indent=1))
    elif cmd == 'ver':
        print(json.dumps(req('GET', f'/task/{sys.argv[2]}'), indent=1))
    elif cmd == 'baixar':
        urllib.request.urlretrieve(sys.argv[2], sys.argv[3]); print('ok', sys.argv[3])
