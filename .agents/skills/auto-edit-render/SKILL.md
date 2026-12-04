---
name: auto-edit-render
description: >-
  Full-auto VO-to-Motion-Graphics video pipeline: clean Voice Over from vo/inbox/ or footage/,
  transcribe word-level timestamps with faster-whisper, design beat-by-beat Remotion motion graphics
  scenes matching the Liquid Glass & Mint-White Style Bible in AGENTS.md (no real footage), and render final MP4
  to output/. Use when the user adds a VO or asks to edit/render a new video.
---

# Full Auto VO-to-Motion-Graphics Pipeline

Gunakan skill ini saat user menaruh file Voice Over (di `vo/inbox/` atau `footage/`) dan meminta diproses menjadi video **100% Motion Graphics** sampai MP4 final di `output/`.

## Prasyarat
- Baca `AGENTS.md` untuk memastikan palet dasar Mint-White (`The Main.mp4`), material **Apple Liquid Glass + deep multi-layered shadows**, font `Poppins`, posisi **caption atas + stage tengah + timeline di bawah elemen**, dan safe zone dipatuhi.
- Load skill relevan sebelum coding scene: `remotion-best-practices`, `ui-ux-pro-max`, `apple-design`, `glassmorphism`, `bento`, `choreograph`, `motion-design`, `motion-effects`, `saas-product-demo-video`, `caption-animation`.

## Pipeline Langkah demi Langkah

### 1. Identifikasi VO & Siapkan Folder Episode
- Cek `vo/inbox/` (atau `footage/`) untuk file VO target.
- Buat `<slug>` unik dari nama file (misal `Vo1_V2`) dan buat folder `episodes/<slug>/`.

### 2. Pre-Processing VO (FFmpeg)
- Potong jeda diam `> 0.35s` (pertahankan padding `0.08s`) dan normalisasi loudness ke `-14 LUFS` menggunakan FFmpeg / `scripts/silence_cut.py` (mode audio-only jika input berupa file audio `.mpeg`/`.mp3`/`.wav`).
- Simpan audio bersih ke `episodes/<slug>/vo_clean.m4a` dan copy ke `studio/public/episodes/<slug>/vo_clean.m4a`.

### 3. Transkrip Word-Level (Local Faster-Whisper)
Jalankan script transkripsi (gunakan `$env:HF_HUB_OFFLINE="1"` agar model lokal langsung termuat):
```powershell
$env:HF_HUB_OFFLINE="1"
.venv\Scripts\python.exe scripts/transcribe.py "episodes/<slug>/vo_clean.m4a" --out "episodes/<slug>/captions.json"
```
- Copy `captions.json` ke `studio/src/episodes/<slug>_captions.json`.
- Review & perbaiki ejaan istilah khusus (crypto/trading/bahasa Indonesia-Inggris) sebelum menyusun scene.

### 4. Storyboard Beat, VO-Sync Mapping & Komposisi Motion Graphics (`studio/`)
- Pecah transkrip menjadi **visual beats** berdurasi `2.0 – 4.0` detik per beat dan catat `triggerMs` tiap kata kunci dari `captions.json` untuk sinkronisasi elemen visual.
- **Konsep Visual Terbuka & Variatif:** Rancang layout yang beragam di setiap scene (bento grid, radial gauge, interactive calculator, 3D perspective stack, dark obsidian contrast card, floating dock, morphing chart) — jangan mengulang layout yang sama berurutan dan jangan meniru kaku layout video referensi.
- **Material & Depth:** Gunakan `FrostedCard` (Liquid Glass dengan `backdropFilter`, specular rim, dan shadow tegas) serta campur `variant="dark"` pada momen kontras agar elemen tidak menyatu dengan background putih-mint.
- **Ritme, Kurva & Camera/Null AE (`CameraRig.tsx`):** Gunakan `VoSyncedReveal` untuk memunculkan komponen mengikuti kata yang diucapkan VO (`12–18` frame entrance, kurva variatif `expoOut`, `quintOut`, `appleFluid`, `backSoft`, `elasticGentle`). Bungkus stage dengan **`CameraRig`** (keyframed dolly `zoom`, pan `x/y`, tilt, `autoMotionBlur`) dan **`NullParent`** + **`DepthLayer`** / **`ExplodeSatellite`** agar pergerakan kamera & grup objek dinamis seperti di After Effects (zoom-pan reframing, 3D pop-out satellites, path-tracking tooltip, camera dive).
- **Transisi Kreatif:** Gunakan `@remotion/transitions` (`<TransitionSeries>` dengan `slide`, `wipe`, `flip`, `clockWipe`), Camera Dive match-cut (`zoom` menembus objek), atau morph/light-leak agar transisi antar scene dinamis dan kreatif.
- **Subtitle & Posisi Timeline:** Gunakan `SyncedPhraseBar` dengan mode variatif (`variant="auto"` atau per-beat `progressive` / `pill-sweep` / `karaoke-pop` / `editorial-split` / `keynote-minimal`), dan pasang `BottomTimelineBar` di **bawah elemen visual** (`bottom: ~395px`), bukan di atas subtitle.
- Buat komposisi baru di `studio/src/episodes/<Slug>.tsx` dan daftarkan di `studio/src/Root.tsx`.
- **Layered Non-Monotonous SFX (`SfxRig.tsx`):** Pasang `<Audio src={staticFile("episodes/<slug>/vo_clean.m4a")} />` + optional BGM (`assets/music/`, ducked) + **`SfxCue` / `SfxCascade`** (dengan `variant` bergantian dan kategori beragam: `pop`, `tap`, `tick`, `whoosh`, `whip`, `subImpact`, `chime`, `riser`, `alert`) agar audio terasa kaya dan selaras dengan gerakan kamera & UI.

### 5. Render Final ke `output/`
```powershell
cd studio
npx remotion render <CompositionId> "../output/<slug>.mp4"
```
*(Catatan Windows: bila baru saja menjalankan `npm install`, jalankan `python scripts/patch_remotion_ffmpeg9.py` agar FFmpeg 9.0.2 sistem berjalan mulus).*

### 6. Quality Assurance & Arsipkan VO
- Verifikasi `output/<slug>.mp4` dengan `ffprobe` (durasi sesuai audio, `1080x1920`, `30fps`, `h264` + `aac`).
- Ekstrak 5+ keyframe ke `episodes/<slug>/qa/` dan inspeksi dengan `read_file` untuk memastikan elemen tidak menyatu dengan background, timeline berada di bawah elemen, subtitle variatif terbaca jelas, dan animasi selaras dengan VO.
- Jika semua lolos, pindahkan VO asli ke `vo/done/` (jika berasal dari `vo/inbox/`) agar antrian inbox tetap bersih.
