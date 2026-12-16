"""Render Switch, the original 120 BPM theme for the WebBrain website."""

from pathlib import Path

import numpy as np
from scipy.io.wavfile import write
from scipy.signal import butter, fftconvolve, sosfilt

SR = 44100
TAU = 2 * np.pi
# Bass note followed by the four voices of each chord, in MIDI notes.
CHORDS = [(38, 57, 60, 65, 69), (34, 53, 57, 62, 65),
          (41, 53, 57, 60, 67), (36, 55, 60, 64, 67)]


def band(signal, low, high):
    return sosfilt(butter(2, [low, high], btype='bandpass', fs=SR, output='sos'), signal)


def render():
    # Start at the same point in the noise sequence as the selected audition.
    rng = np.random.Generator(np.random.PCG64(9368).advance(14_580_527))
    mix = np.zeros((44 * SR, 2))

    def add(at, sound, gain, pan):
        start = round(at * SR)
        mix[start:start + len(sound)] += sound[:, None] * gain * np.sqrt([1 - pan, pan])

    def play(at, note, duration, gain, instrument, pan=.5):
        t = np.arange(round(duration * SR)) / SR
        phase = TAU * 440 * 2 ** ((note - 69) / 12) * t
        sin = np.sin

        def envelope(attack, decay, release=.045):
            return (1 - np.exp(-t / attack)) * np.exp(-t * decay) * np.clip((duration - t) / release, 0, 1)

        if instrument == 'pad':
            sound = (sin(phase + .16 * sin(TAU * 2 * t)) + .47 * sin(phase * .995)
                     + .42 * sin(phase * 1.003) + .26 * sin(phase * 2.005)
                     + .17 * sin(phase * 3.009)) * envelope(.46, .19, 1.1)
        elif instrument == 'pluck':
            sound = (sin(phase + 1.8 * sin(2 * phase) * np.exp(-t * 17))
                     + .3 * sin(phase * 2.003) + .14 * sin(phase * 3.001)) * envelope(.003, 5)
        elif instrument == 'bell':
            sound = (sin(phase) + .16 * sin(phase * 3.02) * np.exp(-t * 4)
                     + .26 * sin(phase * 2.015)) * envelope(.008, 2.4, .16)
        elif instrument == 'bass':
            sound = (sin(phase) + .28 * sin(phase * 2) + .18 * sin(phase * 3)) * envelope(.015, .85, .08)
        else:
            raise ValueError(instrument)
        add(at, sound, gain, pan)

    def beat(at, kind, gain, pan=.5):
        t = np.arange(int(SR * .52)) / SR
        noise = rng.normal(size=len(t))
        if kind == 'kick':
            sound = np.sin(TAU * (50 * t + 3.5 * (1 - np.exp(-40 * t)))) * np.exp(-t * 12)
        elif kind == 'tap':
            sound = (band(noise, 680, 4000) + .47 * np.sin(TAU * 212 * t)) * np.exp(-t * 26)
        elif kind == 'hat':
            sound = band(noise, 7200, 14600) * np.exp(-t * 35)
        else:
            raise ValueError(kind)
        add(at, sound, gain, pan)

    for bar in range(21):
        start = 2 * bar
        closing = bar == 20
        bass, *chord = CHORDS[2 if closing else bar % 4]
        for i, note in enumerate(chord):
            play(start + .01 * i, note, 2.55, .075, 'pad', .26 + .15 * i)
            play(start + (.11 if closing else .008) * i, note, 1.2, .106, 'pluck', .25 + .15 * i)
        if closing:
            play(start, bass, 2.85, .22, 'bass')
            play(start + .35, 77, 3, .13, 'bell')
            break

        for i, offset in enumerate([0, .75, 1.375, 1.75]):
            if bar in (3, 11, 19) and i > 1:
                break
            play(start + offset, bass + [0, 12, 0, 7][i], .42 if i else .6,
                 .112 if i == 1 else .19, 'bass')

        for i, offset in enumerate([.26, .63, 1.135, 1.515, 1.766]):
            if 8 <= bar <= 11 and i % 2:
                continue
            note = chord[[1, 3, 2, 1, 2][i]] + 12
            gain = .095 if i % 2 else .054
            play(start + offset, note, .6, gain, 'pluck', .33)
            play(start + offset + .375, note, .5, gain * .26, 'pluck', .85)

        if bar in (8, 9):
            continue
        for offset in ([0, .75, 1.25] if bar % 2 else [0, 1.25]):
            beat(start + offset, 'kick', .36)
        for offset in [.51, 1.51]:
            beat(start + offset, 'tap', .16)
            beat(start + offset + .012, 'tap', .08, .69)
        for i in range(8):
            beat(start + .25 * i + rng.uniform(0, .007), 'hat', .046 if i % 2 else .009, .35 if i % 3 else .73)

    # Stereo room response and a fade through the final chord.
    t = np.arange(SR * 3) / SR
    for channel in range(2):
        impulse = band(rng.normal(size=len(t)), 120, 5400) * np.exp(-4.1 * t) * .0023 * (1 - np.exp(-t * 40))
        mix[:, channel] += fftconvolve(mix[:, channel], impulse)[:len(mix)]
    fade = np.clip((len(mix) - np.arange(len(mix)))[:, None] / SR / 2.13, 0, 1)
    return (np.tanh(mix * 1.26) * fade * 30000).astype('int16')


def short_edits(master):
    # Remove whole bars while keeping the opening and the closing cadence.
    overlap = round(.022 * SR)
    fade = np.linspace(0, 1, overlap)[:, None]
    for length, cut, resume in [(14, 8, 38), (16, 8, 36), (20, 16, 40),
                                (21.5, 16, 38), (24, 16, 36), (30, 24, 38)]:
        intro = master[:cut * SR].astype(float)
        ending = master[resume * SR - overlap:]
        intro[-overlap:] = intro[-overlap:] * (1 - fade) + ending[:overlap] * fade
        edit = np.concatenate([intro, ending[overlap:]])
        if len(edit) > length * SR:
            edit = edit[:round(length * SR)]
            edit[-SR:] *= np.linspace(1, 0, SR)[:, None]
        yield length, np.round(edit).astype('int16')


if __name__ == '__main__':
    master = render()
    write(Path(__file__).with_name('switch.wav'), SR, master)
    for length, edit in short_edits(master):
        write(Path(__file__).with_name(f'switch-{length}s.wav'), SR, edit)
