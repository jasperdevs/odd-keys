"""Makes public/assets/grand and public/assets/rooms from the recordings that are named in THIRD-PARTY-NOTICES.txt.
Usage: python scripts/piano.py <folder with piano and rooms>. Needs numpy, scipy, and ffmpeg.
The piano stays as it was recorded: it only starts at once, is equally loud from key to key, and sits in the middle.
The rooms lose the first sound that comes straight from the loudspeaker, because the piano has its own."""
import glob, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from scipy.signal import butter, sosfiltfilt

RAW, OUT, RATE = sys.argv[1], os.path.join(os.path.dirname(__file__), "..", "public", "assets"), 48000
CURVE = [(21, -19.5), (42, -19.5), (60, -21.5), (78, -23.5), (84, -26.5), (96, -31.5), (108, -37)]  # The same as in src/app/loud.ts.

def load(path, channels):
    data = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ar", str(RATE), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(data, np.float32).reshape(-1, channels).astype(float)

def save(x, path, rate):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(RATE), "-ac", "2", "-i", "-", "-map_metadata", "-1", "-c:a", "libmp3lame", "-b:a", rate, path], input=x.astype(np.float32).tobytes(), check=True)

def key(job):
    level, midi = job
    x = load(f"{RAW}/piano/HEADROOM_PIANO_LEVEL{level}_DECCA_{midi}.flac", 2)
    top = np.abs(x).max(1); on = int(np.argmax(top > top[:RATE].max() * 0.03)); x = x[max(0, on - 96):].copy()
    x = sosfiltfilt(butter(2, max(18, 440 * 2 ** ((midi - 69) / 12) * 0.55), "high", fs=RATE, output="sos"), x, axis=0)
    # Between the ears: low keys a bit left, high ones a bit right. Some neighbors were far apart, and a tune would jump.
    power = (x[:RATE] ** 2).sum(0); wish = 10 ** ((2 - (midi - 21) / 87 * 4) / 10)
    x *= np.sqrt(power.sum() * np.array([wish, 1]) / (1 + wish) / power)
    seconds = 4 if level in (1, 5) else (9 if midi <= 48 else 7 if midi <= 66 else 5 if midi <= 84 else 3.5) * (0.8 if level == 4 else 1)
    x = x[:int(seconds * RATE)]
    fade = int(len(x) * 0.35); x[-fade:] *= (0.5 + 0.5 * np.cos(np.linspace(0, np.pi, fade)))[:, None]
    x[:48] *= np.linspace(0, 1, 48)[:, None]
    loud = 10 * np.log10((x[96:RATE // 2 + 96] ** 2).mean()); gain = np.interp(midi, *zip(*CURVE)) + 3 - loud
    x *= min(10 ** (gain / 20), 0.89 / np.abs(x).max())
    save(x, f"{OUT}/grand/{level}/{midi}.mp3", "144k")
    return f"{level} {midi} {gain:+.1f} dB, {len(x) / RATE:.1f} s, top {np.abs(x).max():.2f}"

def after(x, seconds, skip=0.003):
    """One ear: from just after the first sound, until it is only noise."""
    top = np.abs(x); on = int(np.argmax(top > top.max() * 0.2)) + int(skip * RATE)
    y = x[on:on + int(seconds * RATE)].copy()
    y = np.pad(y, (0, int(seconds * RATE) - len(y)))
    y[:96] *= np.linspace(0, 1, 96)
    fade = int(len(y) * 0.4); y[-fade:] *= 0.5 + 0.5 * np.cos(np.linspace(0, np.pi, fade))
    return sosfiltfilt(butter(1, 110, "high", fs=RATE, output="sos"), y)

def room(name, ears, seconds):
    x = np.stack([after(ear, seconds) for ear in ears], 1)
    size = 2 ** 19; f = np.fft.rfftfreq(size, 1 / RATE); mid = (f > 250) & (f < 2000)
    back = [np.sqrt((np.abs(np.fft.rfft(x[:, i], size)[mid]) ** 2).mean()) for i in (0, 1)]
    x /= np.array(back)  # A tone in the middle of the piano comes back as loud as it went in.
    even = np.abs(x).max() / 0.85
    save(x / even, f"{OUT}/rooms/{name}.mp3", "192k")
    return f"{name}: even {even:.3f}, ears alike {np.corrcoef(x.T)[0, 1]:+.2f}"

if __name__ == "__main__":
    # The softest and the hardest are needed less often, so every second of them is enough.
    jobs = [(level, midi) for midi in range(21, 109, 3) for level in range(1, 6) if level in (2, 3, 4) or (midi - 21) % 6 == 3]
    with ThreadPoolExecutor(6) as pool:
        for line in pool.map(key, jobs): print(line)
    one = lambda part: glob.glob(f"{RAW}/rooms/*{part}.wav")[0]
    print(room("studio", load(one("Brahmssaal_DummyHead_C1S1R4"), 2).T, 1.7))
    print(room("hall", load(one("DummyHead_S2R448"), 2).T, 1.38))
    print(room("church", [load(one(f"OMNI_SC_{side}_OMNI_9"), 1)[:, 0] for side in ("ML", "MR")], 4.4))
    w, front, left, _ = load(one("S1-Do_R14"), 4).T
    print(room("cathedral", [0.5 * (2 ** 0.5 * w + np.cos(1) * front + side * np.sin(1) * left) for side in (1, -1)], 5.2))
