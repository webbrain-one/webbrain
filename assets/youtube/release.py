#!/usr/bin/env python3
"""Publish a reviewed edition and retire only its verified predecessors.

Run against an immutable release directory, with a separate ledger for each
edition. Keep credentials outside the release. The scheduler may invoke this
repeatedly, including after a sleep or a reboot. No network while paused.
"""
import argparse
import datetime as dt
import fcntl
import os
from pathlib import Path
import time
from zoneinfo import ZoneInfo

import youtube as yt


def optional(path):
    return yt.read(path) if path.exists() else {}


def cooldown(kind, now):
    if kind == 'channel':
        return now + 24 * 3600 + 300
    if kind == 'rate':
        return now + 300
    pacific = dt.datetime.fromtimestamp(now, ZoneInfo('America/Los_Angeles'))
    return (pacific + dt.timedelta(days=1)).replace(hour=0, minute=5, second=0, microsecond=0).timestamp()


def checked(root, row, approvals, channel):
    key, path = row['key'], row['file']
    review = approvals[key]
    item = yt.candidate(root, row, {path: review['sha256']}, 'public')
    if not item or item[2] != review:
        raise yt.Stop(f'File or metadata changed after review for {key}.')
    data, body, receipt = item
    return data, body, dict(receipt, channelId=channel, requested='public')


def ledger_check(rows, approvals, old, sent, live, channel):
    files = {row['key']: row['file'] for row in rows}
    if len(files) != len(rows) or len(set(files.values())) != len(files):
        raise yt.Stop('Duplicate catalog key or path.')
    if not (live.keys() <= sent.keys() <= approvals.keys() <= files.keys() and old.keys() <= files.keys()):
        raise yt.Stop('Unexpected keys in approval or upload ledger.')
    ids, hashes = set(), set()
    for ledger in (old, sent):
        for key, r in ledger.items():
            if (not r.get('verified') or r.get('channelId') != channel
                    or r.get('privacyStatus') != 'public' or r.get('key') != key
                    or r.get('file') != files[key] or not yt.VIDEO_ID.fullmatch(r.get('id',''))
                    or r['id'] in ids or r['sha256'] in hashes):
                raise yt.Stop(f'Unexpected or duplicate upload receipt for {key}.')
            ids.add(r['id'])
            hashes.add(r['sha256'])
    for key, r in sent.items():
        if any(r.get(k) != v for k, v in approvals[key].items()):
            raise yt.Stop(f'Upload receipt differs from review for {key}.')
    for key, result in live.items():
        if (result['id'] != sent[key]['id'] or result.get('old') != old.get(key, {}).get('id')
                or result.get('status') != ('unlisted' if key in old else 'public')):
            raise yt.Stop(f'Inconsistent verification record for {key}.')


def account(directory, channel, manage=False):
    if not (directory / ('manage-token.json' if manage else 'token.json')).is_file():
        raise yt.Stop('Missing authorization. Complete the interactive login first.')
    auth, actual, _ = yt.login(directory, manage=manage)
    if actual.get('id') != channel:
        raise yt.Stop('Wrong YouTube channel. No changes made.')
    return auth


def finish(auth, manager, row, channel, previous, sent, state, live, timeout=300):
    key = row['key']
    receipt = sent[key]
    end = time.monotonic() + timeout
    while True:
        v = yt.video_statuses(auth, [receipt['id']]).get(receipt['id'])
        if yt._public(v, channel):
            snippet = v['snippet']
            if (snippet.get('title') != row['snippet']['title']
                    or snippet.get('description','').strip() != row['snippet']['description'].strip()):
                raise yt.Stop(f'Metadata mismatch for {key}. Original unchanged.')
            break
        if time.monotonic() >= end:
            return False
        time.sleep(12)
    status = 'public'
    if previous:
        status = yt.unlist_replaced(manager, channel, previous, receipt)
    live[key] = dict(id=receipt['id'], old=previous['id'] if previous else None, status=status)
    yt.save(state/'live.json', live)
    print(key, 'live', receipt['url'], 'original', status if previous else 'none', flush=True)
    return True


