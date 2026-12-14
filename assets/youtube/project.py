"""Prepare a multilingual slate from pinned WebBrain recordings."""
import argparse
import hashlib
import json
import os
import subprocess
from pathlib import Path
from voice import LANGS, ROOT

PRIVATE = ROOT/'private'
REPO = Path(os.environ.get('WEBBRAIN_ROOT', ROOT.parent.parent))
RECORDINGS = REPO/'web'/'assets'/'use-cases'
ICON = REPO/'src'/'chrome'/'icons'/'icon128.png'
CATALOG = json.loads((ROOT/'catalog.json').read_text(encoding='utf-8'))
DEMOS = {m['id']: m for m in CATALOG['demos']}
TRACKS = ['Window Seat','A Quiet Corner','Last Ferry']
def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def text_for(code):
    return json.loads((ROOT/'text'/f'{code}.json').read_text(encoding='utf-8'))

def track_for(pr):
    return (pr-733)%len(TRACKS)

def manifest():
    rows = []
    if set(CATALOG['languages']) != set(LANGS):
        raise ValueError('Check language mapping')
    for pr, demo in DEMOS.items():
        src = RECORDINGS/(demo['slug']+'.mp4')
        if digest(src) != demo['sha256']:
            raise ValueError(f'Recheck shot boundaries for {src}')
        if len(demo['beats']) != 5 or demo['beats'][0] != 0 or demo['beats'][-1] != 30:
            raise ValueError(f'Invalid edit timing in {pr}')
        for code in LANGS:
            locale = text_for(code)
            v = locale['videos'][str(pr)]
            cues = v['cues']
            if len(cues)!=4 or not all(c.strip() for c in cues) or len(set(v['tags']))<4:
                raise ValueError((code,pr))
            url = 'https://www.webbrain.one/use-cases/'+demo['slug']
            attribution = f'♫ {TRACKS[track_for(pr)]} · WebBrain · CC BY-SA 4.0 · https://creativecommons.org/licenses/by-sa/4.0/ · Trimmed & mixed'
            description = '\n\n'.join([' '.join(cues[:2]),url,' '.join(cues[2:]),demo['source'],locale['disclosure'],attribution])
            title = v['title']+' | WebBrain'
            tags = list(dict.fromkeys(v['tags']+['WebBrain','Chrome','Firefox']))
            if len(title)>100 or len(description.encode())>5000 or len(','.join(tags))>450 or any(x in title+description for x in '<>'):
                raise ValueError(f'Metadata out of bounds for {code}/{pr}')
            audio = CATALOG['languages'][code]
            snippet = dict(title=title,description=description,tags=tags,categoryId='28',
                           defaultLanguage=audio,defaultAudioLanguage=audio)
            rows.append({'key':f'{code}/{pr}','file':f'videos/{code}/{demo["slug"]}.mp4','snippet':snippet})
    return rows


# These four demonstrations retain legible controls and values at phone width.
PORTRAIT_CASES = {734, 737, 740, 742}

def portraits(rows):
    from copy import deepcopy
    for row in rows:
        if int(row['key'].split('/')[1]) in PORTRAIT_CASES:
            item = deepcopy(row)
            item['file'] = item['file'].replace('videos/', 'shorts/', 1)
            item['key'] += '/short'
            item['snippet']['title'] += ' #Shorts'
            yield item


def plates(rows, vertical=False):
    PRIVATE.mkdir(exist_ok=True)
    exe = PRIVATE/'titles'
    swift = ROOT/'Titles.swift'
    if not exe.exists() or exe.stat().st_mtime < swift.stat().st_mtime:
        subprocess.run(['swiftc','-module-cache-path',PRIVATE/'cache','-O',swift,'-o',exe],check=True)
    (PRIVATE/'plates').mkdir(exist_ok=True)
    jobs = []
    for row in rows:
        code,pr=row['key'].split('/')
        video = text_for(code)['videos'][pr]
        jobs.append(dict(title=video['title'], subject=video['tags'][0], language=CATALOG['languages'][code],
                         code=code, cues=video['cues'],vertical=vertical,
                         path=str(PRIVATE/'plates'/f'{code}-{pr}-{"v" if vertical else "h"}')))
    subprocess.run([exe, ICON],input=json.dumps(jobs).encode(),check=True)

if __name__=='__main__':
    cli = argparse.ArgumentParser()
    cli.add_argument('--plates',action='store_true')
    cli.add_argument('--portrait',action='store_true')
    cli.add_argument('--only',nargs='+')
    args = cli.parse_args()
    data = manifest()
    (ROOT/'manifest.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    (ROOT/'shorts.json').write_text(json.dumps(list(portraits(data)),ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    print(f'{len(data)} localized descriptions, titles and keyword sets',flush=True)
    if args.plates:
        plates([v for v in data if not args.only or v['key'] in args.only],args.portrait)
