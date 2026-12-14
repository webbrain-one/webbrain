# WebBrain video editions

These editions use the ten 30-second recordings in [web/assets/use-cases](../../web/assets/use-cases). The footage is the real English browser panel. Each edition replaces the original title and caption strips with text in the target language. The voice script and the four caption cues match. The music is original and [available under CC BY-SA 4.0](sound/MUSIC.md).

[Browse all 322 videos by language and topic](INDEX.md)

## Preview

The Turkish pilot uses the OpenAI Marin voice. It was recorded in one take, split by hand at the pauses and synchronized to the four WebBrain cues. The other editions use separate voice recordings for the four shots.

| Wikipedia flashcards | Frame |
| --- | --- |
| [Turkish, full screen recording](videos/tr/make-flashcards-from-wikipedia.mp4) | 1440 × 1080 |
| [Turkish, phone layout](shorts/tr/make-flashcards-from-wikipedia.mp4) | 1080 × 1920 |

## Editorial sources

- [catalog.json](catalog.json) pins the ten inputs by SHA-256, maps the extension locales to BCP 47 language tags, and records the original edit boundaries.
- [text](text) contains titles, tags, four spoken cues and an AI voice disclosure for every language. Recheck voice timing whenever a line changes.
- [manifest.json](manifest.json) contains the 230 standard output paths and their YouTube snippets. [shorts.json](shorts.json) adds 92 portrait editions of the flashcard, PubChem, property and hotel demos. These retain readable close-ups at phone width. The other six depend on fine print, long claims, tables or full hashes.
- The two manifests describe the video catalog. Only the upload ledger gives the publication status. A local SHA-256 list records videos that passed the technical checks. Review audio and text before publishing.

## Reproduce on a Mac

Use Python 3.11 or newer, FFmpeg with libx264, ffprobe and the Apple Swift command line tools. The music synthesizer also needs NumPy and SciPy. Run from this directory. WEBBRAIN_ROOT can point to an existing checkout with the same input hashes.

```sh
python3 -m unittest -q test_project test_youtube
python3 sound/score.py
python3 project.py
python3 render.py --mode proof --only tr/734
python3 render.py --mode proof --portrait --only tr/734
```

The proof workflow requires no account or network. It writes under the ignored private directory. Portrait framing stays clear of the lower platform controls. The screen is never horizontally stretched or center-cropped.

## Dub and mix

The voice step uses the paid OpenAI speech endpoint. Supply OPENAI_API_KEY through a local environment or use the hidden prompt. Never put keys, client JSON, upload URLs or tokens in version control. A language argument limits the request to ten source videos. With no argument, the script processes all locales, four cues per video, with a cache that also supplies the portrait mix.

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

Choose the intended visibility on the first upload. The uploader will not duplicate a recorded video or change its visibility on rerun. It compares the selected channel, file hash and metadata, asks YouTube to suppress subscriber notifications, and stores confirmed URLs in private/uploads.json. Set a batch limit and use --with-shorts to include vertical cuts. Add --rotate-topics to alternate subjects and languages. Search titles and tags describe each task in the spoken language. The opening lines of each description explain the example before linking to the matching use case. Titles within the footage can be shorter than the YouTube title. Keep the private directory between sessions. Resume after the applicable [quota reset](https://developers.google.com/youtube/v3/determine_quota_cost) or channel limit. If a completion is ambiguous, check Studio before retrying.
