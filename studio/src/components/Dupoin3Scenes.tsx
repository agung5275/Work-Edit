import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { AlertTriangle, ArrowDownRight, ArrowUpRight, Calendar, CheckCircle2, Globe2, ShieldAlert, Sparkles, TrendingDown, TrendingUp } from "lucide-react";
import { STYLE_THEME } from "../theme";
import { CameraRig, DepthLayer } from "./CameraRig";
import { VoSyncedReveal } from "./MotionPrimitives";

const pearlCard: React.CSSProperties = {
  background: "linear-gradient(155deg, rgba(241, 246, 244, 0.94) 0%, rgba(212, 231, 223, 0.88) 100%)",
  backdropFilter: "blur(24px) saturate(160%)",
  WebkitBackdropFilter: "blur(24px) saturate(160%)",
  borderRadius: 34,
  border: "1px solid rgba(22, 163, 74, 0.22)",
  boxShadow:
    "inset 0 1.5px 0 rgba(255,255,255,0.96), 0 34px 80px rgba(15, 23, 42, 0.12), 0 14px 32px rgba(16, 185, 129, 0.18), 0 2px 6px rgba(15, 23, 42, 0.06)",
  position: "relative",
  overflow: "hidden",
};

const darkAlertCard: React.CSSProperties = {
  background: "linear-gradient(160deg, rgba(15, 23, 42, 0.96) 0%, rgba(17, 24, 39, 0.98) 100%)",
  backdropFilter: "blur(26px) saturate(160%)",
  WebkitBackdropFilter: "blur(26px) saturate(160%)",
  borderRadius: 34,
  border: "1px solid rgba(220, 38, 38, 0.35)",
  boxShadow:
    "inset 0 1.5px 0 rgba(255,255,255,0.16), 0 36px 90px rgba(15, 23, 42, 0.35), 0 12px 32px rgba(220, 38, 38, 0.22)",
  position: "relative",
  overflow: "hidden",
};

