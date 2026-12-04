import math
import os
import random
import shutil
import struct
import wave

SAMPLE_RATE = 44100


def write_wav(path: str, samples: list[float]) -> None:
    peak = max((abs(s) for s in samples), default=1.0)
    norm = min(1.0, 0.88 / max(peak, 1e-6))
    with wave.open(path, "w") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        frames = bytearray()
        for s in samples:
            val = max(-1.0, min(1.0, s * norm))
            frames.extend(struct.pack("<h", int(val * 32767)))
        wf.writeframes(bytes(frames))


def synth_pop(f_start: float, f_end: float, dur_s: float) -> list[float]:
    n = int(SAMPLE_RATE * dur_s)
    phase = 0.0
    out = []
    for i in range(n):
        t = i / SAMPLE_RATE
        p = i / max(1, n - 1)
        freq = f_start + (f_end - f_start) * (1 - (1 - p) ** 2.2)
        phase += 2 * math.pi * freq / SAMPLE_RATE
        attack = min(1.0, t / 0.004)
        decay = math.exp(-t * 36.0)
        body = math.sin(phase) + 0.25 * math.sin(phase * 2.0) * math.exp(-t * 60.0)
        out.append(body * attack * decay)
    return out


def synth_tap(f_start: float, f_end: float, dur_s: float) -> list[float]:
    n = int(SAMPLE_RATE * dur_s)
    phase = 0.0
    out = []
    rng = random.Random(int(f_start))
    for i in range(n):
        t = i / SAMPLE_RATE
        p = i / max(1, n - 1)
        freq = f_start + (f_end - f_start) * p
        phase += 2 * math.pi * freq / SAMPLE_RATE
        env = min(1.0, t / 0.002) * math.exp(-t * 58.0)
        click = (rng.random() * 2 - 1) * math.exp(-t * 220.0) * 0.22
        out.append((math.sin(phase) * 0.85 + click) * env)
    return out


def synth_tick(freq: float, dur_s: float = 0.032) -> list[float]:
    n = int(SAMPLE_RATE * dur_s)
    out = []
    for i in range(n):
        t = i / SAMPLE_RATE
        env = min(1.0, t / 0.0015) * math.exp(-t * 110.0)
        s = math.sin(2 * math.pi * freq * t) + 0.35 * math.sin(2 * math.pi * freq * 1.5 * t)
        out.append(s * env)
    return out


def synth_filtered_whoosh(dur_s: float, center_low: float, center_high: float, seed: int) -> list[float]:
    n = int(SAMPLE_RATE * dur_s)
    rng = random.Random(seed)
    lp1 = 0.0
    lp2 = 0.0
    hp1 = 0.0
    prev_in = 0.0
    out = []
    for i in range(n):
        t = i / SAMPLE_RATE
        p = i / max(1, n - 1)
        # Bell-shaped frequency sweep with smooth Hann amplitude envelope
        env = math.sin(math.pi * p) ** 1.6
        sweep = center_low + (center_high - center_low) * (math.sin(math.pi * p) ** 1.3)
        white = rng.random() * 2 - 1
        # Soft 1-pole high-pass + 2-pole low-pass for silky air without harsh hiss
        rc_hp = 1.0 / (2 * math.pi * 160.0)
        dt = 1.0 / SAMPLE_RATE
        a_hp = rc_hp / (rc_hp + dt)
        hp1 = a_hp * (hp1 + white - prev_in)
        prev_in = white

        rc_lp = 1.0 / (2 * math.pi * sweep)
        a_lp = dt / (rc_lp + dt)
        lp1 += a_lp * (hp1 - lp1)
        lp2 += a_lp * (lp1 - lp2)
        out.append(lp2 * env)
    return out


def synth_whip(dur_s: float, seed: int) -> list[float]:
    n = int(SAMPLE_RATE * dur_s)
    rng = random.Random(seed)
    lp = 0.0
    phase = 0.0
    out = []
    dt = 1.0 / SAMPLE_RATE
    for i in range(n):
        t = i / SAMPLE_RATE
        p = i / max(1, n - 1)
        env = (math.sin(math.pi * min(1.0, p * 1.35)) ** 1.4) * math.exp(-p * 1.9)
        cutoff = 450.0 + 2600.0 * math.sin(math.pi * min(1.0, p * 1.2))
        a_lp = dt / (1.0 / (2 * math.pi * cutoff) + dt)
        noise = rng.random() * 2 - 1
        lp += a_lp * (noise - lp)
        sub_f = 135.0 - 85.0 * p
        phase += 2 * math.pi * sub_f * dt
        sub = math.sin(phase) * math.exp(-t * 14.0) * 0.65
        out.append((lp * 0.75 + sub) * env)
    return out


