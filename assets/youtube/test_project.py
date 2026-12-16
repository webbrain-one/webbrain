"""Offline checks using only published media and localized source text."""
import json
import unittest
from pathlib import Path
from unittest.mock import patch

import project as pj
import render
import youtube
from voice import LANGS, cue_path, spoken_lines


class LocalizedCases(unittest.TestCase):
    def test_language_mapping(self):
        locales = pj.REPO/'src'/'chrome'/'_locales'
        canonical = {'pt_BR':'pt','zh_CN':'zh','fil':'tl'}
        present = {canonical.get(p.name,p.name) for p in locales.iterdir() if (p/'messages.json').exists()}
        self.assertEqual(present, set(LANGS))

    def test_localization(self):
        for code in LANGS:
            doc = pj.text_for(code)
            self.assertEqual(set(map(int,doc['videos'])), set(pj.DEMOS))
            self.assertTrue(doc['disclosure'])
            for pr, video in doc['videos'].items():
                with self.subTest(code=code,pr=pr):
                    self.assertEqual(4,len(set(video['cues'])))
                    mentions = ' '.join(video['cues']).count('WebBrain')
                    if pr == '734':
                        self.assertIn(mentions, (0, 1))
                        self.assertIn('WebBrain', video['note'])
                    else:
                        self.assertEqual(1, mentions)
                    if pr == '742':
                        self.assertIn('Travelodge', str(video))
                        self.assertNotIn('Booking.com', str(video))
                    self.assertTrue(4<=len(set(video['tags']))<=6)

    def test_source_videos(self):
        path=pj.REPO/'web'/'build'/'use-cases.json'
        pages=json.loads(path.read_text())
        self.assertEqual({v['pr']:v['slug'] for v in pages},{k:v['slug'] for k,v in pj.DEMOS.items()})
        for v in pj.DEMOS.values():
            self.assertEqual(sorted(set(v['beats'])),v['beats'])
            self.assertEqual(v['beats'][-1],30)

    def test_export(self):
        data = pj.manifest()
        self.assertEqual(len(data),len(LANGS)*len(pj.DEMOS))
        self.assertEqual(data,json.loads((pj.ROOT/'manifest.json').read_text()))
        vertical=list(pj.portraits(data))
        self.assertEqual(len(vertical),len(LANGS)*len(pj.PORTRAIT_CASES))
        self.assertEqual(vertical,json.loads((pj.ROOT/'shorts.json').read_text()))
        rows=data+vertical
        self.assertEqual(len(rows),len({v['file'] for v in rows}))
        self.assertEqual(len(rows),len({v['key'] for v in rows}))
        for row in rows:
            lang,pr,*_ = row['key'].split('/')
            s=row['snippet']
            self.assertIn(pj.DEMOS[int(pr)]['slug'],s['description'])
            self.assertIn(pj.text_for(lang)['disclosure'],s['description'])
            self.assertIn('Switch · WebBrain', s['description'])
            note = pj.text_for(lang)['videos'][pr].get('note')
            if note:
                self.assertIn(note, s['description'])
            self.assertEqual(s['defaultAudioLanguage'],pj.CATALOG['languages'][lang])
            self.assertLessEqual(len(s['title']),100)

    def test_publication_order(self):
        rows = pj.manifest()
        ordered = youtube.rotation(rows+list(pj.portraits(rows)))
        self.assertEqual(len(ordered),322)
        self.assertEqual(len({row['key'].split('/')[1] for row in ordered[:10]}),10)
        for i in range(0,322,23):
            self.assertEqual({row['key'].split('/')[0] for row in ordered[i:i+23]},set(LANGS))

    def test_search_snippets(self):
        for row in pj.manifest():
            info = row['snippet']
            self.assertFalse(info['description'].startswith('https:'))
            self.assertEqual(info['defaultLanguage'],info['defaultAudioLanguage'])
            self.assertIn('WebBrain',info['tags'])
            self.assertEqual(len(info['tags']),len(set(info['tags'])))
            self.assertLessEqual(len(info['title'])+8,100)

    def test_spoken_lines(self):
        fixes = json.loads((pj.ROOT/'pronunciations.json').read_text())
        for key, line in fixes.items():
            lang, pr, index = key.split('/')
            self.assertIn(lang, LANGS)
            self.assertTrue(line.strip())
            self.assertEqual(spoken_lines(lang, pr)[int(index)], line)

    def test_narration_timing(self):
        beats=[0,5,12,20,30]
        starts=render.speech_schedule([5.4,4,6,8],beats)
        self.assertGreaterEqual(starts[1][0],starts[0][0]+5.4/starts[0][1]+.2)
        self.assertTrue(all(1<=rate<=1.24 for t,rate in starts))
        for durations in ([1,2,3,20], [0,2,3,4], [1,2,3]):
            with self.assertRaises(ValueError):
                render.speech_schedule(durations,beats)

    def test_audio_cache(self):
        self.assertNotEqual(cue_path('de',734,0,'a'),cue_path('de',734,0,'b'))


if __name__=='__main__':
    unittest.main()