def run(root, credentials, channel, limit):
    state = root/'private'
    rows = yt.rotation(yt.read(root/'manifest.json') + yt.read(root/'shorts.json'))
    reviews = yt.read(state/'reviewed.json')
    old = yt.read(state/'originals.json')
    sent = optional(state/'uploads.json')
    live = optional(state/'live.json')
    ledger_check(rows, reviews, old, sent, live, channel)
    if (state/'originals.json').resolve() == (state/'uploads.json').resolve():
        raise yt.Stop('Use a separate edition ledger.')
    if credentials != state and (credentials/'uploads.json').exists() and yt.read(credentials/'uploads.json') != old:
        raise yt.Stop('Original uploader changed. Reconcile its receipts before continuing.')
    if len(live) == len(rows):
        return 'complete', 0
    pause = optional(state/'limit.json')
    if pause:
        after = cooldown(pause['kind'], pause['time'])
        if time.time() < after:
            return 'waiting for ' + pause['kind'], after
        (state/'limit.json').unlink()
    pending = optional(state/'session.json').get('receipt', {}).get('key')
    if pending and (pending not in reviews or pending in sent):
        raise yt.Stop('Check ambiguous upload session in Studio.')
    # Unfinished transfers and processed-but-unverified videos come first.
    eligible = [row for row in rows if row['key'] in reviews and row['key'] not in live]
    eligible.sort(key=lambda row: (row['key'] not in sent, row['key'] != pending, row['key'] not in old))
    if not eligible:
        return 'waiting for review', 0
    auth = account(credentials, channel)
    manager = None
    for row in eligible[:limit]:
        key = row['key']
        previous = old.get(key)
        data, body, receipt = checked(root, row, reviews, channel)
        if previous and manager is None:
            manager = account(credentials, channel, manage=True)
        if key not in sent:
            if any(r['sha256'] == receipt['sha256'] for r in [*old.values(), *sent.values()]):
                raise yt.Stop(f'Duplicate bytes for {key}.')
            if previous and not yt.verify_public(auth, channel, previous['id']):
                raise yt.Stop(f'Original {key} is no longer public. Check Studio.')
            yt.publish(state, auth, receipt, data, body, sent)
        if not finish(auth, manager, row, channel, previous, sent, state, live):
            return 'processing ' + key, time.time() + 300
    return ('complete', 0) if len(live) == len(rows) else ('next batch', time.time() + 60)


def tick(root, credentials, channel, limit):
    state = root/'private'
    status = state/'release-status.json'
    last = optional(status)
    now = time.time()
    if last.get('state') in {'complete', 'stopped'} or last.get('next', 0) > now:
        return last
    try:
        message, after = run(root, credentials, channel, limit)
    except yt.Limit as error:
        yt.save(state/'limit.json', dict(time=now, kind=error.kind))
        message, after = 'waiting for ' + error.kind, cooldown(error.kind, time.time())
    except yt.NETWORK:
        message, after = 'network retry', time.time()+900
    except yt.Stop as error:
        message, after = 'stopped', 0
        print(str(error), flush=True)
    result = dict(state=message, next=after, checked=time.time(),
                  sent=len(optional(state/'uploads.json')), live=len(optional(state/'live.json')),
                  reviewed=len(yt.read(state/'reviewed.json')))
    yt.save(status, result)
    print(result, flush=True)
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--credentials', type=Path, required=True)
    parser.add_argument('--channel', required=True)
    parser.add_argument('--limit', default=1, type=int, choices=range(1, 11))
    args = parser.parse_args()
    root = Path(__file__).resolve().parent
    os.umask(0o077)
    with (root/'private'/'youtube.lock').open('a') as lock:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            return
        result = tick(root, args.credentials.resolve(), args.channel, args.limit)
        if result['state'] == 'stopped':
            raise SystemExit(1)


if __name__ == '__main__':
    main()
