"""Makes public/assets/sounds from the recordings that are named in THIRD-PARTY-NOTICES.txt.
Usage: python scripts/sounds.py <folder with electric, organ, harp, and box> . Needs numpy, scipy, and ffmpeg.
Every third key gets a file: tuned, equally loud, starting at once, and without what rumbles below the note."""
import os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from scipy.signal import butter, resample_poly, sosfiltfilt

RAW, OUT, RATE = sys.argv[1], os.path.join(os.path.dirname(__file__), "..", "public", "assets", "sounds"), 44100
LETTERS = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}

def load(path, channels):
    data = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", str(channels), "-ar", str(RATE), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(data, np.float32).reshape(-1, channels).astype(float)

def pitch(x, key):
    """The exact key, near the one it should be."""
    n = min(len(x), RATE * 2); size = 2 ** 19; f = RATE / size
    power = np.abs(np.fft.rfft(x[:n] * np.hanning(n), size)); wish = 440 * 2 ** ((key - 69) / 12)
    low, high = int(wish * 0.965 / f), int(wish * 1.035 / f); i = low + power[low:high].argmax()
    a, b, c = np.log(power[i - 1:i + 2] + 1e-12)
    return 69 + 12 * np.log2((i + 0.5 * (a - c) / (a - 2 * b + c)) * f / 440)

def bent(x, semitones, seconds):
    """Plays it faster or slower, with as much of it as is needed."""
    speed = 2 ** (semitones / 12); most = int(seconds * RATE)
    x = x[: int(most * speed) + RATE]
    if speed > 1:  # Nothing may fold down from above.
        x = sosfiltfilt(butter(8, min(0.98, 0.95 / speed), output="sos"), x, axis=0)
    fine = resample_poly(x, 4, 1, axis=0); at = np.arange(0, min(most, int((len(x) - 2) / speed))) * speed * 4
    return np.stack([np.interp(at, np.arange(len(fine)), fine[:, c]) for c in range(x.shape[1])], 1)

def looped(x):
    """It repeats without a seam. The part after the end is the same as after the beginning, so a few ms more or less don't matter."""
    most = min(5.4, len(x) / RATE * 0.75 - 0.05); first = min(1.5, len(x) / RATE * 0.25)
    start, blend, tail = int(first * RATE), int(0.4 * RATE), int(0.2 * RATE); mono = x.mean(1)
    one = mono[start - blend:start]; best = (-2, 0)
    for step, area in ((8, range(int((most - 0.8) * RATE), int(most * RATE), 8)), (1, None)):
        for length in area or range(best[1] - 8, best[1] + 9):
            two = mono[start + length - blend:start + length]
            same = float(one[::4] @ two[::4] / np.sqrt((one[::4] @ one[::4]) * (two[::4] @ two[::4]) + 1e-12))
            if same > best[0]: best = (same, length)
    same, length = best; end = start + length; k = np.linspace(0, 1, blend)[:, None]
    out = x[:end + tail].copy()
    # Between waves that fit together and waves that don't, so that the loudness stays.
    a, b = 1 - k, k; even = np.sqrt(a * a + b * b + 2 * a * b * max(0, same))
    out[end - blend:end] = (x[end - blend:end] * a + x[start - blend:start] * b) / even
    out[end:end + tail] = x[start:start + tail]
    return out, (start / RATE, length / RATE), same

loops = {}

