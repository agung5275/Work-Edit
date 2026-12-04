"""Generate word-level captions JSON (Remotion-compatible) and SRT using faster-whisper."""

import argparse
import json
from pathlib import Path


def format_srt_time(seconds: float) -> str:
    ms = int(round(seconds * 1000))
    hrs, rem = divmod(ms, 3_600_000)
    mins, rem = divmod(rem, 60_000)
    secs, ms = divmod(rem, 1000)
    return f"{hrs:02d}:{mins:02d}:{secs:02d},{ms:03d}"


def main() -> None:
    parser = argparse.ArgumentParser(description="Transcribe video/audio to word-level JSON + SRT.")
    parser.add_argument("input", help="Path to input video or audio file")
    parser.add_argument("--out", default="studio/src/data/captions.json", help="Output JSON path")
    parser.add_argument("--srt", default=None, help="Optional SRT output path")
    parser.add_argument("--model", default="small", help="Whisper model size (tiny, base, small, medium, large-v3)")
    parser.add_argument("--language", default=None, help="Language code e.g. 'id', 'en' (auto-detect if omitted)")
    args = parser.parse_args()

    from faster_whisper import WhisperModel

    model = WhisperModel(args.model, device="auto", compute_type="int8")
    segments, info = model.transcribe(
        args.input,
        language=args.language,
        word_timestamps=True,
        vad_filter=True,
    )

    words_out = []
    srt_lines = []
    idx = 1
    for seg in segments:
        text = seg.text.strip()
        if text:
            srt_lines.append(f"{idx}\n{format_srt_time(seg.start)} --> {format_srt_time(seg.end)}\n{text}\n")
            idx += 1
        if seg.words:
            for w in seg.words:
                words_out.append({
                    "text": w.word,
                    "startMs": int(round(w.start * 1000)),
                    "endMs": int(round(w.end * 1000)),
                    "confidence": round(float(w.probability), 3),
                })

    out_path = Path(args.out)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(words_out, indent=2, ensure_ascii=False), encoding="utf-8")

    srt_path = Path(args.srt) if args.srt else out_path.with_suffix(".srt")
    srt_path.write_text("\n".join(srt_lines), encoding="utf-8")

    print(json.dumps({
        "language": info.language,
        "language_probability": round(info.language_probability, 3),
        "words_count": len(words_out),
        "json": str(out_path),
        "srt": str(srt_path),
    }, indent=2))


if __name__ == "__main__":
    main()
