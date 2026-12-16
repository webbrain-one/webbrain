"""Generate cached, per-cue WebBrain narration with OpenAI, never store the key."""
import concurrent.futures as futures
import getpass
import fcntl
import hashlib
import io
import json
import os
import sys
import time
import urllib.error
import urllib.request
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parent
LANGS = dict(zip('en tr es zh ja pt fr de ar hi ru uk ko id th ms tl he vi nl pl fa bn'.split(),
                 'American-English Turkish European-Spanish Mandarin-Chinese Japanese Brazilian-Portuguese French German Modern-Standard-Arabic Hindi Russian Ukrainian Korean Indonesian Thai Malay Filipino Hebrew Vietnamese Dutch Polish Persian Bengali'.split()))
MODEL = 'gpt-4o-mini-tts'
SPEAKER = 'marin'
ENDPOINT = 'https://api.openai.com/v1/audio/speech'


def direction(lang):
    return f'Speak only the supplied line in native {LANGS[lang].replace("-", " ")}. Calm, clear, friendly tutorial narration. Conversational, confident, moderate pace, minimal pauses. No preamble. Pronounce WebBrain as Web Brain. No extra words or sound effects.'


def cue_path(lang, pr, number, line):
    key = hashlib.sha256((MODEL + SPEAKER + lang + direction(lang) + line).encode()).hexdigest()[:12]
    return ROOT / 'private' / 'voice' / lang / f'{pr}-{number}-{key}.wav'


def script(lang, pr):
    return json.loads((ROOT/'text'/f'{lang}.json').read_text(encoding='utf-8'))['videos'][str(pr)]


def spoken_lines(lang, pr):
    # Spell out only the readings that needed correction during review.
    # Keep the user-facing digits in the captions and description.
    cues = script(lang, pr)['cues']
    readings = json.loads((ROOT/'pronunciations.json').read_text(encoding='utf-8'))
    return [readings.get(f'{lang}/{pr}/{n}', text) for n, text in enumerate(cues)]


def validate_audio(data):
    with wave.open(io.BytesIO(data)) as w:
        frames = w.readframes(w.getframerate()*30)
        seconds = len(frames)/(w.getnchannels()*w.getsampwidth()*w.getframerate())
        if not 0.55 <= seconds < 25 or not any(frames):
            raise ValueError('Invalid audio duration or silent response')


def utterance(lang, pr, number, line, key):
    output = cue_path(lang, pr, number, line)
    if output.is_file():
        try:
            validate_audio(output.read_bytes())
            return
        except (ValueError, EOFError, wave.Error):
            pass
    body = {
        'model': MODEL, 'voice': SPEAKER, 'input': line, 'response_format': 'wav',
        'instructions': direction(lang),
    }
    req = urllib.request.Request(ENDPOINT, json.dumps(body).encode(), {
        'Authorization': 'Bearer ' + key, 'Content-Type': 'application/json'
    })
    for attempt in range(5):
        try:
            with urllib.request.urlopen(req, timeout=90) as response:
                data = response.read()
            try:
                validate_audio(data)
            except (ValueError, EOFError, wave.Error):
                if attempt >= 2:
                    return f'{lang}/{pr}/{number} invalid WAV'
                time.sleep(2**attempt)
                continue
            output.parent.mkdir(parents=True, exist_ok=True)
            tmp = output.with_suffix('.tmp')
            tmp.write_bytes(data)
            tmp.replace(output)
            return
        except urllib.error.HTTPError as err:
            try:
                code = json.loads(err.read()).get('error', {}).get('code')
            except (ValueError, AttributeError):
                code = None
            if err.code not in (429, 500, 502, 503, 504) or code in ('insufficient_quota','billing_hard_limit_reached') or attempt == 4:
                raise RuntimeError(f'OpenAI HTTP {err.code} ({code or "request failed"})') from None
            after = err.headers.get('Retry-After','0') or '0'
            try:
                pause = float(after)
            except ValueError:
                pause = 0
            time.sleep(min(90, max(5 * 2**attempt, pause)))
        except (TimeoutError, urllib.error.URLError):
            if attempt == 4:
                raise RuntimeError('OpenAI connection failed') from None
            time.sleep(2**attempt)


def batch(languages, cases, key):
    # Keep only four requests in flight. Authentication errors halt the queue.
    failures = []
    with futures.ThreadPoolExecutor(4) as pool:
        for pr in cases:
            for lang in languages:
                data = script(lang, pr)
                if len(data['cues']) != 4:
                    raise ValueError('Expected exactly four cues')
                jobs = [pool.submit(utterance, lang, pr, i, line, key) for i, line in enumerate(spoken_lines(lang, pr))]
                for task in jobs:
                    failure = task.result()
                    if failure:
                        failures.append(failure)
                        print('Will revisit:',failure,flush=True)
                print(f'{lang:>3}  {pr}  {data["title"]}', flush=True)


    if failures:
        (ROOT/'private'/'voice-retry.json').write_text(json.dumps(failures))
        raise RuntimeError('Missing cues: '+', '.join(failures))


def main():
    os.umask(0o077)
    (ROOT/'private').mkdir(exist_ok=True)
    languages = sys.argv[1:] or [lang for lang in LANGS if lang != 'en']
    if 'en' in languages:
        raise SystemExit('English narration is already mixed in recordings/.')
    if set(languages) - set(LANGS):
        raise SystemExit('Unknown locale')
    print('WebBrain • OpenAI speech • '+str(len(languages)*10)+' videos, 4 cues per video')
    key = os.environ.get('OPENAI_API_KEY') or getpass.getpass('OpenAI API key (hidden, sent only to api.openai.com): ').strip()
    if not key:
        raise SystemExit('No API key')
    order = [734,733,735,736,737,738,739,740,741,742]
    status = ROOT/'private'/'voice.status'
    status.write_text('Started')
    try:
        # Authenticate on one short sentence before starting concurrent jobs.
        first = languages[0]
        utterance(first,734,0,spoken_lines(first,734)[0],key)
        status.write_text('First cue ready')
        until = time.monotonic()+900
        while not all((ROOT/'text'/f'{lang}.json').is_file() for lang in languages):
            if time.monotonic()>until:
                raise RuntimeError('Some locales are missing. Retry after translation.')
            time.sleep(5)
        batch(languages, order, key)
        status.write_text('Finished')
    except Exception as err:
        msg = str(err) if isinstance(err, RuntimeError) else type(err).__name__
        status.write_text(msg)
        raise SystemExit('Speech stopped: '+msg+' • Retrying reuses completed cues.') from None

if __name__ == '__main__':
    (ROOT/'private').mkdir(exist_ok=True, mode=0o700)
    with (ROOT/'private'/'speech.lock').open('a') as lock:
        try:
            fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
        except BlockingIOError:
            raise SystemExit('A batch is already recording.') from None
        main()
