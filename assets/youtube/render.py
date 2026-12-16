"""Native-language, timed overlays and stereo dubbing for the recorded use cases."""
from concurrent.futures import ThreadPoolExecutor, as_completed
import argparse
import fcntl
import json
import os
import subprocess
from pathlib import Path
from project import PORTRAIT_CASES, PRIVATE, ROOT, DEMOS, RECORDINGS, digest, manifest, plates, TRACK
from voice import cue_path, spoken_lines

FF = ['ffmpeg','-nostdin','-hide_banner','-loglevel','error','-y','-filter_complex_threads','2']
def media(file):
    return json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json',file]))

def voice_paths(row):
    code, pr = row['key'].split('/')
    return [cue_path(code,pr,i,c) for i,c in enumerate(spoken_lines(code, pr))]

def render_image(row, vertical):
    code, pr = row['key'].split('/')
    d = DEMOS[int(pr)]
    aspect = 'v' if vertical else 'h'
    key = f'{code}-{pr}-{aspect}'
    beats = d['beats']
    target = PRIVATE/'video'/f'{key}.mp4'
    files = [PRIVATE/'plates'/f'{key}-{n}.png' for n in range(4)]
    # The project root is pinned by the source checksums in catalog.json.
    params = json.dumps([d, digest(Path(__file__)), *[digest(p) for p in files]])
    cache = target.with_suffix('.json')
    if target.exists() and cache.exists() and cache.read_text() == params:
        return target
    target.parent.mkdir(exist_ok=True)
    sequence = PRIVATE/'plates'/f'{key}.txt'
    # Use exact shot boundaries. Each input PNG defaults to a 25 Hz time base.
    sequence.write_text(''.join(f"file '{p.name}'\nduration {beats[i+1]-beats[i]:.3f}\n" for i,p in enumerate(files))+f"file '{files[-1].name}'\n")
    resized = ',scale=1080:576:flags=lanczos' if vertical else ''
    bg = '[1:v]fps=25,format=yuv420p[bg];'
    fg = '[0:v]crop=1440:768:0:114'+resized+',setsar=1[fg];'
    mix = f'[bg][fg]overlay=0:{518 if vertical else 114}:shortest=1,format=yuv420p[v]'
    temp = target.with_suffix('.part.mp4')
    subprocess.run(FF+['-threads','2','-i',RECORDINGS/(d['slug']+'.mp4'),'-f','concat','-safe','1','-i',sequence,
        '-filter_complex',bg+fg+mix,'-map','[v]','-an','-c:v','libx264','-threads','4','-preset','veryfast',
        '-crf','20','-pix_fmt','yuv420p','-t','30','-movflags','+faststart',temp],check=True)
    test = media(temp)['streams'][0]
    if int(test['nb_frames']) != 750 or (test['width'],test['height']) != ((1080,1920) if vertical else (1440,1080)):
        raise ValueError(f'{key} • unexpected dimensions or frame count')
    temp.replace(target)
    cache.write_text(params)
    return target

def speech_schedule(durations, beats):
    # Prefer a slight shift into a neighboring cue's quiet gap over rushed speech.
    # The time between adjacent spoken lines is always at least 200 ms.
    if len(durations) != 4 or any(not .55 <= n < 25 for n in durations):
        raise ValueError("Bad audio duration")
    for percentage in range(100, 125):
        cap = percentage / 100
        starts, rates = [], []
        cursor = 0.14
        for i,seconds in enumerate(durations):
            t = max(beats[i] + .14, cursor)
            remaining = beats[i+1] - t - .14
            if remaining <= 0 or t > beats[i]+1.45:
                break
            speed = min(cap, max(1,seconds/remaining))
            starts.append(t)
            rates.append(speed)
            cursor = t + seconds/speed + .20
        if len(starts) == 4 and cursor <= beats[-1] + .06:
            return list(zip(starts, rates))
    raise ValueError("Narration exceeds safe cue timing")


