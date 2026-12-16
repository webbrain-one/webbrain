# Music for WebBrain

These compositions and recordings were created for the WebBrain tutorials with a generative coding assistant. All sounds are synthesized from scratch. No samples or external recordings are used.

| Recording | Title | Tempo |
| --- | --- | --- |
| lounge-1.wav | Window Seat | 76 BPM |
| lounge-2.wav | A Quiet Corner | 78 BPM |
| lounge-3.wav | Last Ferry | 74 BPM |
| switch.wav | Switch | 120 BPM |

## License

To the extent that rights apply, the original compositions and sound recordings are offered under [Creative Commons Attribution-ShareAlike 4.0 International](https://creativecommons.org/licenses/by-sa/4.0/). Credit WebBrain. This music license only covers the music.

Additional permission is granted to synchronize the music with video, trim it, fade it and mix it with narration while releasing the video under separate terms. Keep the music credit and license link with the video. ShareAlike continues to apply to the music and its musical adaptations.

Suggested credit for an edited recording, replacing TITLE with the track name.

> Music “TITLE” by WebBrain · CC BY-SA 4.0 · https://creativecommons.org/licenses/by-sa/4.0/ · Trimmed and mixed with narration.

## Render

Run `python3 score.py` with Python 3.10 or later, NumPy and SciPy. To render just one piece, run `python3 score.py 2`. The script writes 48 kHz stereo 16-bit PCM WAV files beside itself. Each arrangement uses a fixed random seed.

Run `python3 switch.py` with the same dependencies to render the 44-second website theme and six shorter edits at 44.1 kHz. The edits cut between bars and retain the ending. Match each edit to −17.8 LUFS for music-only videos. For narrated guides, lower the matched 30-second edit by 12 dB before mixing. The refreshed YouTube tutorials use this same 30-second arrangement.
