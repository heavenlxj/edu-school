import math
import os
import wave

import numpy as np

SR = 44100
BPM = 68
BEAT = 60.0 / BPM
BAR = BEAT * 4
BARS = 36
DURATION = BARS * BAR
N = int(DURATION * SR)
OUT_DIR = os.path.join(os.path.dirname(__file__), "..", "..", "public", "audio")
WAV = "/tmp/future-campus-theme.wav"
MP3 = os.path.join(OUT_DIR, "campus-theme.mp3")

rng = np.random.default_rng(2040)

left = np.zeros(N, dtype=np.float64)
right = np.zeros(N, dtype=np.float64)


def midi_freq(note):
    return 440.0 * 2.0 ** ((note - 69) / 12.0)


def add(buf_l, buf_r, start, signal, pan=0.0):
    index = int(start * SR)
    if index >= N:
        return
    end = min(N, index + len(signal))
    if end <= index:
        return
    l_gain = math.sqrt(0.5 * (1.0 - pan))
    r_gain = math.sqrt(0.5 * (1.0 + pan))
    buf_l[index:end] += signal[: end - index] * l_gain
    buf_r[index:end] += signal[: end - index] * r_gain


def piano_note(note, duration, amp, pan=0.0, start=0.0):
    freq = midi_freq(note)
    size = int(duration * SR)
    t = np.arange(size) / SR
    attack = 1.0 - np.exp(-t * 140.0)
    decay = np.exp(-t * 1.25)
    wave = (
        np.sin(2 * np.pi * freq * t)
        + 0.38 * np.sin(2 * np.pi * freq * 2.003 * t) * np.exp(-t * 2.2)
        + 0.13 * np.sin(2 * np.pi * freq * 3.008 * t) * np.exp(-t * 3.6)
        + 0.05 * np.sin(2 * np.pi * freq * 4.012 * t) * np.exp(-t * 5.0)
    )
    signal = wave * attack * decay * amp
    add(left, right, start, signal, pan)


def pad_note(note, duration, amp, pan=0.0, start=0.0):
    freq = midi_freq(note)
    size = int(duration * SR)
    t = np.arange(size) / SR
    attack = np.minimum(t / 1.6, 1.0)
    release = np.minimum((duration - t) / 2.2, 1.0).clip(0, 1)
    envelope = attack * release
    wave = (
        np.sin(2 * np.pi * freq * t)
        + 0.45 * np.sin(2 * np.pi * freq * 1.005 * t + 0.6)
        + 0.25 * np.sin(2 * np.pi * freq * 0.5 * t + 1.2)
    )
    add(left, right, start, wave * envelope * amp, pan)


def bass_note(note, duration, amp, start=0.0):
    freq = midi_freq(note)
    size = int(duration * SR)
    t = np.arange(size) / SR
    attack = 1.0 - np.exp(-t * 30.0)
    decay = np.exp(-t * 0.6)
    wave = np.sin(2 * np.pi * freq * t) + 0.28 * np.sin(2 * np.pi * freq * 2 * t)
    add(left, right, start, wave * attack * decay * amp, 0.0)


def bell_note(note, duration, amp, pan=0.0, start=0.0):
    freq = midi_freq(note)
    size = int(duration * SR)
    t = np.arange(size) / SR
    attack = 1.0 - np.exp(-t * 80.0)
    decay = np.exp(-t * 0.75)
    wave = (
        np.sin(2 * np.pi * freq * t)
        + 0.5 * np.sin(2 * np.pi * freq * 2.71 * t) * np.exp(-t * 1.2)
        + 0.25 * np.sin(2 * np.pi * freq * 5.38 * t) * np.exp(-t * 2.0)
    )
    add(left, right, start, wave * attack * decay * amp, pan)


CHORDS = [
    [48, 60, 64, 67, 71],  # Cmaj7
    [47, 59, 62, 67, 71],  # G/B
    [45, 57, 60, 64, 67],  # Am7
    [41, 53, 57, 60, 64],  # Fmaj7
]
ROOTS = [36, 43, 45, 41]

PHRASES = [
    [(76, 2), (79, 2), (83, 2), (81, 1), (79, 1), (76, 2), (74, 2), (76, 2), (79, 2)],
    [(76, 2), (74, 2), (76, 2), (79, 2), (81, 2), (79, 2), (76, 2), (72, 2)],
    [(79, 2), (83, 2), (84, 2), (83, 2), (81, 2), (79, 2), (76, 2), (74, 2)],
    [(76, 4), (79, 2), (81, 2), (79, 2), (76, 2), (72, 4)],
]

