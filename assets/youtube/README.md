# WebBrain video editions

These editions use the ten 30-second recordings in [recordings](recordings). The footage is the real English browser panel. Each edition replaces the original title and caption strips with text in the target language. The narration follows four localized captions. The original instrumental “Switch” is [available under CC BY-SA 4.0](sound/MUSIC.md).

[Browse all 322 videos by language and topic](INDEX.md)

## Preview

The website and these recordings share the same browser footage. The YouTube English masters use a consistent Kokoro voice. The other 22 languages use OpenAI Marin. The descriptions identify the sample flashcard deck and the guided Travelodge session.

| Wikipedia flashcards | Frame |
| --- | --- |
| [Turkish, full screen recording](videos/tr/make-flashcards-from-wikipedia.mp4) | 1440 × 1080 |
| [Turkish, phone layout](shorts/tr/make-flashcards-from-wikipedia.mp4) | 1080 × 1920 |

## Editorial sources

- [catalog.json](catalog.json) pins the ten inputs by SHA-256, maps the extension locales to BCP 47 language tags, and records the original edit boundaries.
- [text](text) contains titles, tags, four spoken cues and an AI voice disclosure for every language. The optional readings in [pronunciations.json](pronunciations.json) spell out numbers and technical terms for the voice model. Each key uses language, case number and zero-based cue position. Recheck the reading and timing whenever a line changes.
- [manifest.json](manifest.json) contains the 230 standard output paths and their YouTube snippets. [shorts.json](shorts.json) adds 92 portrait editions of the flashcard, PubChem, property and hotel demos. These retain readable close-ups at phone width. The other six depend on fine print, long claims, tables or full hashes.
- The two manifests describe the video catalog. Only the upload ledger gives the publication status. A local SHA-256 list records videos that passed the technical checks. Review audio and text before publishing.

## Reproduce on a Mac

Use Python 3.11 or newer, FFmpeg with libx264, ffprobe and the Apple Swift command line tools. The music synthesizer also needs NumPy and SciPy. Run from this directory. WEBBRAIN_ROOT can point to an existing checkout with the same input hashes.

```sh
python3 -m unittest -q test_project test_youtube test_release
python3 sound/switch.py
python3 project.py
python3 render.py --mode proof --only tr/734
python3 render.py --mode proof --portrait --only tr/734
```

The proof workflow requires no account or network. It writes under the ignored private directory. Portrait framing stays clear of the lower platform controls. The screen is never horizontally stretched or center-cropped.

## Dub and mix

The voice step uses the paid OpenAI speech endpoint. Supply OPENAI_API_KEY through a local environment or use the hidden prompt. Never put keys, client JSON, upload URLs or tokens in version control. A language argument limits the request to ten source videos. With no argument, the script processes every non-English locale, four cues per video. The portrait mix shares this cache. English reuses the mastered audio from the pinned recordings.

```sh
python3 voice.py tr
python3 render.py --only tr/734
python3 render.py --portrait --only tr/734
```

Run the three commands without the language or case filters for the complete batch. Render checks codec, frame count, audio duration and available cue windows. It flags fast lines for listening and rejects lines needing more than 1.24× playback. If a line runs too long, rewrite it and regenerate the manifest and narration. Listen to examples in each language, especially names and technical terms. The horizontal masters belong in videos/<language> and vertical masters in shorts/<language>.

## YouTube

Enable YouTube Data API v3 in the intended Google Cloud project. Download the Desktop OAuth client into private/client.json with file permissions 0600. The first login asks for channel identity and upload permissions. It uses the standard browser consent screen and a one-time PKCE challenge. The client does not retrieve passwords. Choose the intended channel and check the returned ID before uploading.

```sh
python3 youtube.py --whoami
python3 youtube.py --channel CHANNEL_ID --visibility private --lang tr --case 734 --limit 1
```

Choose the intended visibility on the first upload. The single-edition uploader skips recorded videos on rerun and never changes their visibility. It compares the selected channel, file hash and metadata, asks YouTube to suppress subscriber notifications, and stores confirmed URLs in private/uploads.json. Set a batch limit and use --with-shorts to include vertical cuts. Add --rotate-topics to alternate subjects and languages. Search titles and tags describe each task in the spoken language. The opening lines of each description explain the example before linking to the matching use case. Titles within the footage can be shorter than the YouTube title. Keep the private directory between sessions. Resume after the applicable [quota reset](https://developers.google.com/youtube/v3/determine_quota_cost) or channel limit. If a completion is ambiguous, check Studio before retrying.

## Replace a published edition

Keep the previous upload ledger intact. Run `release.py` from a separate copy of the reviewed edition with the two manifests, localized text, media, and `youtube.py`. Keep its own private directory, outside Git.

1. Copy the previous receipts to `private/originals.json`. Only previously published keys belong there. Preserve the old directory and disable its publisher before starting the new one.
2. After reviewing each video, use the receipt returned by `youtube.candidate` with public visibility to pin both the reviewed media and outgoing metadata in `private/reviewed.json`, keyed by the exact manifest key. An encoder's `ready.json` alone cannot authorize a release.
3. In the original credential directory's parent, use the updated uploader with `python3 youtube.py --whoami --manage --reauthorize` for separate Google permission to update visibility. Confirm that both logins select the same channel.
4. Run `python3 release.py --credentials /path/to/original/private --channel CHANNEL_ID` for one step. Repeating it uses the saved cooldown, resumable session and verification records. It suppresses subscriber notifications and processes previously published keys first.

A replacement must be public, processed and match the intended channel, title and description before the old video can be unlisted. Uploads are recorded in `private/uploads.json`, verified results in `private/live.json` and the next run time in `private/release-status.json`. The process never deletes videos. After a stop, reconcile the affected upload in Studio, correct the issue and archive the stopped status file before restarting. Never discard an unresolved session or either receipts file.
