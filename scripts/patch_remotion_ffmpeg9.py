"""Patch @remotion/renderer for system FFmpeg 9.0 compatibility."""

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TARGETS = [
    ROOT / "studio/node_modules/@remotion/renderer/dist/preprocess-audio-track.js",
    ROOT / "studio/node_modules/@remotion/renderer/dist/create-ffmpeg-complex-filter.js",
    ROOT / "studio/node_modules/@remotion/renderer/dist/options/audio-codec.js",
    ROOT / "studio/node_modules/@remotion/renderer/dist/esm/index.mjs",
]

for path in TARGETS:
    if not path.exists():
        continue
    text = path.read_text(encoding="utf-8")
    updated = (
        text.replace("-filter_script:a", "-/filter:a")
            .replace("-filter_complex_script", "-/filter_complex")
            .replace("'libfdk_aac'", "'aac'")
            .replace('"libfdk_aac"', '"aac"')
    )
    if updated != text:
        path.write_text(updated, encoding="utf-8")
        print(f"Patched: {path.relative_to(ROOT)}")
    else:
        print(f"Already up-to-date: {path.relative_to(ROOT)}")
