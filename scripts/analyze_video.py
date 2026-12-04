"""Analyze a reference or raw video using ffprobe and ffmpeg.

Outputs technical metadata, scene/cut timestamps, silence segments,
loudness stats, and a contact-sheet / keyframe strip for visual inspection.
"""

import argparse
import json
import os
import re
import subprocess
from pathlib import Path


def run_cmd(cmd: list[str]) -> subprocess.CompletedProcess:
    return subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")


def probe_video(video_path: Path) -> dict:
    cmd = [
        "ffprobe",
        "-v", "quiet",
        "-print_format", "json",
        "-show_format",
        "-show_streams",
        str(video_path),
    ]
    res = run_cmd(cmd)
    if res.returncode != 0:
        raise RuntimeError(f"ffprobe failed: {res.stderr}")
    return json.loads(res.stdout)


def detect_scenes(video_path: Path, threshold: float = 0.32) -> list[float]:
    cmd = [
        "ffmpeg",
        "-hide_banner",
        "-i", str(video_path),
        "-filter:v", f"select='gt(scene,{threshold})',showinfo",
        "-f", "null",
        "-",
    ]
    res = run_cmd(cmd)
    times = []
    for line in res.stderr.splitlines():
        m = re.search(r"pts_time:([0-9.]+)", line)
        if m:
            times.append(round(float(m.group(1)), 3))
    return times


def detect_silence(video_path: Path, noise_db: str = "-35dB", min_dur: float = 0.35) -> list[dict]:
    cmd = [
        "ffmpeg",
        "-hide_banner",
        "-i", str(video_path),
        "-af", f"silencedetect=noise={noise_db}:d={min_dur}",
        "-f", "null",
        "-",
    ]
    res = run_cmd(cmd)
    silences = []
    current_start = None
    for line in res.stderr.splitlines():
        start_m = re.search(r"silence_start:\s*([0-9.]+)", line)
        end_m = re.search(r"silence_end:\s*([0-9.]+)\s*\|\s*silence_duration:\s*([0-9.]+)", line)
        if start_m:
            current_start = round(float(start_m.group(1)), 3)
        elif end_m and current_start is not None:
            silences.append({
                "start": current_start,
                "end": round(float(end_m.group(1)), 3),
                "duration": round(float(end_m.group(2)), 3),
            })
            current_start = None
    return silences


def extract_keyframes(video_path: Path, out_dir: Path, fps: float = 1.0) -> list[str]:
    out_dir.mkdir(parents=True, exist_ok=True)
    pattern = out_dir / "frame_%04d.jpg"
    cmd = [
        "ffmpeg",
        "-y",
        "-hide_banner",
        "-loglevel", "error",
        "-i", str(video_path),
        "-vf", f"fps={fps},scale=540:-1",
        "-q:v", "3",
        str(pattern),
    ]
    run_cmd(cmd)
    return sorted(str(p) for p in out_dir.glob("frame_*.jpg"))


def main() -> None:
    parser = argparse.ArgumentParser(description="Analyze video metadata, cuts, silence, and keyframes.")
    parser.add_argument("video", help="Path to the video file")
    parser.add_argument("--out-dir", default="studio/tmp/analysis", help="Directory for analysis output")
    parser.add_argument("--scene-threshold", type=float, default=0.32, help="Scene cut detection threshold (0-1)")
    parser.add_argument("--sample-fps", type=float, default=1.0, help="Frames per second to extract for inspection")
    args = parser.parse_args()

    video_path = Path(args.video)
    if not video_path.exists():
        raise FileNotFoundError(f"Video not found: {video_path}")

    out_dir = Path(args.out_dir) / video_path.stem
    out_dir.mkdir(parents=True, exist_ok=True)

    probe = probe_video(video_path)
    video_stream = next((s for s in probe.get("streams", []) if s.get("codec_type") == "video"), {})
    audio_stream = next((s for s in probe.get("streams", []) if s.get("codec_type") == "audio"), {})
    duration = float(probe.get("format", {}).get("duration", 0))

    scenes = detect_scenes(video_path, args.scene_threshold)
    silences = detect_silence(video_path)
    frames = extract_keyframes(video_path, out_dir / "frames", args.sample_fps)

    # Calculate average cut interval
    cut_points = [0.0] + scenes + [round(duration, 3)]
    intervals = [round(cut_points[i + 1] - cut_points[i], 2) for i in range(len(cut_points) - 1) if cut_points[i + 1] > cut_points[i]]
    avg_cut = round(sum(intervals) / len(intervals), 2) if intervals else round(duration, 2)

    summary = {
        "file": str(video_path),
        "duration_sec": round(duration, 3),
        "width": video_stream.get("width"),
        "height": video_stream.get("height"),
        "fps": video_stream.get("r_frame_rate"),
        "video_codec": video_stream.get("codec_name"),
        "audio_codec": audio_stream.get("codec_name"),
        "sample_rate": audio_stream.get("sample_rate"),
        "scene_cuts_sec": scenes,
        "estimated_avg_cut_sec": avg_cut,
        "silence_segments": silences,
        "extracted_frames_count": len(frames),
        "frames_dir": str(out_dir / "frames"),
    }

    report_path = out_dir / "report.json"
    report_path.write_text(json.dumps(summary, indent=2), encoding="utf-8")
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()
