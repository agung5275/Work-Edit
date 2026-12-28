import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  Flame,
  Gauge,
  Lock,
  MousePointer2,
  ShieldCheck,
  Sparkles,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { CameraRig, DepthLayer } from "./CameraRig";
import { VoSyncedReveal } from "./MotionPrimitives";

const pearlCard: React.CSSProperties = {
  background: "linear-gradient(155deg, rgba(241, 246, 244, 0.95) 0%, rgba(212, 231, 223, 0.90) 100%)",
  backdropFilter: "blur(24px) saturate(160%)",
  WebkitBackdropFilter: "blur(24px) saturate(160%)",
  borderRadius: 34,
  border: "1px solid rgba(22, 163, 74, 0.22)",
  boxShadow:
    "inset 0 1.5px 0 rgba(255,255,255,0.96), 0 34px 80px rgba(15, 23, 42, 0.12), 0 14px 32px rgba(16, 185, 129, 0.18), 0 2px 6px rgba(15, 23, 42, 0.06)",
  position: "relative",
  overflow: "hidden",
};

const darkCard: React.CSSProperties = {
  background: "linear-gradient(160deg, rgba(15, 23, 42, 0.97) 0%, rgba(17, 24, 39, 0.99) 100%)",
  backdropFilter: "blur(26px) saturate(160%)",
  WebkitBackdropFilter: "blur(26px) saturate(160%)",
  borderRadius: 34,
  border: "1px solid rgba(220, 38, 38, 0.36)",
  boxShadow:
    "inset 0 1.5px 0 rgba(255,255,255,0.16), 0 36px 90px rgba(15, 23, 42, 0.36), 0 12px 32px rgba(220, 38, 38, 0.22)",
  position: "relative",
  overflow: "hidden",
};

const stageBox: React.CSSProperties = {
  position: "absolute",
  top: 470,
  bottom: 470,
  left: 84,
  right: 84,
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  gap: 20,
};

/* -------------------------------------------------------------------------- */
/* SCENE 1: TURUN KE $3,650 & PANIK (0 - 198f)                                */
/* -------------------------------------------------------------------------- */
export const D6A: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardIn = spring({ frame, fps, config: { damping: 16, stiffness: 130 } });
  const drop = interpolate(frame, [20, 95], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const price = Math.round(3740 - 90 * drop);

  return (
    <CameraRig
      autoMotionBlur={0.95}
      keyframes={[
        { frame: 0, x: 0, y: 20, zoom: 0.95 },
        { frame: 20, x: 0, y: 0, zoom: 1.0 },
        { frame: 85, x: -10, y: 12, zoom: 1.06, rotate: -1.0 },
        { frame: 198, x: 0, y: 0, zoom: 1.0, rotate: 0 },
      ]}
    >
      <div style={stageBox}>
        <div style={{ ...pearlCard, width: "100%", padding: "32px 32px", opacity: cardIn, transform: `translateY(${interpolate(cardIn, [0, 1], [40, 0])}px)` }}>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 4, background: "linear-gradient(90deg, #DC2626, #F97316)" }} />

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <div>
              <div style={{ fontSize: 18, fontWeight: 700, color: "#64748B" }}>XAU/USD • KEMARIN SORE</div>
              <div style={{ fontSize: 56, fontWeight: 900, color: "#DC2626", lineHeight: 1.08 }}>${price.toLocaleString()}</div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 16px", borderRadius: 999, background: "rgba(220,38,38,0.12)", color: "#DC2626", fontSize: 19, fontWeight: 900 }}>
              <TrendingDown size={22} /> -2.4%
            </div>
          </div>

          <svg width="100%" height="200" viewBox="0 0 800 200">
            <defs>
              <linearGradient id="dropGrad6" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#DC2626" stopOpacity="0.26" />
                <stop offset="100%" stopColor="#DC2626" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d="M 20 35 L 180 55 L 320 95 L 490 135 L 650 175 L 780 165 L 780 195 L 20 195 Z" fill="url(#dropGrad6)" opacity={drop} />
            <path
              d="M 20 35 L 180 55 L 320 95 L 490 135 L 650 175 L 780 165"
              fill="none"
              stroke="#DC2626"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray="950"
              strokeDashoffset={950 * (1 - drop)}
            />
          </svg>
        </div>

        <VoSyncedReveal triggerMs={4880} durationFrames={14}>
          <div style={{ padding: "14px 26px", borderRadius: 999, background: "linear-gradient(135deg, #991B1B, #DC2626)", color: "#FFFFFF", display: "flex", alignItems: "center", gap: 10, boxShadow: "0 18px 40px rgba(220,38,38,0.3)" }}>
            <AlertTriangle size={22} color="#FFFFFF" />
            <span style={{ fontSize: 21, fontWeight: 800 }}>Banyak Akun Langsung Panik</span>
          </div>
        </VoSyncedReveal>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 2: BALIK KE $3,700-AN & FOMO BUY (198 - 396f)                       */
