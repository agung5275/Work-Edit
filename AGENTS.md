# Work Edit — Video Style Bible & Production Rules

Workspace ini adalah studio produksi **Full Motion Graphics** otomatis berbasis **Voice Over (VO) -> FFmpeg + Faster-Whisper + Remotion**, tanpa footage video real.

## Struktur Folder (Anti-Bingung untuk Produksi Banyak Video)
- `vo/inbox/` — **Taruh file VO baru di sini** (bisa juga di `footage/`). Beri nama jelas per topik, misal `01_bitcoin_risk.mp3`.
- `vo/done/` — VO yang sudah selesai di-render otomatis dipindah ke sini agar inbox selalu bersih.
- `episodes/<slug>/` — Arsip per video (transkrip JSON/SRT, cleaned VO, QA frames).
- `output/` — Hasil render video final (`output/<slug>.mp4`).
- `references/` — Video referensi style & motion. **Referensi palet warna dasar saja:** `references/The Main.mp4` (jangan jadikan layout-nya patokan kaku).
- `assets/` — Aset tetap (`fonts/` Poppins sudah tersinkron ke `studio/public/fonts/`, `sfx/`, `music/`, `overlays/`).
- `studio/` — Project Remotion (`src/theme.ts`, `src/components/`, `src/episodes/`).
- `scripts/` — Script analisis, silence cutting, transkrip word-level, dan patch FFmpeg 9.

---

## Style Bible (DNA: White-Mint Palette + Apple Liquid Glass + SaaS Interactive UI)

### 1. Format & Technical Specs
- **Aspect Ratio:** `9:16` (`1080x1920`, Vertical Shorts/Reels/TikTok), `30` fps
- **Mode Visual:** **100% Motion Graphics** (Apple Liquid Glass surfaces, Bento SaaS dashboards, interactive calculators, radial gauges, SVG charts, Lucide icons, kinetic typography) — **tanpa footage real**.
- **Audio Target:** Loudness `-14 LUFS`, True Peak `-1.0 dBTP`. Potong jeda diam VO `> 0.35s` (padding `0.08s`).

### 2. Color Palette & Apple Liquid Glass Craft
- **Referensi Warna Dasar (`The Main.mp4`):** Canvas putih bersih (`#FBFFFC`) dengan **aura radial mint-hijau** di pojok kanan atas (`#8BE3AD` → `#B8F0CD`) dan kiri bawah (`#A7ECC1` → `#CFF6DD`), ditambah grid halus transparan (`rgba(22, 163, 74, 0.055)`).
- **True Liquid Glass & High-Separation Shadows (WAJIB agar elemen tidak menyatu dengan background):**
  - Gunakan `backdropFilter: "blur(24px) saturate(160%)"` dengan specular highlight putih tajam di sisi atas (`inset 0 1.5px 0 rgba(255,255,255,0.96)`), inner refraction edge, dan outer contrast hairline (`rgba(15, 23, 42, 0.09)` atau `rgba(22, 163, 74, 0.22)`).
  - **Multi-layered Elevation Shadow:** Wajib pakai shadow bertingkat yang tegas (`0 34px 80px rgba(15, 23, 42, 0.12), 0 14px 32px rgba(16, 185, 129, 0.18), 0 2px 6px rgba(15, 23, 42, 0.06)`) supaya kartu benar-benar terangkat dan terpisah dari background putih-mint.
  - **JANGAN pakai kartu putih polos (`#FFFFFF`):** Karena background utama berwarna putih-mint (`#FBFFFC`), kartu `white` wajib memakai tint Pearl-Sage (`#F1F6F4 -> #D4E7DF`), garis aksen tipis di sisi atas kartu (`accentTop`), dan shadow kontras agar tidak pernah menyatu/nubruk dengan latar.
- **Typography Colors:**
  - Active / Spoken Word: `#0F172A`
  - Upcoming / Muted Word: `#8C9690`
  - Positive / Profit / Check: `#15803D` / `#16A34A`
  - Negative / Loss / Alert: `#DC2626` / `#E11D48`

### 3. Open-Ended Visual Concepts, Safe Zone & Timeline Position
- **Anti-Monoton & Anti-Referensi-Kaku:** `The Main.mp4` hanya acuan palet warna mint-putih. Eksplorasi konsep UI yang variatif dan kreatif sesuai konteks VO: **Bento Grid**, **Interactive Slider/Calculator**, **Radial Progress Gauge**, **3D Perspective Stacked Cards**, **Magnetic Dock / Tool Pill**, **Morphing Chart**, **Dark-Mode Alert Modal**, **Split Comparison Sheet**, dll. **Jangan pernah mengulang struktur layout yang sama di 2 scene berurutan.**
- **Anti-Flat UI Rule:** Setiap scene harus terasa hidup, interaktif, dan berdimensi (layered foreground pills, progress meter, Lucide icons, micro-badge, reflection sheen, active cursor/tap), bukan kotak flat dengan 1 teks besar.
- **Safe Zone:** Jaga seluruh elemen penting di antara `y = 290px` (atas) dan `bottom = 410px` (`y <= 1510px` dari atas).
- **Urutan Posisi Vertikal (WAJIB):**
  1. **Caption Area (`top: ~315px – 455px`):** Gunakan `SyncedPhraseBar` dengan gaya teks bersih, simpel, dan interaktif (**TANPA shape/kotak/kapsul di belakang teks** — gunakan variasi `progressive`, `karaoke-pop`, `editorial-underline`, atau `auto`).
  2. **Main Visual Stage (`top: ~485px – 1410px`):** Komposisi tengah berisi Primary Glass Card + Floating Pill/Widget + Micro-interaction.
  3. **Bottom Timeline Bar (`bottom: ~415px`, di BAWAH elemen visual):** Progress bar / chapter indicator yang terus berjalan **WAJIB diletakkan di bawah elemen visual**, BUKAN di atas subtitle.