def synth_sub_impact(dur_s: float = 0.34) -> list[float]:
    n = int(SAMPLE_RATE * dur_s)
    phase = 0.0
    out = []
    for i in range(n):
        t = i / SAMPLE_RATE
        p = i / max(1, n - 1)
        freq = 105.0 * math.exp(-t * 9.5) + 38.0
        phase += 2 * math.pi * freq / SAMPLE_RATE
        attack = min(1.0, t / 0.008)
        decay = math.exp(-t * 9.0) * (1 - p * 0.35)
        out.append(math.sin(phase) * attack * decay)
    return out


def synth_chime(freqs: list[float], gap_s: float, dur_s: float) -> list[float]:
    n = int(SAMPLE_RATE * dur_s)
    out = [0.0] * n
    for idx, freq in enumerate(freqs):
        start = int(idx * gap_s * SAMPLE_RATE)
        for i in range(start, n):
            lt = (i - start) / SAMPLE_RATE
            env = min(1.0, lt / 0.008) * math.exp(-lt * 6.5)
            tone = (
                math.sin(2 * math.pi * freq * lt) * 0.8
                + math.sin(2 * math.pi * freq * 2.0 * lt) * 0.2 * math.exp(-lt * 14.0)
            )
            out[i] += tone * env * 0.55
    return out


def synth_riser(dur_s: float = 0.62) -> list[float]:
    n = int(SAMPLE_RATE * dur_s)
    rng = random.Random(909)
    lp1 = 0.0
    lp2 = 0.0
    phase = 0.0
    dt = 1.0 / SAMPLE_RATE
    out = []
    for i in range(n):
        p = i / max(1, n - 1)
        env = (p ** 1.8) * math.sin(math.pi * min(1.0, p * 0.98 + 0.02))
        cutoff = 250.0 + 2800.0 * (p ** 2.0)
        a_lp = dt / (1.0 / (2 * math.pi * cutoff) + dt)
        lp1 += a_lp * ((rng.random() * 2 - 1) - lp1)
        lp2 += a_lp * (lp1 - lp2)
        f = 180.0 + 360.0 * (p ** 1.7)
        phase += 2 * math.pi * f * dt
        out.append((lp2 * 0.75 + math.sin(phase) * 0.25) * env)
    return out


def synth_alert_muted(dur_s: float = 0.24) -> list[float]:
    n = int(SAMPLE_RATE * dur_s)
    out = [0.0] * n
    pulses = [(0.0, 320.0), (0.095, 250.0)]
    for start_s, f in pulses:
        start = int(start_s * SAMPLE_RATE)
        for i in range(start, n):
            lt = (i - start) / SAMPLE_RATE
            if lt > 0.11:
                continue
            env = min(1.0, lt / 0.005) * math.exp(-lt * 28.0)
            out[i] += math.sin(2 * math.pi * f * lt) * env * 0.7
    return out


def main() -> None:
    os.makedirs("assets/sfx", exist_ok=True)
    os.makedirs("studio/public/sfx", exist_ok=True)

    pack = {
        "pop_glass_1.wav": synth_pop(540, 1220, 0.085),
        "pop_glass_2.wav": synth_pop(460, 1040, 0.090),
        "pop_glass_3.wav": synth_pop(680, 1420, 0.080),
        "tap_soft_1.wav": synth_tap(260, 145, 0.055),
        "tap_soft_2.wav": synth_tap(310, 165, 0.055),
        "tick_counter_1.wav": synth_tick(1420, 0.032),
        "tick_counter_2.wav": synth_tick(1680, 0.032),
        "whoosh_silk_1.wav": synth_filtered_whoosh(0.30, 260, 1650, 11),
        "whoosh_silk_2.wav": synth_filtered_whoosh(0.40, 200, 1300, 29),
        "whip_camera_1.wav": synth_whip(0.21, 41),
        "whip_camera_2.wav": synth_whip(0.25, 73),
        "sub_impact_soft.wav": synth_sub_impact(0.36),
        "chime_mint_1.wav": synth_chime([1046.5, 1567.98], 0.075, 0.55),
        "chime_mint_2.wav": synth_chime([1174.66, 1760.0], 0.070, 0.55),
        "riser_subtle.wav": synth_riser(0.62),
        "alert_muted.wav": synth_alert_muted(0.24),
    }

    for name, samples in pack.items():
        dst = os.path.join("assets/sfx", name)
        write_wav(dst, samples)

    for fname in os.listdir("assets/sfx"):
        if fname.endswith(".wav"):
            shutil.copy2(os.path.join("assets/sfx", fname), os.path.join("studio/public/sfx", fname))

    print(f"Generated {len(pack)} studio SFX files; total synced to studio/public/sfx/: {len([f for f in os.listdir('studio/public/sfx') if f.endswith('.wav')])}")


if __name__ == "__main__":
    main()