/* -------------------------------------------------------------------------- */
export const D6B: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const bounce = interpolate(frame, [15, 95], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cursorT = spring({ frame: Math.max(0, frame - 115), fps, config: { damping: 14, stiffness: 140 } });
  const btnScale = interpolate(cursorT, [0, 0.6, 1], [1, 1.06, 0.96]);

  return (
    <CameraRig
      autoMotionBlur={0.9}
      keyframes={[
        { frame: 0, x: 35, y: 0, zoom: 0.96 },
        { frame: 20, x: 0, y: 0, zoom: 1.0 },
        { frame: 130, x: 0, y: 12, zoom: 1.06 },
        { frame: 198, x: 0, y: 0, zoom: 1.0 },
      ]}
    >
      <div style={stageBox}>
        <div style={{ ...pearlCard, width: "100%", padding: "32px 32px" }}>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 4, background: "linear-gradient(90deg, #16A34A, #8BE3AD)" }} />

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <div>
              <div style={{ fontSize: 18, fontWeight: 700, color: "#15803D" }}>REBOUND HARI INI</div>
              <div style={{ fontSize: 54, fontWeight: 900, color: "#0F172A", lineHeight: 1.08 }}>
                ${Math.round(3650 + 56 * bounce).toLocaleString()}
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 16px", borderRadius: 999, background: "rgba(22,163,74,0.14)", color: "#16A34A", fontSize: 19, fontWeight: 900 }}>
              <TrendingUp size={22} /> PANTULAN
            </div>
          </div>

          <svg width="100%" height="170" viewBox="0 0 800 170">
            <path
              d="M 20 145 L 180 130 L 340 90 L 520 65 L 780 35"
              fill="none"
              stroke="#16A34A"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray="900"
              strokeDashoffset={900 * (1 - bounce)}
            />
          </svg>

          <VoSyncedReveal triggerMs={10080} sceneStartMs={6600} durationFrames={14}>
            <div style={{ marginTop: 14, padding: "18px 24px", borderRadius: 22, background: "rgba(255,255,255,0.85)", border: "1.5px solid rgba(22,163,74,0.3)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontSize: 16, fontWeight: 800, color: "#EA580C" }}>SINYAL PSIKOLOGI MARKET</div>
                <div style={{ fontSize: 22, fontWeight: 900, color: "#0F172A" }}>Rasa FOMO Mulai Muncul</div>
              </div>
              <div style={{ padding: "12px 22px", borderRadius: 999, background: "#16A34A", color: "#FFFFFF", fontSize: 19, fontWeight: 900, transform: `scale(${btnScale})`, position: "relative" }}>
                BUY NOW?
                <MousePointer2 size={28} color="#0F172A" fill="#FFFFFF" style={{ position: "absolute", right: -10, bottom: -18 }} />
              </div>
            </div>
          </VoSyncedReveal>
        </div>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 3: PANTULAN TERASA BERAT DI RESISTANCE (396 - 552f)                  */
/* -------------------------------------------------------------------------- */
export const D6C: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const press = spring({ frame: Math.max(0, frame - 35), fps, config: { damping: 14, stiffness: 120 } });

  return (
    <CameraRig
      autoMotionBlur={0.85}
      keyframes={[
        { frame: 0, x: -30, y: 0, zoom: 0.96 },
        { frame: 18, x: 0, y: 0, zoom: 1.0 },
        { frame: 100, x: 0, y: -12, zoom: 1.06 },
        { frame: 156, x: 0, y: 0, zoom: 1.0 },
      ]}
    >
      <div style={stageBox}>
        <div style={{ ...pearlCard, width: "100%", padding: "32px 32px" }}>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 4, background: "linear-gradient(90deg, #F59E0B, #DC2626)" }} />

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <Gauge size={28} color="#D97706" />
              <span style={{ fontSize: 22, fontWeight: 900, color: "#0F172A" }}>TEKANAN AREA $3,710</span>
            </div>
            <span style={{ fontSize: 17, fontWeight: 800, color: "#B45309", background: "rgba(245,158,11,0.16)", padding: "6px 14px", borderRadius: 999 }}>
              TERTAHAN
            </span>
          </div>

          <div style={{ padding: "22px 24px", borderRadius: 24, background: "rgba(220,38,38,0.08)", border: "1.5px solid rgba(220,38,38,0.28)", marginBottom: 18 }}>
            <div style={{ fontSize: 18, fontWeight: 800, color: "#991B1B", marginBottom: 10 }}>BEBAN JUAL DI ATAS</div>
            <div style={{ width: "100%", height: 18, borderRadius: 999, background: "rgba(15,23,42,0.08)" }}>
              <div style={{ width: `${interpolate(press, [0, 1], [30, 88])}%`, height: "100%", borderRadius: 999, background: "linear-gradient(90deg, #F59E0B, #DC2626)" }} />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 17, fontWeight: 700, color: "#64748B", marginTop: 10 }}>
              <span>Momentum Buyer Melemah</span>
              <span style={{ color: "#DC2626" }}>88% Tekanan Jual</span>
            </div>
          </div>

          <div style={{ fontSize: 22, fontWeight: 800, color: "#0F172A", textAlign: "center" }}>
            Kenapa Pantulannya Terasa Berat Banget?
          </div>
        </div>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 4: HEAD FAKE — PPI 2x LIPAT & NEW YORK SESSION (552 - 998f)          */