### 4. VO-Synced Rhythm, Varied Curves & Creative Transitions
- **Sinkron dengan Pengucapan VO (Wajib):** Jangan pakai delay rata/mekanis (`0, 4, 8` frame) untuk semua hal. Setiap kemunculan kartu, badge, angka counter, tombol, atau highlight di dalam scene **harus di-trigger tepat pada timestamp kata kunci VO (`triggerMs` via `VoSyncedReveal`)** agar penonton merasakan elemen muncul mengikuti suara narator.
- **Ritme Bernapas (Tidak Terburu-buru):** Beri waktu animasi bernapas yang nyaman:
  - Primary card entrance: `14–20` frames (`0.47s – 0.67s`)
  - Secondary supporting widgets: `10–14` frames (`0.33s – 0.47s`)
  - Micro-interactions (counter, cursor tap, toggle): `8–14` frames
- **Varied Easing Curves (Jangan Monoton):** Gunakan kombinasi kurva dari `STYLE_THEME.easings` sesuai peran elemen:
  - `expoOut` — snappy Apple arrival untuk hero UI
  - `quintOut` — smooth deceleration untuk floating widgets & bento tiles
  - `appleFluid` — bezier khas Apple untuk sheet, modal, & morphing containers
  - `backSoft` — gentle overshoot untuk badge, checkmark, dan notifikasi
  - `elasticGentle` / Remotion `spring` — playful tactile bounce untuk pill, toggle, & cursor click
- **Creative Scene Transitions & Camera Dive:** Jangan cuma fade-in / fade-out yang sama di tiap pergantian scene! Gunakan kombinasi `@remotion/transitions` (`<TransitionSeries>` dengan `slide`, `wipe`, `flip`, `clockWipe`), **AE Camera Dive / Punch-In** (`zoom: 1 -> 4.2` + `autoMotionBlur` menembus kartu menuju backdrop scene berikut), directional push + blur morph, atau `@remotion/light-leaks` overlay agar perpindahan antar desain terasa sinematik dan menyambung.
- **After Effects Null & Camera System (`studio/src/components/CameraRig.tsx`):**
  - Gunakan **`CameraRig`** (keyframed pan `x/y`, dolly `zoom`, Dutch/orbit `rotate/rotateX/rotateY`, velocity-driven `autoMotionBlur`, dan organic `drift`) untuk melakukan *camera zoom + pan reframing* (misal zoom ke pojok kartu sambil menggeser ruang untuk teks/statistik, atau tracking garis grafik yang terus naik).
  - Gunakan **`NullParent`** untuk me-parent beberapa objek ke satu pivot transform (position, scale, rotation, opacity, plus AE `wiggle` organik), serta bisa di-nest layaknya hierarki Null di After Effects.
  - Gunakan **`DepthLayer`** & **`ExplodeSatellite`** untuk efek *3D pop-out satellite widgets* + *rack focus* (objek pendukung meledak keluar dari belakang hero card ke kedalaman foreground sementara background melembut).
- **Ambient Layer:** Aura background bergerak halus + floating depth lembut (`sin(frame)`) + camera micro-drift supaya frame tidak pernah mati total.
- **Non-Monotonous Layered SFX (`studio/src/components/SfxRig.tsx`):** Jangan memakai 1 SFX berulang terus! Gunakan `SfxCue` dan `SfxCascade` dengan rotasi `variant` dan kategori beragam (`pop`, `tap`, `tick`, `whoosh`, `whip`, `subImpact`, `chime`, `riser`, `alert`, `page`) dari 22 file SFX di `assets/sfx/` (`studio/public/sfx/`) yang sudah dilengkapi variasi pitch/playbackRate alami (`-18dB` sampai `-13dB`) agar sinkron dengan kemunculan objek, counter tick, dan gerakan kamera.

---

## Aturan Kerja Agent
1. Cek `AGENTS.md` dan manfaatkan skill desain/motion yang terinstal (`ui-ux-pro-max`, `glassmorphism`, `bento`, `perspective`, `apple-design`, `apple-hig`, `saas-product-demo-video`, `motion-design`, `choreograph`, `motion-effects`, `emil-design-eng`, `remotion-best-practices`, `caption-animation`) sebelum merancang storyboard & komposisi baru.
2. Untuk setiap VO baru (`vo/inbox/` atau `footage/`), buat `<slug>` unik, simpan proses di `episodes/<slug>/`, buat komposisi di `studio/src/episodes/`, dan render ke `output/<slug>.mp4`.
3. Pindahkan VO selesai ke `vo/done/` setelah verifikasi sukses.
4. Wajib verifikasi output dengan `ffprobe` dan inspeksi minimal 5 QA frame via `read_file`.
