import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import {
  Activity,
  Crosshair,
  Flame,
  Layers,
  MousePointer2,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Target,
  TrendingUp,
  Zap,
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
  border: "1px solid rgba(220, 38, 38, 0.38)",
  boxShadow:
    "inset 0 1.5px 0 rgba(255,255,255,0.16), 0 36px 90px rgba(15, 23, 42, 0.36), 0 12px 32px rgba(220, 38, 38, 0.24)",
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
/* SCENE 1: THE STAKES — Analisa Benar Tapi Kena SL Duluan (0 - 348f)         */
/* -------------------------------------------------------------------------- */
export const S5A: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardIn = spring({ frame, fps, config: { damping: 16, stiffness: 130 } });
  const chartProgress = interpolate(frame, [30, 210], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slHit = frame >= 133;
  const flyUp = frame >= 175;

  return (
    <CameraRig
      autoMotionBlur={0.95}
      keyframes={[
        { frame: 0, x: 0, y: 20, zoom: 0.95 },
        { frame: 22, x: 0, y: 0, zoom: 1.0 },
        { frame: 130, x: 0, y: 0, zoom: 1.0 },
        { frame: 145, x: -12, y: 18, zoom: 1.08, rotate: -1.1 },
        { frame: 195, x: 10, y: -14, zoom: 1.05, rotate: 0.6 },
        { frame: 348, x: 0, y: 0, zoom: 1.0, rotate: 0 },
      ]}
    >
      <div style={stageBox}>
        <div
          style={{
            ...pearlCard,
            width: "100%",
            padding: "32px 32px",
            transform: `translateY(${interpolate(cardIn, [0, 1], [50, 0])}px)`,
            opacity: cardIn,
          }}
        >
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 4, background: "linear-gradient(90deg, #16A34A, #DC2626, #16A34A)" }} />

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <Target size={24} color="#15803D" />
              <span style={{ fontSize: 21, fontWeight: 800, color: "#0F172A" }}>ANALISA BUY • XAU/USD</span>
            </div>
            <VoSyncedReveal triggerMs={2060} durationFrames={12}>
              <span style={{ fontSize: 17, fontWeight: 800, color: "#15803D", background: "rgba(22,163,74,0.14)", padding: "6px 14px", borderRadius: 999 }}>
                100% VALID
              </span>
            </VoSyncedReveal>
          </div>

          <svg width="100%" height="260" viewBox="0 0 840 260" style={{ overflow: "visible" }}>
            {/* SL Dashed Line */}
            <line x1="20" y1="195" x2="820" y2="195" stroke="rgba(220, 38, 38, 0.55)" strokeWidth="3" strokeDasharray="10 8" />
            <text x="30" y="185" fill="#DC2626" fontSize="18" fontWeight="800">STOP LOSS (-$85)</text>

            {/* Entry Line */}
            <line x1="20" y1="145" x2="820" y2="145" stroke="rgba(15, 23, 42, 0.25)" strokeWidth="2" strokeDasharray="6 6" />
            <text x="30" y="135" fill="#475569" fontSize="17" fontWeight="700">ENTRY BUY</text>

            {/* Price Path: dips sharply to SL at x=360, then rockets up */}
            <path
              d="M 40 145 L 180 130 L 280 155 L 360 222 L 430 140 L 580 85 L 780 28"
              fill="none"
              stroke={flyUp ? "#16A34A" : slHit ? "#DC2626" : "#0F172A"}
              strokeWidth="8"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="1050"
              strokeDashoffset={1050 * (1 - chartProgress)}
            />

            {slHit && (
              <g>
                <circle cx="360" cy="222" r="14" fill="#DC2626" />
                <rect x="295" y="232" width="130" height="32" rx="16" fill="#DC2626" />
                <text x="360" y="254" textAnchor="middle" fill="#FFFFFF" fontSize="17" fontWeight="900">KENA SL!</text>
              </g>
            )}

            {flyUp && (
              <g>
                <circle cx="780" cy="28" r="12" fill="#16A34A" />
                <rect x="655" y="4" width="165" height="34" rx="17" fill="#16A34A" />
                <text x="738" y="27" textAnchor="middle" fill="#FFFFFF" fontSize="18" fontWeight="900">+240 PIPS ↑</text>
              </g>
            )}
          </svg>
        </div>

        <VoSyncedReveal triggerMs={8920} durationFrames={14}>
          <div
            style={{
              background: "linear-gradient(135deg, #0F172A 0%, #1E293B 100%)",
              color: "#FFFFFF",
              padding: "16px 28px",
              borderRadius: 999,
              display: "flex",
              alignItems: "center",
              gap: 12,
              boxShadow: "0 20px 44px rgba(15, 23, 42, 0.24)",
            }}
          >
            <Flame size={22} color="#F87171" />
            <span style={{ fontSize: 22, fontWeight: 800 }}>Korban Jebakan Paling Klasik di Market</span>
          </div>
        </VoSyncedReveal>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 2: THE BIG QUESTION — Salah Pilih Indikator? (348 - 568f)            */
/* -------------------------------------------------------------------------- */
export const S5B: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cursorMove = interpolate(frame, [40, 170], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cx = interpolate(cursorMove, [0, 0.5, 1], [190, 620, 220]);
  const cy = interpolate(cursorMove, [0, 0.5, 1], [180, 210, 360]);

  const tiles = [
    { name: "RSI (14)", sub: "Oversold?", active: frame > 30 && frame < 90 },
    { name: "MACD Cross", sub: "Signal Valid?", active: frame >= 90 && frame < 140 },
    { name: "EMA 200", sub: "Dynamic Support", active: frame >= 140 },
    { name: "Bollinger", sub: "Lower Band", active: false },
  ];

  return (
    <CameraRig
      autoMotionBlur={0.9}
      keyframes={[
        { frame: 0, x: 40, y: 0, zoom: 0.96 },
        { frame: 22, x: 0, y: 0, zoom: 1.0 },
        { frame: 170, x: 0, y: -12, zoom: 1.06 },
        { frame: 220, x: 0, y: 0, zoom: 1.0 },
      ]}
    >
      <div style={stageBox}>
        <div style={{ padding: "12px 26px", borderRadius: 999, background: "rgba(15, 23, 42, 0.08)", border: "1px solid rgba(15,23,42,0.12)" }}>
          <span style={{ fontSize: 21, fontWeight: 800, color: "#0F172A" }}>Mitos Trader: Ganti-Ganti Indikator</span>
        </div>

        <div style={{ ...pearlCard, width: "100%", padding: "28px 28px" }}>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 4, background: "linear-gradient(90deg, #16A34A, #8BE3AD)" }} />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            {tiles.map((t, i) => {
              const pop = spring({ frame: Math.max(0, frame - i * 8), fps, config: { damping: 15, stiffness: 140 } });
              return (
                <div
                  key={t.name}
                  style={{
                    padding: "24px 22px",
                    borderRadius: 24,
                    background: t.active ? "rgba(255,255,255,0.96)" : "rgba(255,255,255,0.68)",
                    border: t.active ? "2px solid #16A34A" : "1px solid rgba(15,23,42,0.08)",
                    transform: `scale(${interpolate(pop, [0, 1], [0.9, 1])})`,
                    opacity: pop,
                  }}
                >
                  <Activity size={26} color={t.active ? "#16A34A" : "#64748B"} />
                  <div style={{ fontSize: 25, fontWeight: 900, color: "#0F172A", marginTop: 10 }}>{t.name}</div>
                  <div style={{ fontSize: 17, fontWeight: 600, color: "#64748B", marginTop: 4 }}>{t.sub}</div>
                </div>
              );
            })}
          </div>

          <MousePointer2
            size={36}
            color="#0F172A"
            fill="#FFFFFF"
            style={{
              position: "absolute",
              left: cx,
              top: cy,
              filter: "drop-shadow(0 6px 12px rgba(0,0,0,0.22))",
            }}
          />
        </div>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 3: THE HEAD FAKE — Algo Liquidity Sweep Heatmap (568 - 1054f)        */
/* -------------------------------------------------------------------------- */
export const S5C: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Flip occurs right at frame 12 ("Salah besar!" -> ~19100ms)
  const flip = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 14, stiffness: 115 } });
  const rotY = interpolate(flip, [0, 1], [0, 180]);
  const showDark = rotY > 90;

  // Sweep animation synced to 30700ms (frame ~353) -> 33080ms (frame ~424)
  const sweepProg = interpolate(frame, [340, 410], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const launchProg = interpolate(frame, [405, 470], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <CameraRig
      autoMotionBlur={1.1}
      keyframes={[
        { frame: 0, x: 0, y: 0, zoom: 1.0 },
        { frame: 24, x: 0, y: -12, zoom: 1.12, rotate: -1.4 },
        { frame: 95, x: 0, y: 0, zoom: 1.03, rotate: 0 },
        { frame: 345, x: 0, y: 18, zoom: 1.08 },
        { frame: 430, x: 0, y: -10, zoom: 1.02 },
        { frame: 486, x: 0, y: 0, zoom: 1.0 },
      ]}
    >
      <div style={{ ...stageBox, perspective: 1500 }}>
        <div
          style={{
            width: "100%",
            transformStyle: "preserve-3d",
            transform: `rotateY(${showDark ? rotY - 180 : rotY}deg)`,
          }}
        >
          {!showDark ? (
            <div style={{ ...pearlCard, width: "100%", padding: "48px 34px", textAlign: "center" }}>
              <div style={{ fontSize: 34, fontWeight: 900, color: "#0F172A" }}>Salah Indikator?</div>
            </div>
          ) : (
            <div style={{ ...darkCard, width: "100%", padding: "32px 30px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <Crosshair size={28} color="#F87171" />
                  <span style={{ fontSize: 23, fontWeight: 900, color: "#FFFFFF" }}>SALAH BESAR! ALGO SWEEP</span>
                </div>
                <span style={{ fontSize: 15, fontWeight: 800, color: "#FCA5A5", background: "rgba(220,38,38,0.28)", padding: "6px 12px", borderRadius: 999 }}>
                  LIQUIDITY POOL
                </span>
              </div>

              <svg width="100%" height="260" viewBox="0 0 840 260" style={{ overflow: "visible" }}>
                {/* Resistance too clean */}
                <line x1="20" y1="55" x2="820" y2="55" stroke="rgba(148, 163, 184, 0.45)" strokeWidth="2" strokeDasharray="8 6" />
                <text x="30" y="42" fill="#94A3B8" fontSize="17" fontWeight="700">RESISTANCE TERLALU RAPI (SL CLUSTER ↑)</text>

                {/* Support too clean + Glowing SL Pool */}
                <rect x="20" y="175" width="800" height="58" rx="14" fill={sweepProg > 0.7 ? "rgba(220,38,38,0.32)" : "rgba(248,113,113,0.18)"} />
                <line x1="20" y1="180" x2="820" y2="180" stroke="#F87171" strokeWidth="3" strokeDasharray="8 6" />
                <text x="36" y="212" fill="#FCA5A5" fontSize="20" fontWeight="900">
                  {sweepProg > 0.75 ? "⚡ LIKUIDITAS RETAIL TERSAPU!" : "TUMPUKAN STOP LOSS RETAIL"}
                </text>

                {/* Algo sweep line */}
                {sweepProg > 0 && (
                  <path
                    d="M 80 140 L 240 165 L 400 226 L 490 155"
                    fill="none"
                    stroke="#EF4444"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray="550"
                    strokeDashoffset={550 * (1 - sweepProg)}
                  />
                )}

                {/* Real Launch after sweep */}
                {launchProg > 0 && (
                  <path
                    d="M 490 155 L 620 90 L 790 24"
                    fill="none"
                    stroke="#22C55E"
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeDasharray="400"
                    strokeDashoffset={400 * (1 - launchProg)}
                  />
                )}
              </svg>

              <VoSyncedReveal triggerMs={24380} durationFrames={14}>
                <div style={{ marginTop: 14, padding: "14px 18px", borderRadius: 18, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span style={{ fontSize: 19, fontWeight: 700, color: "#E2E8F0" }}>Target Algo: Area SL di Support/Resistance</span>
                  <Zap size={22} color="#FBBF24" />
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
/* SCENE 4: SOLUSI — Swing Structure & ATR Buffer (1054 - 1401f)              */
/* -------------------------------------------------------------------------- */
export const S5D: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const gaugeFill = spring({ frame: Math.max(0, frame - 45), fps, config: { damping: 14, stiffness: 100 } });
  const sliderShift = spring({ frame: Math.max(0, frame - 180), fps, config: { damping: 16, stiffness: 120 } });

  return (
    <CameraRig
      autoMotionBlur={0.85}
      keyframes={[
        { frame: 0, x: -35, y: 0, zoom: 0.96 },
        { frame: 22, x: 0, y: 0, zoom: 1.0 },
        { frame: 185, x: 0, y: 12, zoom: 1.06 },
        { frame: 347, x: 0, y: 0, zoom: 1.0 },
      ]}
    >
      <div style={stageBox}>
        <div style={{ ...pearlCard, width: "100%", padding: "32px 32px" }}>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 4, background: "linear-gradient(90deg, #16A34A, #0EA5E9)" }} />

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <ShieldCheck size={28} color="#16A34A" />
              <span style={{ fontSize: 22, fontWeight: 900, color: "#0F172A" }}>POSISI STOP LOSS AMAN</span>
            </div>
            <span style={{ fontSize: 17, fontWeight: 800, color: "#15803D", background: "rgba(22,163,74,0.14)", padding: "6px 14px", borderRadius: 999 }}>
              RUANG NAFAS
            </span>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 22 }}>
            <VoSyncedReveal triggerMs={40760} durationFrames={14}>
              <div style={{ padding: "20px", borderRadius: 24, background: "rgba(255,255,255,0.82)", border: "1px solid rgba(22,163,74,0.2)" }}>
                <Layers size={24} color="#15803D" />
                <div style={{ fontSize: 18, fontWeight: 700, color: "#64748B", marginTop: 8 }}>STRUKTUR SWING</div>
                <div style={{ fontSize: 24, fontWeight: 900, color: "#0F172A", marginTop: 4 }}>Di Luar Area Sweep</div>
              </div>
            </VoSyncedReveal>

            <VoSyncedReveal triggerMs={42540} durationFrames={14}>
              <div style={{ padding: "20px", borderRadius: 24, background: "rgba(22,163,74,0.10)", border: "1.5px solid rgba(22,163,74,0.35)" }}>
                <SlidersHorizontal size={24} color="#16A34A" />
                <div style={{ fontSize: 18, fontWeight: 700, color: "#15803D", marginTop: 8 }}>BUFFER VOLATILITAS</div>
                <div style={{ fontSize: 28, fontWeight: 900, color: "#16A34A", marginTop: 4 }}>
                  {(1.5 * gaugeFill).toFixed(1)}× ATR (14)
                </div>
              </div>
            </VoSyncedReveal>
          </div>

          {/* Interactive Comparison Meter */}
          <div style={{ padding: "18px 20px", borderRadius: 22, background: "rgba(255,255,255,0.78)", border: "1px solid rgba(15,23,42,0.08)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 17, fontWeight: 800, marginBottom: 10 }}>
              <span style={{ color: "#DC2626" }}>SL Tipis (Mudah Disapu)</span>
              <span style={{ color: "#16A34A" }}>Swing + ATR Buffer (Aman)</span>
            </div>
            <div style={{ width: "100%", height: 14, borderRadius: 999, background: "rgba(15,23,42,0.08)", position: "relative" }}>
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: `${interpolate(sliderShift, [0, 1], [24, 86])}%`,
                  borderRadius: 999,
                  background: "linear-gradient(90deg, #DC2626 0%, #16A34A 100%)",
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 5: CTA — Follow Scalvex (1401 - 1500f)                               */
/* -------------------------------------------------------------------------- */
export const S5E: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 150 } });
  const click = spring({ frame: Math.max(0, frame - 32), fps, config: { damping: 10, stiffness: 200 } });
  const btnScale = interpolate(click, [0, 0.4, 1], [1, 0.94, 1.04]);

  return (
    <CameraRig
      autoMotionBlur={0.8}
      keyframes={[
        { frame: 0, x: 0, y: 16, zoom: 0.96 },
        { frame: 20, x: 0, y: 0, zoom: 1.03 },
        { frame: 99, x: 0, y: 0, zoom: 1.0 },
      ]}
    >
      <div style={stageBox}>
        <DepthLayer depth={0} style={{ width: "100%" }}>
          <div style={{ ...pearlCard, width: "100%", padding: "42px 34px", textAlign: "center", opacity: pop }}>
            <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 4, background: "linear-gradient(90deg, #16A34A, #2563EB)" }} />
            <TrendingUp size={48} color="#16A34A" style={{ margin: "0 auto 14px" }} />
            <div style={{ fontSize: 34, fontWeight: 900, color: "#0F172A", lineHeight: 1.2 }}>
              Stop Jadi Likuiditas Market!
            </div>
            <div style={{ fontSize: 21, fontWeight: 600, color: "#475569", marginTop: 10, marginBottom: 26 }}>
              Edukasi Eksekusi &amp; Manajemen Risiko Lebih Tajam
            </div>

            <div
              style={{
                padding: "22px 32px",
                borderRadius: 999,
                background: "linear-gradient(135deg, #0F172A 0%, #1D4ED8 100%)",
                boxShadow: "0 20px 44px rgba(29, 78, 216, 0.32), inset 0 1.5px 0 rgba(255,255,255,0.3)",
                display: "inline-flex",
                alignItems: "center",
                gap: 12,
                transform: `scale(${btnScale})`,
              }}
            >
              <Sparkles size={24} color="#FFFFFF" />
              <span style={{ fontSize: 27, fontWeight: 900, color: "#FFFFFF" }}>FOLLOW SCALVEX</span>
            </div>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* OUTRO: SCALVEX LOGO FADE-IN (50f / 1.67s, Opacity 0% -> 100%)              */
/* -------------------------------------------------------------------------- */
export const S5Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const logoOpacity = interpolate(frame, [0, 26], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        background: "#000000",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Img
        src={staticFile("brands/scalvex/logo.png")}
        style={{
          width: 720,
          height: "auto",
          opacity: logoOpacity,
        }}
      />
    </div>
  );
};
