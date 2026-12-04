# Work Edit — Automated Video Studio

Semua tools, style rules, workflow skills, dan mesin render sudah disatukan di folder ini.

## Cara Pakai (3 Langkah)

1. **Taruh Video Referensi (Sekali di Awal)**
   - Masukkan 3–5 video referensi hasil editan kamu (atau referensi motion) ke folder `references/`.
   - Masukkan aset tetap kamu (font, SFX, LUT, overlay, musik) ke folder `assets/`.
   - Bilang ke Antigravity: *"Analisis video di `references/`, buat Style Bible dan clone motion-nya."*

2. **Taruh Footage Baru**
   - Masukkan footage mentah (A-roll, B-roll, audio) ke folder `footage/`.

3. **Full Auto Render**
   - Bilang ke Antigravity: *"Edit footage di `footage/` pakai style gw dan render ke `output/`."*
   - Hasil video `.mp4` final akan keluar di folder `output/`.

## Komponen Terpasang
- **Rules / Style Bible:** `AGENTS.md`
- **Skills:** `.agents/skills/` (`remotion-best-practices`, `motion-clone`, `auto-edit-render`)
- **Render Engine:** `studio/` (Remotion v4 + Chromium Headless Shell) + FFmpeg
- **Local Audio/Transcription:** `.venv/` (`faster-whisper`) + `scripts/`