def mix(row, video, vertical, proof):
    code, pr = row['key'].split('/')
    d = DEMOS[int(pr)]
    track = ROOT/'sound'/'switch-30s.wav'
    dest = (PRIVATE/'proofs' if proof else ROOT)/row['file']
    if vertical:
        dest=dest.parent.parent.parent/'shorts'/code/dest.name
    dest.parent.mkdir(parents=True,exist_ok=True)
    tmp=dest.with_suffix('.part.mp4')
    # The English recordings already contain the approved website mix.
    if code == 'en' and not proof:
        source = RECORDINGS / (d['slug']+'.mp4')
        subprocess.run(FF+['-i',video,'-i',source,'-map','0:v','-map','1:a','-map_metadata','1',
                           '-metadata','title='+row['snippet']['title']+(' #Shorts' if vertical else ''),
                           '-c','copy','-movflags','+faststart',tmp],check=True)
        tmp.replace(dest)
        return dest
    wavs = [] if proof else voice_paths(row)
    audio = ['-i',track]
    filters = [f'[1:a]aresample=48000,atrim=duration=30,volume={-.5 if proof else -12.5}dB[bed]']
    joined = '[bed]'
    durations = [float(media(w)['format']['duration']) for w in wavs]
    timing = speech_schedule(durations,d['beats']) if durations else []
    for i, wave in enumerate(wavs):
        start,rate = timing[i]
        if rate > 1.16:
            print(f"Listen for speed: {code} {pr}, cue {i+1}, {rate:.2f}x",flush=True)
        offset = round(1000*start)
        audio += ['-i',wave]
        filters.append(f'[{i+2}:a]highpass=f=75,atempo={rate:.6f},loudnorm=I=-18:TP=-3:LRA=7,aresample=48000,pan=stereo|c0=c0|c1=c0,volume=-0.6dB,adelay={offset}:all=1[n{i}]')
        joined+=f'[n{i}]'
    filters.append(f'{joined}amix=inputs={1+len(wavs)}:normalize=0:duration=first,alimiter=limit=0.88:level=0:latency=1[a]')
    subprocess.run(FF+['-i',video]+audio+['-filter_complex',';'.join(filters),'-map','0:v','-map','[a]','-c:v','copy','-c:a','aac',
           '-b:a','256k','-ar','48000','-ac','2','-map_metadata','-1','-metadata','title='+row['snippet']['title']+(' #Shorts' if vertical else ''),
           '-metadata','artist=WebBrain','-metadata',f'comment=Music “{TRACK}” by WebBrain · CC BY-SA 4.0 · https://creativecommons.org/licenses/by-sa/4.0/ · Trimmed and mixed','-movflags','+faststart','-t','30',tmp],check=True)
    streams=media(tmp)['streams']
    if len(streams)!=2 or [s['codec_name'] for s in streams]!=['h264','aac'] or any(abs(float(s['duration'])-30)>.05 for s in streams):
        raise RuntimeError('Duration or codec check failed')
    tmp.replace(dest)
    return dest

def main():
    p = argparse.ArgumentParser()
    p.add_argument('--only',nargs='+',help='Example: tr/734 en/734')
    p.add_argument('--jobs',type=int,default=3)
    p.add_argument('--portrait',action='store_true')
    p.add_argument('--mode',choices=['proof','video','final'],default='final')
    args=p.parse_args()
    rows = [v for v in manifest() if not args.only or v['key'] in args.only]
    if args.portrait:
        rows = [r for r in rows if int(r["key"].split("/")[1]) in PORTRAIT_CASES]
    if not rows or (args.only and len(rows)!=len(set(args.only))):
        p.error('Unknown video')
    if args.mode == 'final':
        missing = [v['key'] for v in rows if not v['key'].startswith('en/') and not all(w.exists() for w in voice_paths(v))]
        if missing:
            p.error('Missing audio. Run voice.py for ' + ', '.join(missing))
    plates(rows,args.portrait)
    def produce(r):
        video=render_image(r,args.portrait)
        return video if args.mode=='video' else mix(r,video,args.portrait,args.mode=='proof')
    ready = PRIVATE/'ready.json'
    def record(updates):
        # The uploader and other aspect ratios must never race this ledger.
        with (PRIVATE/'youtube.lock').open('a') as lock:
            fcntl.flock(lock,fcntl.LOCK_EX)
            db=json.loads(ready.read_text()) if ready.exists() else {}
            for key,val in updates.items():
                if val is None:
                    db.pop(key,None)
                else:
                    db[key]=val
            temp=ready.with_suffix('.tmp')
            temp.write_text(json.dumps(db,indent=2)+'\n')
            temp.replace(ready)
    if args.mode=='final':
        record({r['file'].replace('videos/','shorts/',1) if args.portrait else r['file']:None for r in rows})
    issues = []
    with ThreadPoolExecutor(args.jobs) as pool:
        tasks = {pool.submit(produce,r):r for r in rows}
        for i,task in enumerate(as_completed(tasks),1):
            try:
                out = task.result()
                if args.mode=='final':
                    record({out.relative_to(ROOT).as_posix():digest(out)})
                print(i,len(rows),out.relative_to(ROOT),flush=True)
            except Exception as error:
                issues.append(tasks[task]['key'])
                print(tasks[task]['key'],error,flush=True)
    if issues:
        raise SystemExit(f'Check these renders: {issues}')
if __name__=='__main__':
    PRIVATE.mkdir(mode=0o700,exist_ok=True)
    with (PRIVATE/'render.lock').open('a') as lock:
        fcntl.flock(lock,fcntl.LOCK_EX)
        main()
