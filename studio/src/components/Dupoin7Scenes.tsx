import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import {
  Anchor,
  ArrowDown,
  ArrowUp,
  CalendarClock,
  Compass,
  Flame,
  Gauge,
  Radio,
  ShieldAlert,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { CameraRig } from "./CameraRig";
import { VoSyncedReveal } from "./MotionPrimitives";
import { CandleData, CandlestickChart } from "./CandlestickChart";

const pearlCard: React.CSSProperties = {
  background: "linear-gradient(155deg, rgba(241, 246, 244, 0.96) 0%, rgba(212, 231, 223, 0.92) 100%)",
  backdropFilter: "blur(24px) saturate(160%)",
  WebkitBackdropFilter: "blur(24px) saturate(160%)",
  borderRadius: 32,
  border: "1px solid rgba(22, 163, 74, 0.24)",
  boxShadow:
    "inset 0 1.5px 0 rgba(255,255,255,0.96), 0 34px 80px rgba(15, 23, 42, 0.12), 0 14px 32px rgba(16, 185, 129, 0.16)",
  position: "relative",
  overflow: "hidden",
};

const darkCard: React.CSSProperties = {
  background: "linear-gradient(160deg, #0B1120 0%, #111827 100%)",
  borderRadius: 32,
  border: "1px solid rgba(56, 189, 248, 0.25)",
  boxShadow:
    "inset 0 1.5px 0 rgba(255,255,255,0.16), 0 38px 90px rgba(15, 23, 42, 0.34), 0 12px 32px rgba(16, 185, 129, 0.14)",
  position: "relative",
  overflow: "hidden",
};

const stageBox: React.CSSProperties = {
  position: "absolute",
  top: 455,
  bottom: 455,
  left: 68,
  right: 68,
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  gap: 16,
};

// 28 tight, realistic Asia rally -> Europe rejection/consolidation candles
const ASIA_EROPA_28: CandleData[] = [
  { open: 3670.5, high: 3673.2, low: 3669.0, close: 3672.4 },
  { open: 3672.4, high: 3674.8, low: 3671.5, close: 3674.1 },
  { open: 3674.1, high: 3675.5, low: 3672.8, close: 3673.3 },
  { open: 3673.3, high: 3677.6, low: 3673.0, close: 3676.9 },
  { open: 3676.9, high: 3680.4, low: 3676.2, close: 3679.8 },
  { open: 3679.8, high: 3681.5, low: 3678.0, close: 3678.7 },
  { open: 3678.7, high: 3683.9, low: 3678.4, close: 3683.1 },
  { open: 3683.1, high: 3687.2, low: 3682.5, close: 3686.5 },
  { open: 3686.5, high: 3689.0, low: 3684.9, close: 3685.6 },
  { open: 3685.6, high: 3691.4, low: 3685.2, close: 3690.8 },
  { open: 3690.8, high: 3696.2, low: 3690.1, close: 3695.4 },
  { open: 3695.4, high: 3701.8, low: 3694.8, close: 3700.2 },
  { open: 3700.2, high: 3704.6, low: 3698.9, close: 3702.5 },
  { open: 3702.5, high: 3705.2, low: 3696.4, close: 3697.8 },
  { open: 3697.8, high: 3699.5, low: 3693.1, close: 3694.2 },
  { open: 3694.2, high: 3696.0, low: 3690.8, close: 3692.1 },
  { open: 3692.1, high: 3694.7, low: 3689.5, close: 3693.4 },
  { open: 3693.4, high: 3694.9, low: 3688.7, close: 3690.3 },
  { open: 3690.3, high: 3692.8, low: 3688.2, close: 3691.7 },
  { open: 3691.7, high: 3693.5, low: 3689.0, close: 3690.4 },
  { open: 3690.4, high: 3692.9, low: 3688.6, close: 3692.1 },
  { open: 3692.1, high: 3694.0, low: 3689.4, close: 3690.8 },
  { open: 3690.8, high: 3692.6, low: 3688.9, close: 3691.5 },
  { open: 3691.5, high: 3693.1, low: 3689.2, close: 3690.9 },
  { open: 3690.9, high: 3692.4, low: 3689.1, close: 3691.6 },
  { open: 3691.6, high: 3693.0, low: 3689.7, close: 3691.1 },
  { open: 3691.1, high: 3692.5, low: 3689.5, close: 3691.4 },
  { open: 3691.4, high: 3692.3, low: 3689.8, close: 3691.2 },
];

// 28 tight candles swinging realistically between S1 (3678.66), PP (3691.19), R1 (3710.63)
const LEVELS_SWING_28: CandleData[] = [
  { open: 3684.2, high: 3686.5, low: 3681.8, close: 3685.9 },
  { open: 3685.9, high: 3689.4, low: 3684.7, close: 3688.8 },
  { open: 3688.8, high: 3693.2, low: 3687.9, close: 3692.1 },
  { open: 3692.1, high: 3696.8, low: 3690.5, close: 3695.2 },
  { open: 3695.2, high: 3698.4, low: 3692.0, close: 3693.4 },
  { open: 3693.4, high: 3694.5, low: 3688.1, close: 3689.2 },
  { open: 3689.2, high: 3690.6, low: 3683.4, close: 3684.5 },
  { open: 3684.5, high: 3685.8, low: 3679.2, close: 3680.8 },
  { open: 3680.8, high: 3683.5, low: 3678.66, close: 3682.9 },
  { open: 3682.9, high: 3687.4, low: 3682.1, close: 3686.7 },
  { open: 3686.7, high: 3691.8, low: 3685.9, close: 3690.4 },
  { open: 3690.4, high: 3694.6, low: 3689.2, close: 3693.8 },
  { open: 3693.8, high: 3699.5, low: 3693.0, close: 3698.4 },
  { open: 3698.4, high: 3704.2, low: 3697.6, close: 3703.1 },
  { open: 3703.1, high: 3709.8, low: 3701.9, close: 3708.5 },
  { open: 3708.5, high: 3710.63, low: 3704.0, close: 3705.2 },
  { open: 3705.2, high: 3707.1, low: 3699.4, close: 3700.6 },
  { open: 3700.6, high: 3702.0, low: 3695.1, close: 3696.4 },
  { open: 3696.4, high: 3698.2, low: 3691.8, close: 3693.1 },
  { open: 3693.1, high: 3695.5, low: 3689.4, close: 3690.5 },
  { open: 3690.5, high: 3693.8, low: 3687.2, close: 3692.4 },
  { open: 3692.4, high: 3696.1, low: 3691.0, close: 3694.7 },
  { open: 3694.7, high: 3697.0, low: 3690.2, close: 3691.8 },
  { open: 3691.8, high: 3693.4, low: 3688.6, close: 3690.1 },
  { open: 3690.1, high: 3692.9, low: 3688.9, close: 3692.2 },
  { open: 3692.2, high: 3694.1, low: 3689.5, close: 3690.7 },
  { open: 3690.7, high: 3693.0, low: 3689.1, close: 3691.6 },
  { open: 3691.6, high: 3692.8, low: 3689.9, close: 3691.2 },
];

/* -------------------------------------------------------------------------- */
/* SCENE 1: HOOK — ASIA RALLY → EROPA MANDEK (0 - 166f)                       */
/* -------------------------------------------------------------------------- */
export const D7A: React.FC = () => {
  return (
    <CameraRig
      autoMotionBlur={0.85}
      keyframes={[
        { frame: 0, x: 0, y: 0, zoom: 1.01 },
        { frame: 95, x: 0, y: -6, zoom: 1.04 },
        { frame: 166, x: 0, y: 0, zoom: 1.0 },
      ]}
    >
      <div style={stageBox}>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <div style={{ padding: "10px 20px", borderRadius: 999, background: "rgba(22,163,74,0.14)", color: "#15803D", fontSize: 18, fontWeight: 900 }}>
            SESI ASIA NAIK ✓
          </div>
          <div style={{ padding: "10px 22px", borderRadius: 999, background: "#DC2626", color: "#FFFFFF", fontSize: 18, fontWeight: 900 }}>
            EROPA MANDEK?
          </div>
        </div>

        <div style={{ ...darkCard, width: "100%", padding: "22px 20px" }}>
          <CandlestickChart
            candles={ASIA_EROPA_28}
            width={896}
            height={390}
            theme="dark"
            startFrame={0}
            framesPerCandle={4}
            symbol="XAU/USD • M15"
            timeframe="ASIA → EROPA"
            levels={[
              { price: 3705.2, label: "RESISTANCE • 3705", color: "#EF4444" },
              { price: 3691.2, label: "MANDEK • 3691.2", color: "#0284C7" },
            ]}
          />
        </div>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 2: DOLAR AMBIL NAPAS — DXY STRENGTH GAUGE (166 - 324f)               */
/* -------------------------------------------------------------------------- */
export const D7B: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const needle = spring({ frame: Math.max(0, frame - 22), fps, config: { damping: 14, stiffness: 100 } });
  const angle = interpolate(needle, [0, 1], [-72, 48]);

  return (
    <CameraRig
      autoMotionBlur={0.9}
      keyframes={[
        { frame: 0, x: 35, y: 0, zoom: 0.96 },
        { frame: 18, x: 0, y: 0, zoom: 1.0 },
        { frame: 110, x: 0, y: -8, zoom: 1.05 },
        { frame: 158, x: 0, y: 0, zoom: 1.0 },
      ]}
    >
      <div style={stageBox}>
        <div style={{ padding: "10px 24px", borderRadius: 999, background: "#B91C1C", color: "#FFFFFF", fontSize: 19, fontWeight: 900, display: "flex", alignItems: "center", gap: 8 }}>
          <ShieldAlert size={20} /> HATI-HATI: BUKAN SINYAL TENANG
        </div>

        <div style={{ ...pearlCard, width: "100%", padding: "32px 32px", textAlign: "center" }}>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 4, background: "linear-gradient(90deg, #DC2626, #0284C7)" }} />
          <div style={{ fontSize: 17, fontWeight: 800, color: "#64748B", letterSpacing: 1 }}>US DOLLAR INDEX (DXY)</div>

          {/* Radial DXY Gauge */}
          <svg width="360" height="190" viewBox="0 0 360 190" style={{ margin: "10px auto 0", display: "block" }}>
            <path d="M 40 165 A 140 140 0 0 1 320 165" fill="none" stroke="rgba(15,23,42,0.10)" strokeWidth="24" strokeLinecap="round" />
            <path d="M 40 165 A 140 140 0 0 1 285 68" fill="none" stroke="#16A34A" strokeWidth="24" strokeLinecap="round" />
            <g transform={`translate(180, 165) rotate(${angle})`}>
              <line x1="0" y1="0" x2="0" y2="-115" stroke="#0F172A" strokeWidth="7" strokeLinecap="round" />
              <circle cx="0" cy="0" r="14" fill="#0F172A" />
            </g>
          </svg>

          <div style={{ fontSize: 46, fontWeight: 900, color: "#0F172A", marginTop: 6 }}>107.84</div>
          <div style={{ display: "inline-block", marginTop: 8, padding: "8px 20px", borderRadius: 999, background: "rgba(2,132,199,0.12)", color: "#0369A1", fontSize: 19, fontWeight: 800 }}>
            Dolar AS Ambil Napas Setelah Reli Tajam
          </div>
        </div>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 3: RETAIL INTI +0.7% & THE FED HAWKISH (324 - 466f)                  */
/* -------------------------------------------------------------------------- */
export const D7C: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const bar = spring({ frame: Math.max(0, frame - 20), fps, config: { damping: 14, stiffness: 110 } });

  return (
    <CameraRig
      autoMotionBlur={0.9}
      keyframes={[
        { frame: 0, x: -35, y: 0, zoom: 0.96 },
        { frame: 18, x: 0, y: 0, zoom: 1.0 },
        { frame: 100, x: 0, y: 8, zoom: 1.05 },
        { frame: 142, x: 0, y: 0, zoom: 1.0 },
      ]}
    >
      <div style={stageBox}>
        <div style={{ fontSize: 20, fontWeight: 900, color: "#0F172A", letterSpacing: 0.5 }}>BENSIN PENGUAT DOLAR AS</div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, width: "100%" }}>
          <VoSyncedReveal triggerMs={11200} sceneStartMs={10820} durationFrames={12}>
            <div style={{ ...pearlCard, padding: "28px 22px" }}>
              <div style={{ fontSize: 15, fontWeight: 800, color: "#64748B" }}>RETAIL INTI AS</div>
              <div style={{ fontSize: 52, fontWeight: 900, color: "#16A34A", marginTop: 8 }}>
                +{(0.7 * bar).toFixed(1)}%
              </div>
              <div style={{ fontSize: 17, fontWeight: 700, color: "#0F172A", marginTop: 8 }}>Lebih Kuat dari Dugaan</div>
            </div>
          </VoSyncedReveal>

          <VoSyncedReveal triggerMs={13760} sceneStartMs={10820} durationFrames={12}>
            <div style={{ ...darkCard, padding: "28px 22px", border: "1.5px solid rgba(248,113,113,0.4)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 15, fontWeight: 800, color: "#FCA5A5" }}>
                <Flame size={18} /> SIKAP THE FED
              </div>
              <div style={{ fontSize: 38, fontWeight: 900, color: "#FFFFFF", marginTop: 12 }}>HAWKISH</div>
              <div style={{ fontSize: 17, fontWeight: 700, color: "#F87171", marginTop: 12 }}>Suku Bunga Ketat ↑</div>
            </div>
          </VoSyncedReveal>
        </div>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 4: KETEGANGAN SELAT HORMUZ — GEOPOLITICAL RADAR (466 - 618f)         */
/* -------------------------------------------------------------------------- */
export const D7D: React.FC = () => {
  const frame = useCurrentFrame();
  const pulse = (frame % 36) / 36;
  const r1 = 18 + pulse * 58;
  const op1 = 1 - pulse;

  return (
    <CameraRig
      autoMotionBlur={0.95}
      keyframes={[
        { frame: 0, x: 0, y: 20, zoom: 0.96 },
        { frame: 20, x: 0, y: 0, zoom: 1.0 },
        { frame: 100, x: 0, y: -10, zoom: 1.06 },
        { frame: 152, x: 0, y: 0, zoom: 1.0 },
      ]}
    >
      <div style={stageBox}>
        <div style={{ ...darkCard, width: "100%", padding: "26px 28px", border: "1.5px solid rgba(251, 191, 36, 0.35)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <Compass size={26} color="#FBBF24" />
              <span style={{ fontSize: 21, fontWeight: 900, color: "#FFFFFF" }}>GEOPOLITIK • SELAT HORMUZ</span>
            </div>
            <span style={{ fontSize: 15, fontWeight: 800, color: "#FDE68A", background: "rgba(251,191,36,0.22)", padding: "5px 12px", borderRadius: 999 }}>
              ALERT ZONE
            </span>
          </div>

          {/* Stylized Tactical Maritime Chokepoint Radar */}
          <svg width="100%" height="215" viewBox="0 0 820 215" style={{ background: "rgba(15,23,42,0.8)", borderRadius: 20, border: "1px solid rgba(148,163,184,0.18)" }}>
            {/* Coastlines framing Strait of Hormuz */}
            <path d="M 0 0 L 820 0 L 820 65 Q 600 95 450 85 Q 280 75 0 110 Z" fill="#1E293B" />
            <path d="M 0 215 L 820 215 L 820 140 Q 610 125 460 135 Q 290 155 0 185 Z" fill="#1E293B" />
            {/* Shipping Lane */}
            <path d="M 40 145 Q 260 118 455 110 T 780 100" fill="none" stroke="rgba(56,189,248,0.55)" strokeWidth="3" strokeDasharray="8 8" />
            {/* Pulsing Tension Beacon at Strait */}
            <circle cx="455" cy="110" r={r1} fill="none" stroke="#F59E0B" strokeWidth="2.5" opacity={op1} />
            <circle cx="455" cy="110" r="10" fill="#EF4444" />
            <text x="455" y="148" textAnchor="middle" fill="#FDE68A" fontSize="15" fontWeight="900">SELAT HORMUZ</text>
          </svg>

          <div style={{ marginTop: 14, padding: "14px 18px", borderRadius: 16, background: "rgba(34,197,94,0.14)", border: "1px solid rgba(34,197,94,0.35)", display: "flex", alignItems: "center", gap: 10 }}>
            <Anchor size={22} color="#4ADE80" />
            <span style={{ fontSize: 19, fontWeight: 800, color: "#BBF7D0" }}>Safe-Haven Menahan Emas Agar Gak Langsung Anjlok</span>
          </div>
        </div>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 5: TERJEPIT 2 KEKUATAN BESAR — SQUEEZE (618 - 720f)                  */
/* -------------------------------------------------------------------------- */
export const D7E: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const squeeze = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const topY = interpolate(squeeze, [0, 1], [-24, 0]);
  const botY = interpolate(squeeze, [0, 1], [24, 0]);

  return (
    <CameraRig
      autoMotionBlur={1.0}
      keyframes={[
        { frame: 0, x: 0, y: 0, zoom: 0.98 },
        { frame: 55, x: 0, y: 0, zoom: 1.07 },
        { frame: 102, x: 0, y: 0, zoom: 1.02 },
      ]}
    >
      <div style={stageBox}>
        <div style={{ width: "100%", padding: "20px 26px", borderRadius: 24, background: "#DC2626", color: "#FFFFFF", display: "flex", justifyContent: "space-between", alignItems: "center", transform: `translateY(${topY}px)` }}>
          <span style={{ fontSize: 23, fontWeight: 900 }}>DOLAR &amp; THE FED MENEKAN</span>
          <ArrowDown size={30} />
        </div>

        <div style={{ padding: "22px 44px", borderRadius: 999, background: "linear-gradient(135deg, #F59E0B, #D97706)", color: "#FFFFFF", fontSize: 34, fontWeight: 900, boxShadow: "0 18px 40px rgba(217,119,6,0.36)" }}>
          XAU/USD TERJEPIT
        </div>

        <div style={{ width: "100%", padding: "20px 26px", borderRadius: 24, background: "#16A34A", color: "#FFFFFF", display: "flex", justifyContent: "space-between", alignItems: "center", transform: `translateY(${botY}px)` }}>
          <span style={{ fontSize: 23, fontWeight: 900 }}>KONFLIK HORMUZ MENAHAN</span>
          <ArrowUp size={30} />
        </div>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 6: 20:30 WIB INITIAL JOBLESS CLAIMS (720 - 1015f)                    */
/* -------------------------------------------------------------------------- */
export const D7F: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const barGrowth = spring({ frame: Math.max(0, frame - 90), fps, config: { damping: 14, stiffness: 110 } });

  return (
    <CameraRig
      autoMotionBlur={0.95}
      keyframes={[
        { frame: 0, x: 35, y: 0, zoom: 0.96 },
        { frame: 20, x: 0, y: 0, zoom: 1.0 },
        { frame: 180, x: 0, y: -10, zoom: 1.05 },
        { frame: 295, x: 0, y: 0, zoom: 1.0 },
      ]}
    >
      <div style={stageBox}>
        <div style={{ ...darkCard, width: "100%", padding: "30px 30px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <CalendarClock size={28} color="#38BDF8" />
              <span style={{ fontSize: 26, fontWeight: 900, color: "#FFFFFF" }}>20:30 WIB MALAM INI</span>
            </div>
            <span style={{ fontSize: 15, fontWeight: 800, color: "#FCA5A5", background: "rgba(220,38,38,0.28)", padding: "6px 14px", borderRadius: 999 }}>
              PENENTU ARAH
            </span>
          </div>

          <div style={{ fontSize: 26, fontWeight: 900, color: "#38BDF8", marginBottom: 20 }}>
            US Initial Jobless Claims
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
            <VoSyncedReveal triggerMs={31200} sceneStartMs={24000} durationFrames={12}>
              <div style={{ padding: "22px", borderRadius: 22, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.14)" }}>
                <div style={{ fontSize: 16, fontWeight: 700, color: "#94A3B8" }}>SEBELUMNYA</div>
                <div style={{ fontSize: 48, fontWeight: 900, color: "#E2E8F0", marginTop: 6 }}>193K</div>
                <div style={{ marginTop: 10, height: 10, borderRadius: 999, background: "#64748B", width: `${75 * barGrowth}%` }} />
              </div>
            </VoSyncedReveal>

            <VoSyncedReveal triggerMs={28220} sceneStartMs={24000} durationFrames={12}>
              <div style={{ padding: "22px", borderRadius: 22, background: "rgba(56,189,248,0.16)", border: "1.5px solid rgba(56,189,248,0.45)" }}>
                <div style={{ fontSize: 16, fontWeight: 800, color: "#7DD3FC" }}>PREDIKSI PASAR</div>
                <div style={{ fontSize: 48, fontWeight: 900, color: "#38BDF8", marginTop: 6 }}>195K</div>
                <div style={{ marginTop: 10, height: 10, borderRadius: 999, background: "#38BDF8", width: `${88 * barGrowth}%` }} />
              </div>
            </VoSyncedReveal>
          </div>
        </div>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 7: DENSE 28-CANDLE KEY LEVELS (S1 / PP / R1) + CTA (1015 - 1402f)    */
/* -------------------------------------------------------------------------- */
export const D7G: React.FC = () => {
  const frame = useCurrentFrame();
  const exit = interpolate(frame, [366, 387], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <CameraRig
      autoMotionBlur={0.9}
      keyframes={[
        { frame: 0, x: -30, y: 0, zoom: 0.97 },
        { frame: 18, x: 0, y: 0, zoom: 1.0 },
        { frame: 240, x: 0, y: -6, zoom: 1.04 },
        { frame: 387, x: 0, y: 0, zoom: 0.95 },
      ]}
    >
      <div style={{ ...stageBox, opacity: exit }}>
        <div style={{ ...darkCard, width: "100%", padding: "22px 20px" }}>
          <CandlestickChart
            candles={LEVELS_SWING_28}
            width={896}
            height={375}
            theme="dark"
            startFrame={0}
            framesPerCandle={8}
            symbol="XAU/USD • SESI EROPA"
            timeframe="M15"
            levels={[
              { price: 3710.63, label: "R1 • 3710.63", color: "#16A34A" },
              { price: 3691.19, label: "PIVOT • 3691.19", color: "#0284C7" },
              { price: 3678.66, label: "S1 • 3678.66", color: "#DC2626" },
            ]}
          />
        </div>

        <VoSyncedReveal triggerMs={43600} sceneStartMs={33860} durationFrames={12}>
          <div style={{ padding: "16px 28px", borderRadius: 999, background: "linear-gradient(135deg, #15803D, #16A34A)", color: "#FFFFFF", fontSize: 22, fontWeight: 900, display: "flex", alignItems: "center", gap: 10, boxShadow: "0 18px 40px rgba(22,163,74,0.34)" }}>
            <Sparkles size={22} color="#FFFFFF" /> SIMPAN LEVEL • PANTAU DUPOIN
          </div>
        </VoSyncedReveal>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* OUTRO: DUPOIN FADE-IN (40f / 1.33s, Opacity 0% -> 100%)                    */
/* -------------------------------------------------------------------------- */
export const D7Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const logoOpacity = interpolate(frame, [0, 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <div style={{ width: "100%", height: "100%", background: "#0284C7", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
      <Img src={staticFile("brands/dupoin/logo.png")} style={{ width: "100%", height: "100%", objectFit: "cover", opacity: logoOpacity }} />
    </div>
  );
};
