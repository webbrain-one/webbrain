"""Checks for the replacement queue. All network access is mocked."""
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest import TestCase
from unittest.mock import patch

import hashlib
import release
import youtube as yt


class Replacement(TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name).resolve()
        self.state = self.root/'private'
        self.state.mkdir()
        self.key = 'en/734'
        self.channel = 'UCexample'
        self.name = 'videos/en/cards.mp4'
        self.path = self.root/self.name
        self.path.parent.mkdir(parents=True)
        self.path.write_bytes(b'new-frames')
        self.row = dict(key=self.key, file=self.name, snippet=dict(
            title='Flashcards', description='This video uses AI-generated narration.',
            tags=['Wikipedia'], categoryId='28', defaultLanguage='en', defaultAudioLanguage='en'))
        yt.save(self.root/'manifest.json', [self.row])
        yt.save(self.root/'shorts.json', [])
        _, _, review = yt.candidate(self.root, self.row, {self.name:hashlib.sha256(b'new-frames').hexdigest()}, 'public')
        self.approval = {self.key:review}
        self.old = dict(review, id='abcde123456', channelId=self.channel, verified=True,
                        privacyStatus='public', sha256='old')
        self.fresh = dict(review, id='fghij123456', channelId=self.channel, verified=True,
                          privacyStatus='public', url='local-test')
        yt.save(self.state/'reviewed.json', self.approval)
        yt.save(self.state/'originals.json', {self.key:self.old})
        self.account = self.mock('release.account',return_value={})
        self.mock('youtube.request',side_effect=AssertionError('Network disabled'))
        self.mock('builtins.print')
        self.unlist = self.mock('youtube.unlist_replaced', return_value='unlisted')
        self.submit = self.mock('youtube.publish',side_effect=AssertionError('Unexpected upload'))

    def mock(self, path, **kwargs):
        obj = patch(path,**kwargs)
        self.addCleanup(obj.stop)
        return obj.start()

    def tick(self):
        return release.tick(self.root, self.state, self.channel, 1)['state']

    def sent(self, status='processed', title='Flashcards'):
        yt.save(self.state/'uploads.json', {self.key:self.fresh})
        video = dict(id=self.fresh['id'], snippet=dict(self.row['snippet'],channelId=self.channel,title=title),
                     status={'uploadStatus':status,'privacyStatus':'public'})
        return self.mock('youtube.video_statuses',return_value={video['id']:video})

    def test_review_required(self):
        yt.save(self.state/'reviewed.json', {})
        self.assertEqual(self.tick(), 'waiting for review')
        self.account.assert_not_called()

    def test_changed_bytes(self):
        self.path.write_bytes(b'another-video')
        self.assertEqual(self.tick(), 'stopped')
        self.submit.assert_not_called()

    def test_changed_metadata(self):
        self.row['snippet']['title']='Other'
        yt.save(self.root/'manifest.json',[self.row])
        self.assertEqual(self.tick(), 'stopped')
        self.submit.assert_not_called()

    def test_recover_after_upload(self):
        self.sent()
        self.assertEqual(self.tick(), 'complete')
        self.assertEqual(self.tick(), 'complete')
        self.unlist.assert_called_once_with({}, self.channel, self.old, self.fresh)
        self.submit.assert_not_called()

    def test_wrong_content_does_not_retire_original(self):
        self.sent(title='Unexpected video')
        self.assertEqual(self.tick(), 'stopped')
        self.unlist.assert_not_called()

    def test_processing_gets_another_check(self):
        self.sent(status='uploaded')
        self.mock('release.time.monotonic', side_effect=[1, 302])
        self.assertEqual(self.tick(),'processing en/734')
        self.unlist.assert_not_called()

    def test_transient_verification_retries_later_and_recovers(self):
        statuses = self.sent()
        statuses.side_effect = yt.Transient('Google returned HTTP 503 during videos.list.')
        self.assertEqual(self.tick(), 'network retry')
        saved = yt.read(self.state/'release-status.json')
        self.assertGreater(saved['next'], release.time.time()+800)
        self.assertEqual(self.tick(), 'network retry')
        self.assertEqual(statuses.call_count, 1)
        statuses.side_effect = None
        yt.save(self.state/'release-status.json', dict(saved, next=0))
        self.assertEqual(self.tick(), 'complete')
        self.unlist.assert_called_once_with({}, self.channel, self.old, self.fresh)

    def test_persisted_limit(self):
        self.mock('youtube.verify_public',return_value=True)
        self.submit.side_effect=yt.Limit('channel')
        self.assertEqual(self.tick(),'waiting for channel')
        self.assertGreater(yt.read(self.state/'release-status.json')['next'],release.time.time()+86400)
        self.assertEqual(self.tick(),'waiting for channel')
        self.submit.assert_called_once()
        self.unlist.assert_not_called()

    def test_no_reuse(self):
        previous = dict(self.old,sha256=self.fresh['sha256'])
        yt.save(self.state/'originals.json',{self.key:previous})
        self.assertEqual(self.tick(),'stopped')
        self.submit.assert_not_called()

    def test_skip_management_for_new_editions(self):
        self.sent()
        yt.save(self.state/'originals.json',{})
        self.assertEqual(self.tick(),'complete')
        self.unlist.assert_not_called()
        self.account.assert_called_once()

    def test_no_wrong_channel(self):
        self.sent()
        self.channel='OtherChannel'
        self.assertEqual(self.tick(),'stopped')
        self.unlist.assert_not_called()
