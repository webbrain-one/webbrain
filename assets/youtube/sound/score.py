"""Render three original lounge pieces. Run python3 score.py [1 2 3] using NumPy and SciPy."""

from pathlib import Path
import sys
import numpy as np
from scipy.io.wavfile import write
from scipy.signal import butter, fftconvolve, sosfilt

SR = 48000
TAU = 2 * np.pi

# Bass and voicings, low to high, in MIDI notes. Each slash divides a bar in two.
CHORDS = {
    'F': (41, 57, 60, 64, 67), 'Gm': (43, 58, 62, 65, 69),
    'Am': (45, 55, 60, 64, 69), 'D7': (38, 54, 60, 64, 69),
    'C7': (36, 58, 62, 64, 69), 'Cm': (36, 58, 62, 63, 67),
    'F7': (41, 57, 63, 67, 72), 'Bb': (34, 57, 60, 62, 65),
    'Bbm': (34, 55, 61, 65, 72), 'F6': (41, 57, 60, 62, 67),
    'G': (43, 54, 59, 62, 69), 'F#m': (42, 57, 61, 64, 68),
    'Em': (40, 55, 59, 62, 66), 'A7': (45, 55, 59, 61, 66),
    'D': (38, 54, 57, 61, 64), 'F#7': (42, 58, 61, 64, 68),
    'Bm': (35, 57, 61, 62, 66), 'E7': (40, 56, 59, 62, 66),
    'D6': (38, 54, 57, 59, 64), 'Dm': (38, 53, 57, 60, 64),
    'G7': (43, 53, 59, 62, 69), 'Asus': (45, 55, 59, 62, 64),
    'Dm6': (38, 53, 57, 59, 64), 'A': (45, 55, 57, 61, 64),
}

# Lead cells use eighth-note positions. A dot lets the instrument ring.
SONGS = [
    ('Window Seat', 76, .51,
     'F Gm Am D7 Gm C7 F Cm/F7 Bb Bbm Am D7 Gm C7 F6 F',
     ['..C.A.G.', '.A.B.D..', 'E..C..G.', '....A...',
      '.D..C.B.', 'A.G..e..', '..G.A.C.', '.......C',
      'D..F.D..', '..c.C...', '.E.C..A.', '....A.f.',
      'G..A.B..', 'A..G..e.', 'h..A..G.', '........']),
    ('A Quiet Corner', 78, .54,
     'G F#m Em A7 D F#7 Bm Am/D7 G F#m Em A7 Bm E7 Em/A7 D6',
     ['.B..D.F.', '..E..C..', 'B.G...F.', '....E...',
      '..A..F.E', '.C..a...', '.D.F..E.', '...G.F..',
      '.B..A.D.', '..C.A...', 'G..B..D.', '..C..B..',
      'F..A..D.', '....B.g.', 'G..F.E..', 'D.......']),
    ('Last Ferry', 74, .585,
     'Dm Am Bb C7 Dm Am Gm Asus/A Dm Em F G7 Gm A7 Dm Dm6',
     ['...A.C.E', '...C..G.', 'F..A..D.', '...C....',
      'A..F..E.', '....G...', '..D..B.A', 'G..E....',
      '..A.C.D.', '.b..G...', '..G.A.C.', 'b..A.G..',
      '.F.D..B.', 'A.G..E..', 'F..E..D.', '........']),
]
# B is flat on tracks 1 and 3, C and F are sharp on track 2.
PITCH = [dict(G=67, A=69, B=70, C=72, D=74, E=76, F=77, c=73, f=66, e=64, h=65),
         dict(D=74, E=76, F=78, G=79, A=69, B=71, C=73, g=68, a=70),
         dict(D=74, E=76, F=77, G=67, A=69, B=70, b=71, C=72)]
RHYTHM = [[(0, 1.66), (2.52, .94)], [(0, 1.1), (1.54, 1.75)], [(0, 2.18), (2.59, .88)]]