/* -------------------------------------------------------------------------- */
/* SCENE 1: THE STAKES — Badai Desember Belum Selesai (0 - 261f)              */
/* -------------------------------------------------------------------------- */
export const D3A: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardIn = spring({ frame, fps, config: { damping: 16, stiffness: 130 } });
  const cardY = interpolate(cardIn, [0, 1], [60, 0]);

  return (
    <CameraRig
      autoMotionBlur={0.9}
      keyframes={[
        { frame: 0, x: 0, y: 18, zoom: 0.96 },
        { frame: 24, x: 0, y: 0, zoom: 1.0 },
        { frame: 145, x: 0, y: 0, zoom: 1.0 },
        { frame: 165, x: 0, y: -24, zoom: 1.09, rotate: -1.2 },
        { frame: 261, x: 0, y: -18, zoom: 1.06, rotate: 0 },
      ]}
    >
      <div style={{ position: "absolute", top: 470, bottom: 470, left: 84, right: 84, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div
          style={{
            ...pearlCard,
            width: "100%",
            padding: "36px 34px",
            transform: `translateY(${cardY}px)`,
            opacity: cardIn,
          }}
        >
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 4, background: "linear-gradient(90deg, #16A34A, #8BE3AD)" }} />

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <Calendar size={26} color="#15803D" />
              <span style={{ fontSize: 22, fontWeight: 700, color: "#0F172A", letterSpacing: 0.4 }}>KALENDER DESEMBER</span>
            </div>
            <span style={{ fontSize: 18, fontWeight: 700, color: "#15803D", background: "rgba(22,163,74,0.12)", padding: "6px 14px", borderRadius: 999 }}>
              WEEK 2 → WEEK 3
            </span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <VoSyncedReveal triggerMs={2400} durationFrames={14}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 22px", borderRadius: 22, background: "rgba(255,255,255,0.72)", border: "1px solid rgba(22,163,74,0.18)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <CheckCircle2 size={28} color="#16A34A" />
                  <div>
                    <div style={{ fontSize: 24, fontWeight: 800, color: "#0F172A" }}>FOMC Rate Decision</div>
                    <div style={{ fontSize: 17, color: "#475569" }}>9 Des • Suku Bunga 4.25%</div>
                  </div>
                </div>
                <span style={{ fontSize: 18, fontWeight: 700, color: "#16A34A" }}>SELESAI</span>
              </div>
            </VoSyncedReveal>

            <VoSyncedReveal triggerMs={3400} durationFrames={14}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 22px", borderRadius: 22, background: "rgba(255,255,255,0.72)", border: "1px solid rgba(22,163,74,0.18)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <CheckCircle2 size={28} color="#16A34A" />
                  <div>
                    <div style={{ fontSize: 24, fontWeight: 800, color: "#0F172A" }}>US CPI Inflation</div>
                    <div style={{ fontSize: 17, color: "#475569" }}>10 Des • Core CPI 2.9%</div>
                  </div>
                </div>
                <span style={{ fontSize: 18, fontWeight: 700, color: "#16A34A" }}>SELESAI</span>
              </div>
            </VoSyncedReveal>

            <VoSyncedReveal triggerMs={4920} durationFrames={14}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "22px 24px", borderRadius: 24, background: "linear-gradient(135deg, rgba(220,38,38,0.12), rgba(225,29,72,0.08))", border: "1.5px solid rgba(220,38,38,0.45)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <AlertTriangle size={30} color="#DC2626" />
                  <div>
                    <div style={{ fontSize: 25, fontWeight: 800, color: "#991B1B" }}>BADAI MINGGU INI</div>
                    <div style={{ fontSize: 18, fontWeight: 600, color: "#DC2626" }}>Risiko Tinggi • 4 Bank Sentral</div>
                  </div>
                </div>
                <span style={{ fontSize: 18, fontWeight: 800, color: "#FFFFFF", background: "#DC2626", padding: "6px 14px", borderRadius: 999 }}>
                  WASPADA
                </span>
              </div>
            </VoSyncedReveal>
          </div>
        </div>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 2: THE BIG QUESTION — Emas Terpukul & Dot Plot 2027 (261 - 574f)     */
/* -------------------------------------------------------------------------- */
export const D3B: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const draw = interpolate(frame, [20, 120], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const rateGauge = spring({ frame: Math.max(0, frame - 90), fps, config: { damping: 14, stiffness: 110 } });

  return (
    <CameraRig
      autoMotionBlur={0.85}
      keyframes={[
        { frame: 0, x: 40, y: 0, zoom: 0.97 },
        { frame: 25, x: 0, y: 0, zoom: 1.0 },
        { frame: 180, x: -16, y: -12, zoom: 1.05 },
        { frame: 313, x: 0, y: 0, zoom: 1.0 },
      ]}
    >
      <div style={{ position: "absolute", top: 470, bottom: 470, left: 84, right: 84, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ ...pearlCard, width: "100%", padding: "34px 34px" }}>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 4, background: "linear-gradient(90deg, #DC2626, #F59E0B)" }} />

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 18 }}>
            <div>
              <div style={{ fontSize: 19, fontWeight: 700, color: "#64748B", letterSpacing: 1 }}>XAU / USD SPOT</div>
              <div style={{ fontSize: 52, fontWeight: 900, color: "#0F172A", lineHeight: 1.1 }}>$3,742</div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, background: "rgba(220,38,38,0.12)", padding: "8px 16px", borderRadius: 999 }}>
              <TrendingDown size={22} color="#DC2626" />
              <span style={{ fontSize: 20, fontWeight: 800, color: "#DC2626" }}>Dari $3,831</span>
            </div>
          </div>

          <svg width="100%" height="230" viewBox="0 0 840 230" style={{ overflow: "visible" }}>
            <defs>
              <linearGradient id="goldDrop" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#DC2626" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#DC2626" stopOpacity="0.0" />
              </linearGradient>
            </defs>
            <path
              d="M 20 150 L 140 90 L 260 40 L 380 65 L 520 135 L 670 175 L 820 165 L 820 220 L 20 220 Z"
              fill="url(#goldDrop)"
              opacity={draw}
            />
            <path
              d="M 20 150 L 140 90 L 260 40 L 380 65 L 520 135 L 670 175 L 820 165"
              fill="none"
              stroke="#DC2626"
              strokeWidth="7"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="1100"
              strokeDashoffset={1100 * (1 - draw)}
            />
            <circle cx="260" cy="40" r="10" fill="#16A34A" opacity={draw} />
            <text x="260" y="22" textAnchor="middle" fill="#15803D" fontSize="20" fontWeight="800" opacity={draw}>
              $3,831
            </text>
          </svg>

          <VoSyncedReveal triggerMs={13500} sceneStartMs={8700} durationFrames={15}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginTop: 18 }}>
              <div style={{ padding: "18px 20px", borderRadius: 22, background: "rgba(255,255,255,0.75)", border: "1px solid rgba(15,23,42,0.08)" }}>
                <div style={{ fontSize: 17, fontWeight: 700, color: "#64748B" }}>FED RATE SAAT INI</div>
                <div style={{ fontSize: 38, fontWeight: 900, color: "#0F172A", marginTop: 4 }}>
                  {(4.0 + 0.25 * rateGauge).toFixed(2)}%
                </div>
              </div>
              <div style={{ padding: "18px 20px", borderRadius: 22, background: "rgba(220,38,38,0.08)", border: "1px solid rgba(220,38,38,0.25)" }}>
                <div style={{ fontSize: 17, fontWeight: 700, color: "#991B1B" }}>DOT PLOT 2027</div>
                <div style={{ fontSize: 38, fontWeight: 900, color: "#DC2626", marginTop: 4 }}>
                  4.60% ↑
                </div>
              </div>
            </div>
          </VoSyncedReveal>
        </div>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 3: THE HEAD FAKE — "Salah Besar!" (574 - 1048f)                      */
