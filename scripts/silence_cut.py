"""Detect and remove dead air / silence from video or audio-only VO using FFmpeg.

Keeps natural micro-pauses via padding and optionally normalizes audio to -14 LUFS.
"""

import argparse
import json
import re
import subprocess
from pathlib import Path


def run_cmd(cmd: list[str]) -> subprocess.CompletedProcess:
    return subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")


def probe_media(media_path: Path) -> tuple[float, bool]:
    cmd = [
        "ffprobe", "-v", "error",
        "-print_format", "json",
        "-show_format", "-show_streams",
        str(media_path),
    ]
    res = run_cmd(cmd)
    if res.returncode != 0:
        raise RuntimeError(f"ffprobe failed: {res.stderr}")
    data = json.loads(res.stdout)
    duration = float(data["format"]["duration"])
    has_video = any(
        s.get("codec_type") == "video" and s.get("codec_name") not in ("mjpeg", "png")
        for s in data.get("streams", [])
    )
    return duration, has_video


def detect_silences(media_path: Path, noise_db: str, min_dur: float) -> list[tuple[float, float]]:
    cmd = [
        "ffmpeg", "-hide_banner", "-i", str(media_path),
        "-af", f"silencedetect=noise={noise_db}:d={min_dur}",
        "-f", "null", "-",
    ]
    res = run_cmd(cmd)
    silences: list[tuple[float, float]] = []
    start = None
    for line in res.stderr.splitlines():
        m_start = re.search(r"silence_start:\s*([0-9.]+)", line)
        m_end = re.search(r"silence_end:\s*([0-9.]+)", line)
        if m_start:
            start = float(m_start.group(1))
        elif m_end and start is not None:
            silences.append((start, float(m_end.group(1))))
            start = None
    return silences


def compute_keep_segments(
    duration: float,
    silences: list[tuple[float, float]],
    pad: float,
    min_keep: float = 0.2,
) -> list[tuple[float, float]]:
    if not silences:
        return [(0.0, duration)]

    keep: list[tuple[float, float]] = []
    cursor = 0.0
    for s_start, s_end in silences:
        seg_end = min(duration, s_start + pad)
        if seg_end - cursor >= min_keep:
            keep.append((round(cursor, 3), round(seg_end, 3)))
        cursor = max(cursor, s_end - pad)

    if duration - cursor >= min_keep:
        keep.append((round(cursor, 3), round(duration, 3)))

    merged: list[tuple[float, float]] = []
    for st, en in keep:
        if merged and st <= merged[-1][1] + 0.05:
            merged[-1] = (merged[-1][0], max(merged[-1][1], en))
        else:
            merged.append((st, en))
    return merged


def render_audio_cuts(media_path: Path, out_path: Path, segments: list[tuple[float, float]], normalize: bool) -> None:
    out_path.parent.mkdir(parents=True, exist_ok=True)
    filter_parts = []
    concat_inputs = []
    for idx, (st, en) in enumerate(segments):
        filter_parts.append(f"[0:a]atrim=start={st}:end={en},asetpts=PTS-STARTPTS[a{idx}];")
        concat_inputs.append(f"[a{idx}]")

    n = len(segments)
    filter_parts.append(f"{''.join(concat_inputs)}concat=n={n}:v=0:a=1[acat]")
    if normalize:
        filter_parts.append(";[acat]loudnorm=I=-14:TP=-1.0:LRA=11[aout]")
        amap = "[aout]"
    else:
        amap = "[acat]"

    cmd = [
        "ffmpeg", "-y", "-hide_banner",
        "-i", str(media_path),
        "-filter_complex", "".join(filter_parts),
        "-map", amap,
        "-c:a", "aac", "-b:a", "192k",
        str(out_path),
    ]
    res = run_cmd(cmd)
    if res.returncode != 0:
        raise RuntimeError(f"ffmpeg audio concat failed:\n{res.stderr}")


def render_video_cuts(media_path: Path, out_path: Path, segments: list[tuple[float, float]], normalize: bool) -> None:
    out_path.parent.mkdir(parents=True, exist_ok=True)
    filter_parts = []
    concat_inputs = []
    for idx, (st, en) in enumerate(segments):
        filter_parts.append(f"[0:v]trim=start={st}:end={en},setpts=PTS-STARTPTS[v{idx}];")
        filter_parts.append(f"[0:a]atrim=start={st}:end={en},asetpts=PTS-STARTPTS[a{idx}];")
        concat_inputs.append(f"[v{idx}][a{idx}]")

    n = len(segments)
    filter_parts.append(f"{''.join(concat_inputs)}concat=n={n}:v=1:a=1[vcat][acat]")
    if normalize:
        filter_parts.append(";[acat]loudnorm=I=-14:TP=-1.0:LRA=11[aout]")
        amap = "[aout]"
    else:
        amap = "[acat]"

    cmd = [
        "ffmpeg", "-y", "-hide_banner",
        "-i", str(media_path),
        "-filter_complex", "".join(filter_parts),
        "-map", "[vcat]", "-map", amap,
        "-c:v", "libx264", "-preset", "fast", "-crf", "16",
        "-c:a", "aac", "-b:a", "192k",
        str(out_path),
    ]
    res = run_cmd(cmd)
    if res.returncode != 0:
        raise RuntimeError(f"ffmpeg video concat failed:\n{res.stderr}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Remove dead air / silence from video or audio VO.")
    parser.add_argument("input", help="Input video or audio path")
    parser.add_argument("--out", required=True, help="Output cleaned path (e.g. .m4a for audio, .mp4 for video)")
    parser.add_argument("--noise", default="-35dB", help="Silence threshold (default: -35dB)")
    parser.add_argument("--min-silence", type=float, default=0.35, help="Minimum silence duration in sec")
    parser.add_argument("--pad", type=float, default=0.08, help="Padding kept around cuts in sec")
    parser.add_argument("--no-normalize", action="store_true", help="Skip -14 LUFS loudness normalization")
    args = parser.parse_args()

    in_path = Path(args.input)
    out_path = Path(args.out)
    duration, has_video = probe_media(in_path)
    silences = detect_silences(in_path, args.noise, args.min_silence)
    segments = compute_keep_segments(duration, silences, args.pad)

    if has_video and out_path.suffix.lower() not in (".m4a", ".mp3", ".wav", ".aac"):
        render_video_cuts(in_path, out_path, segments, normalize=not args.no_normalize)
    else:
        render_audio_cuts(in_path, out_path, segments, normalize=not args.no_normalize)

    new_duration, _ = probe_media(out_path)
    print(json.dumps({
        "input": str(in_path),
        "output": str(out_path),
        "has_video": has_video,
        "original_duration_sec": round(duration, 2),
        "new_duration_sec": round(new_duration, 2),
        "kept_segments": len(segments),
        "segments": segments,
    }, indent=2))


if __name__ == "__main__":
    main()