def render(number):
    k = number - 1
    name, tempo, offbeat, progression, melody = SONGS[k]
    bars = progression.split()
    beat = 60 / tempo
    duration = 64 * beat + 3.1
    mix = np.zeros((round(duration * SR), 2))
    rng = np.random.default_rng(7310 + k)

    def place(pos, wave, pan=0):
        start = round((.078 + pos * beat + rng.normal(0, .007)) * SR)
        part = mix[start:start + len(wave)]
        part += wave[:len(part), None] * np.sqrt([1 - pan, 1 + pan]) * rng.uniform(.94, 1.06)

    def note(pos, key, length, level, pan=0., kind='keys'):
        hold = length * beat
        low = kind == 'bass'
        lead = kind == 'lead'
        release = .065 if low else .23 if lead else .15
        t = np.arange(round(SR * (hold + release * 7))) / SR
        p = TAU * 440 * 2 ** ((key - 69 + rng.normal(0, .009)) / 12) * t
        if low:
            # Plucked bass with a slight pitch settling transient.
            p += .14 * (1 - np.exp(-31 * t))
            y = np.sin(p) + .46 * np.sin(2*p) * np.exp(-1.7*t) + .23 * np.sin(3*p) * np.exp(-4*t)
            y = y * np.exp(-1.42*t) + .13 * np.sin(5*p) * np.exp(-12*t)
        else:
            bell = lead and k == 1
            mod = (.85 if bell else .37) * np.exp(-5*t) * np.sin(p * (3.01 if bell else 2.002))
            y = np.sin(p + mod) + .12 * np.sin(2.002*p) * np.exp(-4*t)
            y += .08 * np.sin(4.017*p) * np.exp(-12*t) + .06 * np.sin(1.004*p)
            y *= np.exp(-t * (2.68 if bell else 1.48 if lead else 1.15))
            y *= .95 + .05 * np.sin(TAU * 4.65 * (t + pos*beat))
        y *= (1 - np.exp(-t / .008)) * np.exp(-np.maximum(t-hold, 0)/release)
        place(pos, level*y, pan)

    def brush(pos, length, band, level, pan):
        t = np.arange(int(SR * length)) / SR
        filt = butter(2, band, 'bandpass', fs=SR, output='sos')
        y = sosfilt(filt, rng.normal(size=len(t)))
        y *= (1 - np.exp(-155*t)) * np.exp(-6*t/length)
        place(pos, y * level, pan)

    for bar, (chords, tune) in enumerate(zip(bars, melody, strict=True)):
        assert len(tune) == 8
        pos = bar * 4
        halves = chords.split('/')
        last = bar == len(bars) - 1
        for i, symbol in enumerate(halves):
            root, *keys = CHORDS[symbol]
            at = pos + 2*i
            split = len(halves) == 2
            strokes = [(0, 4.4)] if last else [(0, 1.72)] if split else RHYTHM[(k + bar//3) % 3]
            for onset, length in strokes:
                for j, midi in enumerate(keys):
                    note(at + onset + j*.015, midi, length, .161 if onset else .213, (j-1.6)*.21)
            note(at, root, 3.3 if last else 1.59, .59, kind='bass')
            if not (last or split):
                fifth = root + 7 if root < 39 else root - 5
                note(at + 2, fifth if bar % 4 != 2 else root, 1.25, .39, kind='bass')
                if bar % 4 == 2:
                    target = CHORDS[bars[bar+1].split('/')[0]][0]
                    note(at + 3 + offbeat, target + 1, .38, .22, kind='bass')
        notes = [(i//2 + (i%2)*offbeat, PITCH[k][c]) for i, c in enumerate(tune) if c != '.']
        for i, (when, pitch) in enumerate(notes):
            stop = notes[i+1][0] if i+1 < len(notes) else 4.32
            note(pos + when, pitch, min(1.6, stop-when), .276, .11, 'lead')
        if last:
            continue
        for j in range(4):
            brush(pos+j, .35, (4900, 10000), .032 if j%2 else .048, .28)
            if (bar+j) % 3:
                brush(pos+j+offbeat, .19, (5300, 9500), .023, .35)
            if j%2:
                accent = .051 if (j == 1) ^ (k == 1) else .033
                brush(pos+j+.02, rng.uniform(.52, .86), (650, 4800), accent, -.26)
                if bar % 4 != 0 and j == 3:
                    brush(pos+j+offbeat, .32, (930, 5700), .016, -.22)
            else:
                t = np.arange(int(.45 * SR)) / SR
                kick = np.sin(TAU*(55*t - .94*np.exp(-35*t)))
                place(pos+j, .22*kick*(1-np.exp(-240*t))*np.exp(-14*t))
    # Diffuse stereo studio reflections with a dark, short tail.
    room = mix.mean(axis=1)
    t = np.arange(SR * 2) / SR
    for j in range(2):
        ir = rng.standard_normal(len(t)) * np.exp(-4.2*t) * (t > .029)
        ir = sosfilt(butter(2, 4400, fs=SR, output='sos'), ir)
        mix[:, j] += .29 * fftconvolve(room, ir/np.linalg.norm(ir))[:len(room)]
    mix = sosfilt(butter(2, 35, 'highpass', fs=SR, output='sos'), mix, axis=0)
    mix = np.tanh(mix*.81)
    mix[-SR:] *= np.linspace(1, 0, SR)[:, None]
    mix *= .151 / np.sqrt(np.mean(mix**2))
    output = Path(__file__).with_name(f'lounge-{number}.wav')
    assert np.max(np.abs(mix)) < .999
    write(output, SR, np.rint(mix*32767 + rng.triangular(-1, 0, 1, mix.shape)).astype('<i2'))
    print(output.name, name, round(duration, 2), 's')


if __name__ == '__main__':
    for track in map(int, sys.argv[1:] or [1, 2, 3]):
        render(track)