for bar in range(BARS):
    start = bar * BAR
    chord = CHORDS[bar % 4]

    for note in chord[1:]:
        pad_note(note, BAR + 1.6, 0.028, pan=(note - 64) / 30.0, start=start)
    bass_note(ROOTS[bar % 4], BAR * 0.95, 0.085, start=start)

    arpeggio = [0, 2, 4, 2, 1, 3, 2, 4]
    for step in range(8):
        note = chord[arpeggio[step] % len(chord)]
        offset = step * BEAT * 0.5 + rng.uniform(-0.012, 0.012)
        amp = 0.032 + rng.uniform(-0.004, 0.004)
        piano_note(note + 12, BEAT * 1.8, amp, pan=(-0.35 if step % 2 == 0 else 0.35), start=start + offset)

    if 4 <= bar < 36:
        phrase = PHRASES[((bar - 4) // 4) % 4]
        position = 0.0
        for note, beats in phrase:
            piano_note(
                note,
                beats * BEAT + 1.4,
                0.075,
                pan=0.12,
                start=start + position * BEAT,
            )
            if bar >= 20:
                piano_note(
                    note - 3,
                    beats * BEAT + 1.2,
                    0.028,
                    pan=-0.25,
                    start=start + position * BEAT,
                )
            position += beats

    if bar in (8, 16, 24, 32):
        bell_note([88, 91, 84, 88][bar // 8 - 1], 4.5, 0.055, pan=0.3, start=start)
    if bar in (12, 20, 28):
        bell_note(84, 4.0, 0.035, pan=-0.3, start=start + BAR * 0.5)

# Airy wind bed
t = np.arange(N) / SR
wind = np.zeros(N)
for frequency, phase, gain in [
    (0.07, 0.0, 0.5),
    (0.11, 1.3, 0.3),
    (0.17, 2.1, 0.2),
    (0.23, 4.0, 0.12),
]:
    wind += gain * np.sin(2 * np.pi * frequency * t + phase + 0.3 * np.sin(2 * np.pi * 0.013 * t))
wind *= 0.0035 * (0.6 + 0.4 * np.sin(2 * np.pi * 0.008 * t + 0.5))
left += wind
right += np.roll(wind, int(0.37 * SR)) * 0.9

# Multi-tap stereo reverb
dry_l = left.copy()
dry_r = right.copy()
taps = [
    (0.031, 0.35, -0.25),
    (0.057, 0.3, 0.3),
    (0.089, 0.25, -0.4),
    (0.127, 0.2, 0.4),
    (0.173, 0.16, -0.3),
    (0.227, 0.13, 0.3),
    (0.293, 0.1, -0.2),
    (0.371, 0.08, 0.2),
    (0.53, 0.06, -0.1),
]
for delay, gain, pan in taps:
    offset = int(delay * SR)
    if offset >= N:
        continue
    left[offset:] += dry_l[:-offset] * gain * math.sqrt(0.5 * (1 - pan))
    right[offset:] += dry_r[:-offset] * gain * math.sqrt(0.5 * (1 + pan))
    left[offset:] += dry_r[:-offset] * gain * 0.15 * math.sqrt(0.5 * (1 + pan))
    right[offset:] += dry_l[:-offset] * gain * 0.15 * math.sqrt(0.5 * (1 - pan))

# Gentle top-end damping
kernel = np.array([0.15, 0.7, 0.15])
left = np.convolve(left, kernel, mode="same")
right = np.convolve(right, kernel, mode="same")

# Fades and normalize
fade = int(2.0 * SR)
left[:fade] *= np.linspace(0, 1, fade) ** 1.5
right[:fade] *= np.linspace(0, 1, fade) ** 1.5
left[-fade:] *= np.linspace(1, 0, fade) ** 1.3
right[-fade:] *= np.linspace(1, 0, fade) ** 1.3

peak = max(np.max(np.abs(left)), np.max(np.abs(right)))
scale = 0.92 / peak
left *= scale
right *= scale

os.makedirs(OUT_DIR, exist_ok=True)
stereo = np.stack([left, right], axis=1).astype(np.float32)
pcm = (stereo * 32767).astype(np.int16)
with wave.open(WAV, "wb") as handle:
    handle.setnchannels(2)
    handle.setsampwidth(2)
    handle.setframerate(SR)
    handle.writeframes(pcm.tobytes())

print(f"WROTE {WAV} {os.path.getsize(WAV)} bytes, {DURATION:.1f}s")
print("MP3:", MP3)