/* -------------------------------------------------------------------------- */
export const D3C: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Head fake flip at frame ~133 (4.4s into scene = ~23580ms)
  const flipProgress = spring({ frame: Math.max(0, frame - 133), fps, config: { damping: 14, stiffness: 120 } });
  const rotateY = interpolate(flipProgress, [0, 1], [0, 180]);
  const showBack = rotateY > 90;

  return (
    <CameraRig
      autoMotionBlur={1.0}
      keyframes={[
        { frame: 0, x: 0, y: 0, zoom: 1.0 },
        { frame: 120, x: 0, y: 0, zoom: 1.02 },
        { frame: 142, x: 0, y: -14, zoom: 1.12, rotate: -1.4 },
        { frame: 220, x: 0, y: 0, zoom: 1.04, rotate: 0 },
        { frame: 474, x: 0, y: 0, zoom: 1.0 },
      ]}
    >
      <div style={{ position: "absolute", top: 470, bottom: 470, left: 84, right: 84, display: "flex", alignItems: "center", justifyContent: "center", perspective: 1400 }}>
        <div
          style={{
            width: "100%",
            transformStyle: "preserve-3d",
            transform: `rotateY(${showBack ? rotateY - 180 : rotateY}deg)`,
          }}
        >
          {!showBack ? (
            <div style={{ ...pearlCard, padding: "44px 36px", textAlign: "center" }}>
              <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 4, background: "#16A34A" }} />
              <TrendingUp size={56} color="#16A34A" style={{ margin: "0 auto 18px" }} />
              <div style={{ fontSize: 22, fontWeight: 700, color: "#15803D", letterSpacing: 1 }}>EKSPEKTASI UMUM</div>
              <div style={{ fontSize: 42, fontWeight: 900, color: "#0F172A", marginTop: 10 }}>Senin Tenang &amp; Recovery?</div>
              <div style={{ fontSize: 24, color: "#475569", marginTop: 14 }}>Banyak trader mengira pasar mulai pulih...</div>
            </div>
          ) : (
            <div style={{ ...darkAlertCard, padding: "34px 32px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 22 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <ShieldAlert size={30} color="#F87171" />
                  <span style={{ fontSize: 24, fontWeight: 900, color: "#FFFFFF" }}>SALAH BESAR!</span>
                </div>
                <span style={{ fontSize: 16, fontWeight: 800, color: "#FCA5A5", background: "rgba(220,38,38,0.25)", padding: "6px 14px", borderRadius: 999 }}>
                  3 BANK SENTRAL LAGI
                </span>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {[
                  { bank: "ECB (Eropa)", date: "Kamis, 17 Des", tag: "HIGH IMPACT", triggerMs: 26940 },
                  { bank: "BoE (Inggris)", date: "Kamis, 17 Des", tag: "HIGH IMPACT", triggerMs: 28320 },
                  { bank: "BoJ (Jepang)", date: "Jumat, 18 Des", tag: "HIGH IMPACT", triggerMs: 28900 },
                ].map((item) => (
                  <VoSyncedReveal key={item.bank} triggerMs={item.triggerMs} sceneStartMs={19067} durationFrames={12}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "18px 22px", borderRadius: 20, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(248,113,113,0.28)" }}>
                      <div>
                        <div style={{ fontSize: 24, fontWeight: 800, color: "#FFFFFF" }}>{item.bank}</div>
                        <div style={{ fontSize: 17, color: "#94A3B8" }}>{item.date}</div>
                      </div>
                      <span style={{ fontSize: 16, fontWeight: 800, color: "#F87171" }}>{item.tag}</span>
                    </div>
                  </VoSyncedReveal>
                ))}
              </div>

              <VoSyncedReveal triggerMs={31120} sceneStartMs={19067} durationFrames={14}>
                <div style={{ marginTop: 18, padding: "14px 18px", borderRadius: 16, background: "rgba(220,38,38,0.18)", display: "flex", alignItems: "center", gap: 12 }}>
                  <Globe2 size={24} color="#FCA5A5" />
                  <span style={{ fontSize: 20, fontWeight: 700, color: "#FECACA" }}>Likuiditas global ditarik ulang dari segala arah!</span>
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
/* SCENE 4: RE-HOOK & CTA — Level Kunci & Follow Dupoin (1048 - 1395f)        */
/* -------------------------------------------------------------------------- */
export const D3D: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const ctaPop = spring({ frame: Math.max(0, frame - 225), fps, config: { damping: 12, stiffness: 160 } });

  return (
    <CameraRig
      autoMotionBlur={0.8}
      keyframes={[
        { frame: 0, x: -30, y: 0, zoom: 0.97 },
        { frame: 24, x: 0, y: 0, zoom: 1.0 },
        { frame: 230, x: 0, y: 12, zoom: 1.05 },
        { frame: 347, x: 0, y: 8, zoom: 1.03 },
      ]}
    >
      <div style={{ position: "absolute", top: 470, bottom: 470, left: 84, right: 84, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <DepthLayer depth={0} style={{ width: "100%" }}>
          <div style={{ ...pearlCard, width: "100%", padding: "34px 34px" }}>
            <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 4, background: "linear-gradient(90deg, #16A34A, #0F172A)" }} />

            <div style={{ fontSize: 20, fontWeight: 800, color: "#15803D", letterSpacing: 1, marginBottom: 16 }}>
              LEVEL KUNCI MINGGU INI
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24 }}>
              <div style={{ padding: "20px", borderRadius: 22, background: "rgba(255,255,255,0.78)", border: "1px solid rgba(22,163,74,0.25)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#16A34A", fontWeight: 800, fontSize: 18 }}>
                  <ArrowUpRight size={20} /> RESISTANCE
                </div>
                <div style={{ fontSize: 36, fontWeight: 900, color: "#0F172A", marginTop: 6 }}>$3,831</div>
              </div>
              <div style={{ padding: "20px", borderRadius: 22, background: "rgba(255,255,255,0.78)", border: "1px solid rgba(220,38,38,0.25)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#DC2626", fontWeight: 800, fontSize: 18 }}>
                  <ArrowDownRight size={20} /> SUPPORT
                </div>
                <div style={{ fontSize: 36, fontWeight: 900, color: "#0F172A", marginTop: 6 }}>$3,700</div>
              </div>
            </div>

            <div
              style={{
                padding: "22px 28px",
                borderRadius: 999,
                background: "linear-gradient(135deg, #15803D 0%, #16A34A 100%)",
                boxShadow: "0 20px 44px rgba(22, 163, 74, 0.35), inset 0 1.5px 0 rgba(255,255,255,0.4)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 14,
                transform: `scale(${interpolate(ctaPop, [0, 1], [0.92, 1.03])})`,
              }}
            >
              <Sparkles size={26} color="#FFFFFF" />
              <span style={{ fontSize: 28, fontWeight: 900, color: "#FFFFFF", letterSpacing: 0.5 }}>
                FOLLOW DUPOIN SEKARANG
              </span>
            </div>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* OUTRO: DUPOIN LOGO FADE-IN (61f / ~2.0s, Opacity 0% -> 100%)               */
/* -------------------------------------------------------------------------- */
export const D3Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const logoOpacity = interpolate(frame, [0, 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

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
      <Img
        src={staticFile("brands/dupoin/logo.png")}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          opacity: logoOpacity,
        }}
      />
    </div>
  );
};