/* -------------------------------------------------------------------------- */
export const D6D: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Flip right at "Semalam data PPI Amerika" (~20400ms -> ~60f into scene)
  const flip = spring({ frame: Math.max(0, frame - 55), fps, config: { damping: 14, stiffness: 120 } });
  const rotY = interpolate(flip, [0, 1], [0, 180]);
  const showDark = rotY > 90;

  return (
    <CameraRig
      autoMotionBlur={1.1}
      keyframes={[
        { frame: 0, x: 0, y: 0, zoom: 1.0 },
        { frame: 55, x: 0, y: 0, zoom: 1.03 },
        { frame: 75, x: 0, y: -14, zoom: 1.12, rotate: -1.4 },
        { frame: 180, x: 0, y: 0, zoom: 1.03, rotate: 0 },
        { frame: 446, x: 0, y: 0, zoom: 1.0 },
      ]}
    >
      <div style={{ ...stageBox, perspective: 1450 }}>
        <div style={{ width: "100%", transformStyle: "preserve-3d", transform: `rotateY(${showDark ? rotY - 180 : rotY}deg)` }}>
          {!showDark ? (
            <div style={{ ...pearlCard, width: "100%", padding: "44px 34px", textAlign: "center" }}>
              <div style={{ fontSize: 21, fontWeight: 800, color: "#64748B" }}>BUKAN SOAL INDIKATOR</div>
              <div style={{ fontSize: 38, fontWeight: 900, color: "#0F172A", marginTop: 8 }}>Masalahnya Bukan di Teknikal!</div>
            </div>
          ) : (
            <div style={{ ...darkCard, width: "100%", padding: "32px 30px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <Flame size={28} color="#F87171" />
                  <span style={{ fontSize: 23, fontWeight: 900, color: "#FFFFFF" }}>DATA CORE PPI AMERIKA</span>
                </div>
                <span style={{ fontSize: 16, fontWeight: 800, color: "#FCA5A5", background: "rgba(220,38,38,0.28)", padding: "6px 14px", borderRadius: 999 }}>
                  2× PREDIKSI
                </span>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 18 }}>
                <div style={{ padding: "20px", borderRadius: 22, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)" }}>
                  <div style={{ fontSize: 16, color: "#94A3B8", fontWeight: 700 }}>PREDIKSI PASAR</div>
                  <div style={{ fontSize: 42, fontWeight: 900, color: "#CBD5E1", marginTop: 4 }}>0.2%</div>
                </div>
                <div style={{ padding: "20px", borderRadius: 22, background: "rgba(220,38,38,0.20)", border: "1.5px solid rgba(248,113,113,0.45)" }}>
                  <div style={{ fontSize: 16, color: "#FCA5A5", fontWeight: 800 }}>AKTUAL RILIS</div>
                  <div style={{ fontSize: 42, fontWeight: 900, color: "#F87171", marginTop: 4 }}>0.4% ↑</div>
                </div>
              </div>

              <VoSyncedReveal triggerMs={25920} sceneStartMs={18400} durationFrames={14}>
                <div style={{ padding: "16px 20px", borderRadius: 18, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)", display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <Lock size={22} color="#FBBF24" />
                    <span style={{ fontSize: 20, fontWeight: 800, color: "#FDE68A" }}>Suku Bunga Tinggi Masih Bertahan</span>
                  </div>
                </div>
              </VoSyncedReveal>

              <VoSyncedReveal triggerMs={31580} sceneStartMs={18400} durationFrames={14}>
                <div style={{ padding: "14px 20px", borderRadius: 18, background: "rgba(220,38,38,0.18)", display: "flex", alignItems: "center", gap: 10 }}>
                  <ArrowDownRight size={24} color="#F87171" />
                  <span style={{ fontSize: 19, fontWeight: 800, color: "#FECACA" }}>Rentan Ketarik Turun Saat Sesi New York Buka</span>
                </div>
              </VoSyncedReveal>
            </div>
          )}
        </div>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 5: RETAIL SALES & DUAL KEY LEVELS (998 - 1307f)                      */
/* -------------------------------------------------------------------------- */
export const D6E: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <CameraRig
      autoMotionBlur={0.9}
      keyframes={[
        { frame: 0, x: -35, y: 0, zoom: 0.96 },
        { frame: 20, x: 0, y: 0, zoom: 1.0 },
        { frame: 220, x: 0, y: 8, zoom: 1.05 },
        { frame: 309, x: 0, y: 0, zoom: 1.0 },
      ]}
    >
      <div style={stageBox}>
        <div style={{ padding: "12px 26px", borderRadius: 999, background: "rgba(15,23,42,0.92)", color: "#FFFFFF", display: "flex", alignItems: "center", gap: 10, boxShadow: "0 16px 36px rgba(15,23,42,0.22)" }}>
          <CalendarClock size={20} color="#4ADE80" />
          <span style={{ fontSize: 19, fontWeight: 800 }}>PENENTU: RETAIL SALES AS MALAM INI</span>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18, width: "100%" }}>
          <VoSyncedReveal triggerMs={37760} sceneStartMs={33280} durationFrames={14}>
            <div style={{ ...pearlCard, padding: "28px 22px", border: "1.5px solid rgba(220,38,38,0.35)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 17, fontWeight: 800, color: "#DC2626" }}>
                <ArrowDownRight size={20} /> BATAS BAWAH
              </div>
              <div style={{ fontSize: 44, fontWeight: 900, color: "#0F172A", marginTop: 8 }}>$3,642</div>
              <div style={{ fontSize: 17, fontWeight: 700, color: "#64748B", marginTop: 8 }}>Jika Retail Sales Kuat</div>
            </div>
          </VoSyncedReveal>

          <VoSyncedReveal triggerMs={40280} sceneStartMs={33280} durationFrames={14}>
            <div style={{ ...pearlCard, padding: "28px 22px", border: "2px solid #16A34A" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 17, fontWeight: 800, color: "#16A34A" }}>
                <ArrowUpRight size={20} /> KONFIRMASI AMAN
              </div>
              <div style={{ fontSize: 44, fontWeight: 900, color: "#0F172A", marginTop: 8 }}>$3,730</div>
              <div style={{ fontSize: 17, fontWeight: 700, color: "#15803D", marginTop: 8 }}>Jika Retail Sales Lemah ✓</div>
            </div>
          </VoSyncedReveal>
        </div>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 6: CTA — PANTAU BARENG DUPOIN (1307 - 1425f)                         */
/* -------------------------------------------------------------------------- */
export const D6F: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 150 } });
  const exit = interpolate(frame, [96, 118], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <CameraRig
      autoMotionBlur={0.8}
      keyframes={[
        { frame: 0, x: 0, y: 16, zoom: 0.96 },
        { frame: 20, x: 0, y: 0, zoom: 1.03 },
        { frame: 118, x: 0, y: 0, zoom: 0.95 },
      ]}
    >
      <div style={{ ...stageBox, opacity: exit }}>
        <DepthLayer depth={0} style={{ width: "100%" }}>
          <div style={{ ...pearlCard, width: "100%", padding: "38px 34px", textAlign: "center", opacity: pop }}>
            <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 4, background: "linear-gradient(90deg, #16A34A, #0284C7)" }} />
            <ShieldCheck size={48} color="#16A34A" style={{ margin: "0 auto 14px" }} />
            <div style={{ fontSize: 34, fontWeight: 900, color: "#0F172A" }}>Jangan Masuk Tanpa Rencana</div>
            <div style={{ fontSize: 20, fontWeight: 600, color: "#475569", marginTop: 8, marginBottom: 24 }}>
              Patuhi Level $3,642 &amp; $3,730 Malam Ini
            </div>

            <div style={{ padding: "20px 30px", borderRadius: 999, background: "linear-gradient(135deg, #15803D, #16A34A)", color: "#FFFFFF", display: "inline-flex", alignItems: "center", gap: 12, boxShadow: "0 18px 40px rgba(22,163,74,0.34)" }}>
              <Sparkles size={24} color="#FFFFFF" />
              <span style={{ fontSize: 25, fontWeight: 900 }}>PANTAU UPDATE BARENG DUPOIN</span>
            </div>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* OUTRO: DUPOIN LOGO FADE-IN (50f, Opacity 0% -> 100%)                       */
/* -------------------------------------------------------------------------- */
export const D6Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const logoOpacity = interpolate(frame, [0, 26], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        background: "#0284C7",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
      }}
    >
      <Img src={staticFile("brands/dupoin/logo.png")} style={{ width: "100%", height: "100%", objectFit: "cover", opacity: logoOpacity }} />
    </div>
  );
};
