# Test automat al baremului: pentru fiecare laborator și pas, completează rezolvarea oficială (showSolution)
# și verifică faptul că verificarea dă punctaj maxim, pentru mai multe seed-uri de elev.
# Utilizare:  LV_TEST=1 node build.mjs out-test && (cd out-test && python3 -m http.server 8765 &) && python3 test/verifica_barem.py 1,7,42
import asyncio, json, sys, os
from playwright.async_api import async_playwright
OUT = os.environ.get('OUT', 'out-test')
LABS = sorted(d for d in os.listdir(os.path.join(OUT, 'clasa-9')) if os.path.isdir(os.path.join(OUT, 'clasa-9', d)))
SEEDS = [int(x) for x in sys.argv[1].split(',')] if len(sys.argv)>1 else [20261207]
only = sys.argv[2].split(',') if len(sys.argv)>2 else None
async def run_one(br, lab, seed, out):
    pg = await br.new_page()
    errs=[]
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    await pg.add_init_script(f"window.__LV_SEED__={seed}; try{{localStorage.clear()}}catch(e){{}}")
    try:
        await pg.goto(f'http://localhost:8765/clasa-9/{lab}/', timeout=60000)
        await pg.wait_for_function('window.__LV_REZ__', timeout=60000)
        rez = await pg.evaluate('window.__LV_REZ__')
    except Exception as e:
        rez = [{'id':'__load','err':str(e)[:200]}]
    out.append({'lab':lab,'seed':seed,'rez':rez,'errs':errs})
    await pg.close()
async def main():
    out=[]
    async with async_playwright() as p:
        br = await p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        sem = asyncio.Semaphore(4)
        async def task(l,s):
            async with sem: await run_one(br,l,s,out)
        await asyncio.gather(*[task(l,s) for l in LABS if not only or l in only for s in SEEDS])
        await br.close()
    json.dump(out, open('test/rezultat.json','w'), ensure_ascii=False, indent=0)
    bad=0
    for o in sorted(out,key=lambda x:(x['lab'],x['seed'])):
        for r in o['rez']:
            if r['id']=='__intrebari':
                if 'err' in r or any(q['ans'] is None or (isinstance(q['ans'],float) and q['ans']!=q['ans']) for q in r.get('q',[])): print(o['lab'],o['seed'],'INTREBARI',r); bad+=1
                continue
            if r.get('err') or r.get('fara') or not r.get('ok') or r.get('gol')!='incomplete':
                print(o['lab'], o['seed'], r['id'], {k:r.get(k) for k in ('err','fara','ok','frac','incomplete','gol','msg') if r.get(k) not in (None,False)}); bad+=1
        if o['errs']: print(o['lab'],o['seed'],'PAGEERR',o['errs'][:3])
    print('total probleme', bad, 'rulari', len(out))
asyncio.run(main())