def make(name, key, path, was, channels, seconds):
    x = load(path, channels); mono = x.mean(1)
    on = int(np.argmax(np.abs(mono) > np.abs(mono).max() * (0.12 if name == "organ" else 0.03))); x = x[max(0, on - 44):]
    if name == "organ":  # Only while the key was held, not how it fades after that.
        loud = np.array([np.sqrt((x[i:i + 4410] ** 2).mean()) for i in range(0, len(x) - 4410, 4410)])
        x = x[: (np.where(loud > np.median(loud) * 0.6)[0][-1] - 1) * 4410]
    # The organ needs a moment until it stands.
    exact = pitch(x[int(RATE * (0.5 if name == "organ" else 0.05)):].mean(1), was)
    y = bent(x, key - exact, seconds)
    low = 440 * 2 ** ((key - 69) / 12) * 0.6
    y = sosfiltfilt(butter(2, max(18, low) / (RATE / 2), "high", output="sos"), y, axis=0)
    y[:44] *= np.linspace(0, 1, 44)[:, None]
    note = ""
    if name == "organ":
        y, loop, same = looped(y); loops[key] = loop; note = f" loop {loop[0]:.2f} {loop[1]:.4f} same {same:.2f}"
        heard = y[int(0.5 * RATE):]
    else:
        fade = min(len(y), int(seconds * RATE * 0.6)); y[-fade:] *= (0.5 + 0.5 * np.cos(np.linspace(0, np.pi, fade)))[:, None]
        heard = y[: RATE // 2]
    y *= min(10 ** (-23 / 20) / np.sqrt((heard ** 2).mean()), 0.89 / np.abs(y).max())
    file = os.path.join(OUT, name, f"{key}.mp3"); os.makedirs(os.path.dirname(file), exist_ok=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(RATE), "-ac", str(channels), "-i", "-", "-map_metadata", "-1", "-c:a", "libmp3lame", "-b:a", "80k" if channels == 1 else "112k", file], input=y.astype(np.float32).tobytes(), check=True)
    return f"{name:14s} {key:3d} from {was} bent {key - exact:+6.2f} length {len(y) / RATE:.1f} peak {np.abs(y).max():.2f}{note}"

def sources():
    """Which key every recording is."""
    all = {"electric": {}, "electric/loud": {}, "organ": {}, "harp": {}, "box": {}}
    for file in os.listdir(f"{RAW}/electric"):
        key, layer = re.match(r"A_(\d+)__\w+?_(\d)\.flac", file).groups()
        all["electric" if layer == "2" else "electric/loud"][int(key)] = f"{RAW}/electric/{file}"
    for file in os.listdir(f"{RAW}/organ"):
        kind, number = re.search(r"_(Man3|Pedal)Quiet_(\d+)", file).groups(); key = int(number) - (86 if kind == "Man3" else 28)
        # The lowest pipe needs half a second to speak, and that would feel late.
        if (kind == "Pedal") == (key < 44) and key != 36: all["organ"][key] = f"{RAW}/organ/{file}"
    for file in os.listdir(f"{RAW}/harp"):
        letter, octave = re.search(r"_([A-G])(\d)_", file).groups()
        # The G at the bottom was played so softly that you hear the room more than the string.
        if letter + octave != "G1": all["harp"][12 * (int(octave) + 1) + LETTERS[letter]] = f"{RAW}/harp/{file}"
    for file in os.listdir(f"{RAW}/box"):
        letter, sharp, octave = re.match(r"([A-G])(#?)_(\d)", file).groups()
        # The box begins at D, so its first C sharp is already in the next octave.
        key = 12 * (int(octave) + 5 + (letter == "C")) + LETTERS[letter] + len(sharp)
        # These four were recorded so quietly that they hiss.
        if letter + sharp + octave in ("G1", "A1", "B1", "C#1"): continue
        all["box"][key] = f"{RAW}/box/{file}"
    return all

if __name__ == "__main__":
    jobs = []
    for name, bank in sources().items():
        channels, seconds = {"electric": (1, 7), "electric/loud": (1, 7), "organ": (2, 8), "harp": (2, 6), "box": (1, 4)}[name]
        for key in range(21, 109, 3):
            was = min(bank, key=lambda one: (abs(one - key), one)); jobs.append((name, key, bank[was], was, channels, seconds))
    with ThreadPoolExecutor(4) as pool:
        for line in pool.map(lambda job: make(*job), jobs): print(line)
    lines = ", ".join(f"{key}: [{a:.4f}, {b:.4f}]" for key, (a, b) in sorted(loops.items()))
    with open(os.path.join(os.path.dirname(__file__), "..", "src", "app", "loops.ts"), "w", encoding="utf8", newline="\n") as file:
        file.write(f"/** Where a held organ note repeats: from which second, and how many. Written by scripts/sounds.py. */\nexport const loops: Record<number, [from: number, length: number]> = {{ {lines} }};\n")
