---
name: motion-clone
description: >-
  Analyze reference videos in references/ to extract editing style, pacing, motion choreography,
  typography, color palette, and audio cues, then clone them into reusable Remotion components
  and update the AGENTS.md Style Bible. Use when the user adds reference videos or asks to
  copy/clone a video's editing style or motion.
---

# Motion Clone & Style Extractor

Skill ini mengubah video referensi di `references/` menjadi:
1. **Editable Motion Components** di `studio/src/components/` (Remotion React + TypeScript).
2. **Style Tokens** (`studio/src/theme.ts`) dan **Style Bible** (`AGENTS.md`).

## Langkah Kerja

### 1. Inspeksi Teknis Video Referensi
Jalankan script analisis di `scripts/analyze_video.py` terhadap file target di `references/`:
```powershell
.venv\Scripts\python.exe scripts/analyze_video.py "references/<nama_file>.mp4"
```
Ini menghasilkan laporan teknis: resolusi, FPS, durasi, titik pergantian shot/scene, segmen audio/silence, serta keyframe strip di `studio/tmp/analysis/`.

### 2. Analisis Visual & Motion Langsung
Gunakan `read_file` langsung pada file video referensi (atau keyframe strip jika video terlalu panjang) untuk membedah:
- **Hook (0–3s):** Jenis opening, ukuran teks, posisi, animasi masuk (scale/slide/pop/blur).
- **Pacing & Rhythm:** Durasi rata-rata antar cut, kapan punch-in (zoom 105%–115%), kapan B-roll masuk.
- **Kinetic Typography & Captions:** Font family/weight, all-caps vs mixed, warna aktif per kata, stroke/shadow/background pill, bounce/spring feel (`damping`, `stiffness`, `mass`).
- **Layout & Overlays:** Split screen, framing talking-head, grid/card, border radius, drop shadow, film grain/vignette.
- **Audio & SFX Timing:** Jenis SFX di setiap cut/transisi, tempo musik, level ducking.

### 3. Bangun Komponen Remotion yang Bisa Dipakai Ulang (Motion Clone)
Buat atau update file di `studio/src/`:
- `studio/src/theme.ts`: Simpan token warna, font, safe-zone padding, dan preset `spring` (mis. `snappySpring`, `popSpring`, `smoothSlide`).
- `studio/src/components/`: Buat komponen modular sesuai style referensi (mis. `KineticCaption.tsx`, `PunchInClip.tsx`, `BrollCard.tsx`, `HookBanner.tsx`, `LowerThird.tsx`).
- Pastikan semua parameter teks, media path, dan warna dikirim lewat **props** (bisa di-swap untuk video baru tanpa menulis ulang animasinya).

### 4. Update Style Bible (`AGENTS.md`)
Perbarui bagian **Style Bible** di `AGENTS.md` dengan hasil temuan nyata dari referensi (resolusi, FPS, rata-rata cut, font, hex warna, aturan SFX, dan daftar komponen yang tersedia).

### 5. Verifikasi Visual (Render Test)
Render preview singkat (atau still frame di frame-frame kunci) pakai Remotion CLI dan bandingkan tampilannya dengan keyframe referensi menggunakan `read_file` sampai feel animasi, komposisi, dan tipografinya akurat.
