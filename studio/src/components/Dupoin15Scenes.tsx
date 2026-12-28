import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { noise2D } from "@remotion/noise";
import {
  AlertTriangle,
  ArrowUpRight,
  BadgeCheck,
  Bell,
  CheckCircle2,
  Crosshair,
  Eye,
  Flame,
  Layers,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  XCircle,
} from "lucide-react";
import { CameraParallaxBackdrop, CameraRig, DepthLayer, ExplodeSatellite } from "./CameraRig";
import { FrostedCard, VirtualCursor, VoSyncedReveal } from "./MotionPrimitives";
import { EasingName, STYLE_THEME } from "../theme";

function easeCurve(name: EasingName) {
  const [x1, y1, x2, y2] = STYLE_THEME.easings[name];
  return Easing.bezier(x1, y1, x2, y2);
}

function easeStep(
  frame: number,
  start: number,
  end: number,
  curve: EasingName = "expoOut",
): number {
  return interpolate(frame, [start, Math.max(start + 1, end)], [0, 1], {
    easing: easeCurve(curve),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
}

function anticipationStrike(
  frame: number,
  triggerFrame: number,
  fps: number,
): number {
  const w = Math.round((5 / 30) * fps);
  const s = Math.round((7 / 30) * fps);
  const st = Math.round((8 / 30) * fps);
  return interpolate(
    frame,
    [triggerFrame - w, triggerFrame, triggerFrame + s, triggerFrame + s + st],
    [0, -0.18, 1.11, 1],
    {
      easing: easeCurve("expoOut"),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );
}

/* Shared Tactile Porcelain + Pastel Glass Tokens (aligned with STYLE_THEME) */
const crystalShell: React.CSSProperties = {
  background:
    "linear-gradient(148deg, rgba(247, 253, 250, 0.96) 0%, rgba(226, 247, 236, 0.92) 58%, rgba(206, 241, 222, 0.93) 100%)",
  backdropFilter: "blur(24px) saturate(165%)",
  WebkitBackdropFilter: "blur(24px) saturate(165%)",
  borderRadius: 36,
  border: "2px solid rgba(255, 255, 255, 0.96)",
  boxShadow:
    "0 28px 64px rgba(17, 45, 32, 0.11), 0 8px 20px rgba(17, 45, 32, 0.05), inset 0 3px 5px rgba(255, 255, 255, 0.98)",
  position: "relative",
  overflow: "hidden",
};

const crystalWell: React.CSSProperties = {
  background: "rgba(226, 238, 231, 0.65)",
  borderRadius: 24,
  border: "1.5px solid rgba(255, 255, 255, 0.85)",
  boxShadow: "inset 0 2px 9px rgba(17, 45, 32, 0.065), 0 2px 0 rgba(255, 255, 255, 0.92)",
};

const tileNeutral: React.CSSProperties = {
  background: "linear-gradient(180deg, #FFFFFF 0%, #F7FBF9 100%)",
  borderRadius: 22,
  border: "1.5px solid rgba(17, 45, 32, 0.08)",
  boxShadow: "0 8px 20px rgba(17, 45, 32, 0.06), inset 0 2px 2px #FFFFFF",
};

const tileMint: React.CSSProperties = {
  background: "linear-gradient(180deg, #EAFBF1 0%, #D9F6E5 100%)",
  borderRadius: 22,
  border: "1.5px solid rgba(34, 197, 94, 0.34)",
  boxShadow: "0 10px 22px rgba(15, 108, 58, 0.09), inset 0 2px 2px rgba(255, 255, 255, 0.94)",
};

const tileRose: React.CSSProperties = {
  background: "linear-gradient(180deg, #FFF0F2 0%, #FDE0E3 100%)",
  borderRadius: 22,
  border: "1.5px solid rgba(220, 38, 38, 0.28)",
  boxShadow: "0 10px 22px rgba(185, 28, 28, 0.09), inset 0 2px 2px rgba(255, 255, 255, 0.94)",
};

const appIconGreen: React.CSSProperties = {
  background: "linear-gradient(160deg, #1B9150 0%, #0E6937 100%)",
  borderRadius: 18,
  boxShadow: "0 8px 18px rgba(14, 105, 55, 0.26), inset 0 2px 3px rgba(255, 255, 255, 0.45)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  flexShrink: 0,
};

const stageCenteredStyle: React.CSSProperties = {
  position: "absolute",
  top: 465,
  bottom: 320,
  left: 88,
  right: 88,
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
  gap: 20,
};

type OhlcTuple = readonly [number, number, number, number];

/* -------------------------------------------------------------------------- */
/* SCENE 1 (0.0–9.0s): 3D TILTED 18-CANDLE BREAKOUT TERMINAL + TRAP AUDIT     */
/* -------------------------------------------------------------------------- */
const S1_CANDLES: readonly OhlcTuple[] = [
  [3674, 3678, 3668, 3671],
  [3671, 3676, 3669, 3675],
  [3675, 3683, 3673, 3681],
  [3681, 3689, 3679, 3687],
  [3687, 3694, 3684, 3685], // wick rejection near resistance
  [3685, 3688, 3678, 3680], // pullback
  [3680, 3684, 3677, 3682], // doji base
  [3682, 3690, 3681, 3689],
  [3689, 3695, 3686, 3693],
  [3693, 3696, 3686, 3687], // rejection #2
  [3687, 3690, 3683, 3685],
  [3685, 3687, 3682, 3686], // small doji
  [3686, 3692, 3685, 3691],
  [3691, 3695, 3688, 3690],
  [3690, 3694, 3687, 3693],
  [3693, 3696, 3690, 3695], // sits right at boundary
  [3695, 3704, 3694, 3702], // C16: breakout pierces resistance!
  [3702, 3709, 3699, 3706], // C17: FOMO follow-through candle
];

export const D15A: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sf = (s: number) => Math.round(s * fps);
  const candleEase = easeCurve("backSoft");

  // Chart opens populated at frame 0 (12 candles visible), then climbs through breakout during VO
  // Beat 1 (0.0s..3.2s): C12..C15 coil at $3,695 ("Banyak trader emas yakin aman")
  // Beat 2 (3.2s..5.4s): C16..C17 pierce resistance ("langsung entry begitu candle menembus support atau resistance")
  const beat1 = easeStep(frame, sf(0.05), sf(2.6), "quintOut");
  const beat2 = easeStep(frame, sf(3.15), sf(5.1), "expoOut");
  const shown = 12 + beat1 * 4 + beat2 * 2;

  const entryPillP = easeStep(frame, sf(2.6), sf(3.4), "backSoft");
  const trapStrike = anticipationStrike(frame, sf(6.8), fps);
  const livePulse = 0.65 + 0.35 * Math.sin((frame / fps) * Math.PI * 3.2);

  // Subtle 3D terminal tilt easing gently across the scene
  const cardTiltX = interpolate(frame, [0, sf(4.5), sf(8.8)], [2.8, 1.4, 0.4], {
    easing: easeCurve("appleFluid"),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const cardTiltY = interpolate(frame, [0, sf(4.5), sf(8.8)], [-2.2, 0.8, 1.6], {
    easing: easeCurve("appleFluid"),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const w = 800;
  const h = 380;
  const padL = 20;
  const padR = 96;
  const padT = 26;
  const padB = 34;
  const minP = 3664;
  const maxP = 3714;
  const py = (p: number) => padT + ((maxP - p) / (maxP - minP)) * (h - padT - padB);
  const slotW = (w - padL - padR) / S1_CANDLES.length;
  const bodyW = Math.max(20, slotW * 0.72); // tight spacing (< 35% gap)
  const cx = (i: number) => padL + slotW * (i + 0.5);
  const resY = py(3695);

  const trapRate = Math.round(
    interpolate(frame, [sf(6.7), sf(8.2)], [42, 82], {
      easing: easeCurve("quintOut"),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );

  return (
    <CameraRig
      continuousPush={0.014}
      drift={0.42}
      keyframes={[
        { ms: 0, zoom: 0.99, y: 8 },
        { ms: 2600, zoom: 1.03, y: 0, rotateX: 0.8, curve: "appleFluid" },
        { ms: 6600, zoom: 1.06, y: -12, rotateX: 1.5, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop depth={0.28} />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={0.14}>
          <div style={{ perspective: 1400 }}>
            <div
              style={{
                ...crystalShell,
                padding: 24,
                transform: `rotateX(${cardTiltX}deg) rotateY(${cardTiltY}deg)`,
              }}
            >
              {/* Terminal Top Bar */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <div style={{ ...appIconGreen, width: 52, height: 52 }}>
                    <TrendingUp size={26} color="#FFFFFF" strokeWidth={2.5} />
                  </div>
                  <div>
                    <div style={{ fontSize: 30, fontWeight: 900, color: "#111815", letterSpacing: -0.5 }}>
                      XAU / USD <span style={{ color: "#15803D" }}>M15</span>
                    </div>
                    <div style={{ fontSize: 20, fontWeight: 700, color: "#5E7266" }}>
                      Breakout Resistance Monitor
                    </div>
                  </div>
                </div>
                <div
                  style={{
                    ...tileMint,
                    borderRadius: 999,
                    padding: "10px 18px",
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    fontSize: 20,
                    fontWeight: 900,
                    color: "#0F6C3A",
                  }}
                >
                  <span
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: "50%",
                      background: "#16A34A",
                      boxShadow: `0 0 12px rgba(22,163,74,${livePulse})`,
                    }}
                  />
                  LIVE $3,706
                </div>
              </div>

              {/* Recessed Plot Well with 18 Organic Candles */}
              <div style={{ ...crystalWell, padding: "14px 12px", marginBottom: 18 }}>
                <svg width="100%" viewBox={`0 0 ${w} ${h}`} style={{ display: "block", overflow: "visible" }}>
                  <defs>
                    <linearGradient id="d15ResBand" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="rgba(22, 163, 74, 0.16)" />
                      <stop offset="100%" stopColor="rgba(22, 163, 74, 0.02)" />
                    </linearGradient>
                  </defs>

                  {/* Horizontal grid + Y axis prices */}
                  {[3710, 3700, 3690, 3680, 3670].map((p) => (
                    <g key={p}>
                      <line x1={padL} y1={py(p)} x2={w - padR} y2={py(p)} stroke="rgba(17,45,32,0.08)" strokeDasharray="5 6" />
                      <text x={w - padR + 10} y={py(p) + 6} fill="#5E7266" fontSize={18} fontWeight={800}>
                        ${p.toLocaleString()}
                      </text>
                    </g>
                  ))}

                  {/* Zone above resistance */}
                  <rect x={padL} y={padT} width={w - padL - padR} height={Math.max(0, resY - padT)} fill="url(#d15ResBand)" rx={8} />

                  {/* Key Resistance $3,695 */}
                  <line x1={padL} y1={resY} x2={w - padR} y2={resY} stroke="#15803D" strokeWidth={2.8} strokeDasharray="9 5" />
                  <rect x={w - padR + 6} y={resY - 15} width={86} height={30} rx={8} fill="#15803D" />
                  <text x={w - padR + 49} y={resY + 6} textAnchor="middle" fill="#FFFFFF" fontSize={17} fontWeight={900}>
                    $3,695
                  </text>

                  {/* 18 Organic OHLC Candles */}
                  {S1_CANDLES.map(([o, hi, lo, c], i) => {
                    const p = candleEase(Math.max(0, Math.min(1, shown - i)));
                    if (p <= 0.01) return null;
                    const bull = c >= o;
                    const xMid = cx(i);
                    const yTop = py(Math.max(o, c));
                    const yBot = py(Math.min(o, c));
                    const bodyH = Math.max(5, yBot - yTop) * p;
                    const bodyY = bull ? yBot - bodyH : yTop;
                    const fill = i >= 16 ? "#16A34A" : bull ? "#19944F" : "#DC2626";
                    const stroke = i >= 16 ? "#0F6C3A" : bull ? "#0F6C3A" : "#B91C1C";
                    return (
                      <g key={i} opacity={Math.min(1, p * 1.3)}>
                        <line x1={xMid} y1={py(hi)} x2={xMid} y2={py(lo)} stroke={stroke} strokeWidth={2.6} strokeLinecap="round" />
                        <rect
                          x={xMid - bodyW / 2}
                          y={bodyY}
                          width={bodyW}
                          height={bodyH}
                          rx={4}
                          fill={fill}
                          stroke={stroke}
                          strokeWidth={1.2}
                        />
                      </g>
                    );
                  })}

                  {/* Pulsing live ring at breakout candle #17 */}
                  {beat2 > 0.3 && (
                    <g opacity={beat2}>
                      <circle cx={cx(17)} cy={py(3706)} r={12 + livePulse * 8} fill="rgba(22,163,74,0.18)" />
                      <circle cx={cx(17)} cy={py(3706)} r={6} fill="#16A34A" stroke="#FFFFFF" strokeWidth={2.5} />
                    </g>
                  )}

                  {/* BUY NOW! ritel callout cleanly placed in upper-left open pocket above earlier candles */}
                  {entryPillP > 0.05 && (
                    <g
                      transform={`translate(${padL + 14}, ${padT + 8}) scale(${0.86 + 0.14 * entryPillP})`}
                      opacity={entryPillP}
                    >
                      <rect x={0} y={0} width={218} height={44} rx={22} fill="#0F172A" />
                      <circle cx={24} cy={22} r={8} fill="#22C55E" />
                      <text x={42} y={29} fill="#FFFFFF" fontSize={19} fontWeight={900}>
                        BUY NOW! (Ritel)
                      </text>
                      {/* dashed connector toward breakout zone */}
                      <line x1={218} y1={22} x2={cx(16) - padL - 28} y2={py(3702) - (padT + 8)} stroke="#15803D" strokeWidth={2} strokeDasharray="5 5" opacity={0.7} />
                    </g>
                  )}
                </svg>
              </div>

              {/* Bottom Audit Strip: Rose Trap Card syncing to "akun ritel paling sering terjebak" */}
              <VoSyncedReveal triggerMs={5500} focusEndMs={8900} direction="up">
                <div
                  style={{
                    ...tileRose,
                    padding: "16px 20px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 16,
                    transform: `scale(${0.92 + 0.08 * trapStrike})`,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <div
                      style={{
                        width: 52,
                        height: 52,
                        borderRadius: 16,
                        background: "linear-gradient(160deg, #DC2626 0%, #991B1B 100%)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        boxShadow: "0 8px 18px rgba(185, 28, 28, 0.25)",
                      }}
                    >
                      <AlertTriangle size={27} color="#FFFFFF" strokeWidth={2.4} />
                    </div>
                    <div>
                      <div style={{ fontSize: 22, fontWeight: 800, color: "#991B1B" }}>
                        Pola Terkonfirmasi? Justru Rawan
                      </div>
                      <div style={{ fontSize: 30, fontWeight: 900, color: "#111815", letterSpacing: -0.4 }}>
                        Entry Breakout Langsung
                      </div>
                    </div>
                  </div>
                  <div
                    style={{
                      background: "#FAC0C5",
                      borderRadius: 16,
                      padding: "10px 18px",
                      textAlign: "right",
                      border: "1px solid rgba(185, 28, 28, 0.22)",
                    }}
                  >
                    <div style={{ fontSize: 34, fontWeight: 900, color: "#991B1B", lineHeight: 1 }}>
                      {trapRate}%
                    </div>
                    <div style={{ fontSize: 16, fontWeight: 800, color: "#991B1B" }}>
                      TERJEBAK
                    </div>
                  </div>
                </div>
              </VoSyncedReveal>
            </div>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 2 (9.0–13.4s): ASYMMETRIC SPLIT + TRIGONOMETRIC 180-DEG GAUGE        */
/* -------------------------------------------------------------------------- */
export const D15B: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sf = (s: number) => Math.round(s * fps);

  // Needle sweeps smoothly with backSoft during "justru paling cepat berbalik arah?" (~2.5s into scene)
  const gaugeProgress = easeStep(frame, sf(2.2), sf(3.6), "backSoft");
  const angleDeg = -180 + gaugeProgress * 156; // sweeps from left green to far right red danger
  const rad = (angleDeg * Math.PI) / 180;
  const gCx = 165;
  const gCy = 152;
  const gR = 112;
  const needleLen = 90;
  const nx = gCx + needleLen * Math.cos(rad);
  const ny = gCy + needleLen * Math.sin(rad);
  const arcEndX = gCx + gR * Math.cos(rad);
  const arcEndY = gCy + gR * Math.sin(rad);

  const lossVal = Math.round(
    interpolate(frame, [sf(2.3), sf(3.7)], [0, 240], {
      easing: easeCurve("expoOut"),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );

  const checks = [
    { label: "Volume Naik", ms: sceneStartMs + 300 },
    { label: "Candle Hijau", ms: sceneStartMs + 950 },
    { label: "Tembus Garis", ms: sceneStartMs + 1550 },
  ];

  return (
    <CameraRig
      continuousPush={0.015}
      drift={0.38}
      keyframes={[
        { ms: 0, zoom: 0.97, x: -10 },
        { ms: 1600, zoom: 1.02, x: 0, curve: "appleFluid" },
        { ms: 3400, zoom: 1.07, x: 10, rotateY: -1.4, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop depth={0.26} />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={0.14}>
          <div style={{ ...crystalShell, padding: 26 }}>
            {/* Top Question Header */}
            <VoSyncedReveal triggerMs={sceneStartMs} sceneStartMs={sceneStartMs} focusEndMs={sceneStartMs + 2300} direction="up">
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ ...appIconGreen, width: 48, height: 48 }}>
                    <Crosshair size={24} color="#FFFFFF" strokeWidth={2.4} />
                  </div>
                  <div>
                    <div style={{ fontSize: 20, fontWeight: 800, color: "#0F6C3A", letterSpacing: 0.5 }}>
                      PARADOKS KONFIRMASI
                    </div>
                    <div style={{ fontSize: 32, fontWeight: 900, color: "#111815", letterSpacing: -0.5 }}>
                      Kenapa Langsung Berbalik?
                    </div>
                  </div>
                </div>
                <div style={{ ...tileRose, borderRadius: 999, padding: "8px 16px", fontSize: 19, fontWeight: 900, color: "#991B1B" }}>
                  30 DETIK
                </div>
              </div>
            </VoSyncedReveal>

            {/* Asymmetric Split Grid inside Recessed Well */}
            <div style={{ ...crystalWell, padding: 16, display: "grid", gridTemplateColumns: "0.94fr 1.06fr", gap: 16, marginBottom: 18 }}>
              {/* Left Column: 3 Retail Confirmations */}
              <div style={{ ...tileMint, padding: 18, display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 12 }}>
                <div style={{ fontSize: 21, fontWeight: 900, color: "#0F6C3A", letterSpacing: 0.3 }}>
                  DI LAYAR RITEL ✓
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {checks.map((item) => (
                    <VoSyncedReveal key={item.label} triggerMs={item.ms} sceneStartMs={sceneStartMs} focusEndMs={sceneStartMs + 2400} direction="left">
                      <div
                        style={{
                          background: "rgba(255,255,255,0.88)",
                          borderRadius: 16,
                          padding: "13px 14px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          border: "1px solid rgba(21,128,61,0.18)",
                          boxShadow: "0 4px 10px rgba(15,108,58,0.06)",
                        }}
                      >
                        <span style={{ fontSize: 22, fontWeight: 800, color: "#111815" }}>{item.label}</span>
                        <CheckCircle2 size={24} color="#15803D" strokeWidth={2.5} />
                      </div>
                    </VoSyncedReveal>
                  ))}
                </div>
                <div style={{ fontSize: 18, fontWeight: 800, color: "#0E5A31", background: "#A7E7C2", borderRadius: 12, padding: "8px 12px", textAlign: "center" }}>
                  Sinyal Terlihat Sempurna
                </div>
              </div>

              {/* Right Column: Trigonometric Danger Reversal Dial */}
              <VoSyncedReveal triggerMs={sceneStartMs + 1900} sceneStartMs={sceneStartMs} focusEndMs={sceneStartMs + 4300} direction="right">
                <div style={{ ...tileRose, padding: 18, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between", height: "100%" }}>
                  <div style={{ fontSize: 21, fontWeight: 900, color: "#991B1B", alignSelf: "flex-start" }}>
                    REALITA 30 DETIK ✗
                  </div>
                  <svg width="330" height="190" viewBox="0 0 330 190" style={{ display: "block" }}>
                    <defs>
                      <linearGradient id="d15GaugeTrack" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#16A34A" />
                        <stop offset="50%" stopColor="#F59E0B" />
                        <stop offset="100%" stopColor="#DC2626" />
                      </linearGradient>
                    </defs>
                    {/* Background Semicircle Track */}
                    <path
                      d={`M ${gCx - gR} ${gCy} A ${gR} ${gR} 0 0 1 ${gCx + gR} ${gCy}`}
                      fill="none"
                      stroke="rgba(185,28,28,0.14)"
                      strokeWidth={22}
                      strokeLinecap="round"
                    />
                    {/* Active Trigonometric Progress Arc */}
                    {gaugeProgress > 0.02 && (
                      <path
                        d={`M ${gCx - gR} ${gCy} A ${gR} ${gR} 0 0 1 ${arcEndX} ${arcEndY}`}
                        fill="none"
                        stroke="url(#d15GaugeTrack)"
                        strokeWidth={22}
                        strokeLinecap="round"
                      />
                    )}
                    {/* Needle matched cleanly to exact cos/sin */}
                    <line x1={gCx} y1={gCy} x2={nx} y2={ny} stroke="#111815" strokeWidth={7} strokeLinecap="round" />
                    <circle cx={gCx} cy={gCy} r={13} fill="#111815" stroke="#FFFFFF" strokeWidth={4} />
                    <text x={gCx} y={gCy + 34} textAnchor="middle" fill="#991B1B" fontSize={32} fontWeight={900}>
                      -${lossVal}
                    </text>
                  </svg>
                  <div style={{ fontSize: 18, fontWeight: 900, color: "#991B1B", background: "#FAC0C5", borderRadius: 12, padding: "8px 14px", width: "100%", textAlign: "center" }}>
                    BERBALIK CEPAT!
                  </div>
                </div>
              </VoSyncedReveal>
            </div>

            {/* Bottom Dark Contrast Teaser Banner */}
            <VoSyncedReveal triggerMs={sceneStartMs + 2800} sceneStartMs={sceneStartMs} direction="up">
              <div
                style={{
                  background: "linear-gradient(135deg, #0F172A 0%, #142822 100%)",
                  borderRadius: 20,
                  padding: "16px 22px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  boxShadow: "0 14px 28px rgba(15, 23, 42, 0.22)",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <Eye size={24} color="#6EE7B7" strokeWidth={2.3} />
                  <span style={{ fontSize: 23, fontWeight: 800, color: "#FFFFFF" }}>
                    Ada Order Tersembunyi di Luar Garis
                  </span>
                </div>
                <ArrowUpRight size={26} color="#6EE7B7" strokeWidth={2.5} />
              </div>
            </VoSyncedReveal>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 3 (13.4–21.0s): FOMO SENTIMENT METER + 16-CANDLE BREAKOUT STACK      */
/* -------------------------------------------------------------------------- */
const S3_CANDLES: readonly OhlcTuple[] = [
  [3682, 3687, 3680, 3685],
  [3685, 3694, 3684, 3692],
  [3692, 3695, 3685, 3686], // Touch 1 at $3,695
  [3686, 3689, 3681, 3683],
  [3683, 3691, 3682, 3690],
  [3690, 3695, 3688, 3693], // Touch 2
  [3693, 3695, 3684, 3686],
  [3686, 3688, 3682, 3684], // Consolidation dip
  [3684, 3690, 3683, 3689],
  [3689, 3695, 3688, 3694], // Touch 3
  [3694, 3695, 3688, 3690],
  [3690, 3694, 3689, 3693],
  [3693, 3696, 3691, 3695], // Poised right under line
  [3695, 3701, 3694, 3700], // Clean breakout C13
  [3700, 3706, 3698, 3705], // Clean breakout C14
  [3705, 3709, 3702, 3708], // FOMO stretch C15
];

export const D15C: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sf = (s: number) => Math.round(s * fps);
  const candleEase = easeCurve("backSoft");

  // Smooth non-linear reveals aligned to VO:
  // 0.0–2.4s: "Di layar, breakout memang terlihat rapi." -> sentiment bar + early base
  // 2.4–5.0s: "Candle menembus garis batas yang ditunggu semua orang," -> C10..C15 climb
  const baseReveal = easeStep(frame, sf(0.05), sf(2.2), "quintOut");
  const surgeReveal = easeStep(frame, sf(2.3), sf(4.8), "expoOut");
  const shown = baseReveal * 10 + surgeReveal * 6;

  const activeSegments = Math.round(
    interpolate(frame, [sf(0.2), sf(2.2), sf(5.4)], [3, 7, 9], {
      easing: easeCurve("expoOut"),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );
  const fomoPct = Math.round(
    interpolate(frame, [sf(0.2), sf(2.2), sf(5.8)], [41, 74, 89], {
      easing: easeCurve("quintOut"),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );

  const labelOpacity = easeStep(frame, sf(1.4), sf(2.2), "expoOut");
  const livePulse = 0.65 + 0.35 * Math.sin((frame / fps) * Math.PI * 3.5);

  const w = 800;
  const h = 385;
  const padL = 20;
  const padR = 96;
  const padT = 26;
  const padB = 34;
  const minP = 3676;
  const maxP = 3714;
  const py = (p: number) => padT + ((maxP - p) / (maxP - minP)) * (h - padT - padB);
  const slotW = (w - padL - padR) / S3_CANDLES.length;
  const bodyW = Math.max(22, slotW * 0.72);
  const cx = (i: number) => padL + slotW * (i + 0.5);
  const resY = py(3695);

  return (
    <CameraRig
      continuousPush={0.015}
      drift={0.4}
      keyframes={[
        { ms: 0, zoom: 0.98, y: 8 },
        { ms: 3400, zoom: 1.03, y: 0, rotateX: 0.9, curve: "appleFluid" },
        { ms: 6600, zoom: 1.07, y: -10, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop depth={0.28} />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={0.14}>
          <div style={{ ...crystalShell, padding: 24 }}>
            {/* Top FOMO Sentiment Meter */}
            <VoSyncedReveal triggerMs={sceneStartMs + 100} sceneStartMs={sceneStartMs} focusEndMs={sceneStartMs + 2500} direction="up">
              <div style={{ ...tileMint, padding: "14px 18px", marginBottom: 16 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <Flame size={24} color="#0F6C3A" strokeWidth={2.5} />
                    <span style={{ fontSize: 22, fontWeight: 900, color: "#111815" }}>SENTIMEN FOMO RITEL</span>
                  </div>
                  <span style={{ fontSize: 24, fontWeight: 900, color: "#0F6C3A" }}>+{fomoPct}% KEJAR BUY</span>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(10, 1fr)", gap: 7 }}>
                  {Array.from({ length: 10 }).map((_, idx) => (
                    <div
                      key={idx}
                      style={{
                        height: 14,
                        borderRadius: 6,
                        background: idx < activeSegments ? "linear-gradient(180deg, #22C55E 0%, #15803D 100%)" : "rgba(17,45,32,0.10)",
                        boxShadow: idx < activeSegments ? "0 2px 6px rgba(21,128,61,0.28)" : "none",
                      }}
                    />
                  ))}
                </div>
              </div>
            </VoSyncedReveal>

            {/* Clean Breakout 16-Candle Stack */}
            <div style={{ ...crystalWell, padding: "14px 12px", marginBottom: 16 }}>
              <svg width="100%" viewBox={`0 0 ${w} ${h}`} style={{ display: "block", overflow: "visible" }}>
                {[3710, 3700, 3690, 3680].map((p) => (
                  <g key={p}>
                    <line x1={padL} y1={py(p)} x2={w - padR} y2={py(p)} stroke="rgba(17,45,32,0.08)" strokeDasharray="5 6" />
                    <text x={w - padR + 10} y={py(p) + 6} fill="#5E7266" fontSize={18} fontWeight={800}>
                      ${p.toLocaleString()}
                    </text>
                  </g>
                ))}

                {/* Resistance $3,695 */}
                <line x1={padL} y1={resY} x2={w - padR} y2={resY} stroke="#15803D" strokeWidth={2.8} strokeDasharray="8 5" />
                <rect x={w - padR + 6} y={resY - 15} width={86} height={30} rx={8} fill="#15803D" />
                <text x={w - padR + 49} y={resY + 6} textAnchor="middle" fill="#FFFFFF" fontSize={17} fontWeight={900}>
                  $3,695
                </text>

                {/* 3 resistance touch dots */}
                {[2, 5, 9].map((ti) =>
                  shown > ti ? (
                    <circle key={ti} cx={cx(ti)} cy={resY} r={6} fill="#0F172A" stroke="#FFFFFF" strokeWidth={2} opacity={0.85} />
                  ) : null,
                )}

                {S3_CANDLES.map(([o, hi, lo, c], i) => {
                  const p = candleEase(Math.max(0, Math.min(1, shown - i)));
                  if (p <= 0.01) return null;
                  const bull = c >= o;
                  const xMid = cx(i);
                  const yTop = py(Math.max(o, c));
                  const yBot = py(Math.min(o, c));
                  const bodyH = Math.max(5, yBot - yTop) * p;
                  const bodyY = bull ? yBot - bodyH : yTop;
                  const fill = i >= 13 ? "#16A34A" : bull ? "#19944F" : "#DC2626";
                  const stroke = i >= 13 ? "#0F6C3A" : bull ? "#0F6C3A" : "#B91C1C";
                  return (
                    <g key={i} opacity={Math.min(1, p * 1.25)}>
                      <line x1={xMid} y1={py(hi)} x2={xMid} y2={py(lo)} stroke={stroke} strokeWidth={2.8} strokeLinecap="round" />
                      <rect x={xMid - bodyW / 2} y={bodyY} width={bodyW} height={bodyH} rx={4} fill={fill} stroke={stroke} strokeWidth={1.3} />
                    </g>
                  );
                })}

                {/* Placed cleanly in left upper pocket well clear of right candles C13-C15 */}
                {labelOpacity > 0.04 && (
                  <g opacity={labelOpacity} transform={`translate(${padL + 12}, ${padT + 8})`}>
                    <rect x={0} y={0} width={236} height={44} rx={14} fill="#FFFFFF" stroke="#15803D" strokeWidth={2} />
                    <text x={118} y={29} textAnchor="middle" fill="#0F6C3A" fontSize={19} fontWeight={900}>
                      BREAKOUT RAPI?
                    </text>
                    <line x1={236} y1={22} x2={cx(13) - padL - 26} y2={py(3701) - (padT + 8)} stroke="#15803D" strokeWidth={2} strokeDasharray="4 4" opacity={0.65} />
                  </g>
                )}

                {surgeReveal > 0.45 && (
                  <g opacity={surgeReveal}>
                    <circle cx={cx(15)} cy={py(3708)} r={12 + livePulse * 8} fill="rgba(22,163,74,0.20)" />
                    <circle cx={cx(15)} cy={py(3708)} r={6} fill="#16A34A" stroke="#FFFFFF" strokeWidth={2.4} />
                  </g>
                )}
              </svg>
            </div>

            {/* 3 Exploding Retail Order Chips ("bikin trader lain ikut FOMO mengejar harga") */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
              {[
                { title: "Buy Stop", sub: "@ $3,696", ms: sceneStartMs + 5200, ox: -16, oy: 12 },
                { title: "Market Buy", sub: "@ $3,701", ms: sceneStartMs + 5750, ox: 0, oy: 18 },
                { title: "FOMO #412", sub: "@ $3,706", ms: sceneStartMs + 6300, ox: 16, oy: 12 },
              ].map((chip) => (
                <ExplodeSatellite key={chip.title} triggerMs={chip.ms} sceneStartMs={sceneStartMs} offsetX={chip.ox} offsetY={chip.oy}>
                  <div
                    style={{
                      ...tileNeutral,
                      border: "1.5px solid rgba(21,128,61,0.28)",
                      padding: "14px 14px",
                      textAlign: "center",
                    }}
                  >
                    <div style={{ fontSize: 22, fontWeight: 900, color: "#111815" }}>{chip.title}</div>
                    <div style={{ fontSize: 19, fontWeight: 800, color: "#15803D", marginTop: 3 }}>{chip.sub}</div>
                  </div>
                </ExplodeSatellite>
              ))}
            </div>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 4 (21.0–35.3s): DARK OBSIDIAN LIQUIDITY X-RAY + SHOOTING STAR SLAM   */
/* -------------------------------------------------------------------------- */
const S4_CANDLES: readonly OhlcTuple[] = [
  [3682, 3686, 3679, 3684],
  [3684, 3689, 3682, 3687],
  [3687, 3692, 3685, 3690],
  [3690, 3694, 3687, 3688],
  [3688, 3693, 3686, 3692],
  [3692, 3695, 3689, 3691],
  [3691, 3695, 3688, 3694],
  [3694, 3698, 3693, 3697],
  [3697, 3702, 3695, 3701],
  [3701, 3705, 3699, 3703],
  [3703, 3707, 3701, 3705], // pushes ritel in
  [3705, 3710, 3688, 3689], // C11: HUGE SHOOTING STAR REJECTION WICK -> closes BELOW $3,695!
  [3689, 3692, 3681, 3683],
  [3683, 3685, 3677, 3679],
  [3679, 3683, 3676, 3681], // micro bounce
  [3681, 3682, 3673, 3674],
  [3674, 3676, 3668, 3670],
  [3670, 3672, 3665, 3668], // slammed down!
];

export const D15D: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sf = (s: number) => Math.round(s * fps);
  const candleEase = easeCurve("backSoft");

  // 21.0s..29.5s (0..8.5s in scene): Liquidity pool absorbed + climb C0..C10
  // 29.5s..35.0s (8.5s..14.0s in scene): "harga dibanting masuk lagi ke area awal, meninggalkan sumbu panjang yang bikin posisi nyangkut."
  const earlyPhase = easeStep(frame, sf(0.1), sf(7.8), "quintOut");
  const slamPhase = easeStep(frame, sf(9.2), sf(13.3), "expoOut");
  const shown = 5 + earlyPhase * 6 + slamPhase * 7;

  const absorbPct = Math.round(
    interpolate(frame, [sf(2.5), sf(7.5)], [18, 100], {
      easing: easeCurve("expoOut"),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );

  const wickBeaconP = easeStep(frame, sf(9.3), sf(10.3), "backSoft");
  const slamStrike = anticipationStrike(frame, sf(9.5), fps);
  const pulse = 0.55 + 0.45 * Math.sin((frame / fps) * Math.PI * 3.8);

  const w = 800;
  const h = 360;
  const padL = 20;
  const padR = 96;
  const padT = 26;
  const padB = 34;
  const minP = 3662;
  const maxP = 3715;
  const py = (p: number) => padT + ((maxP - p) / (maxP - minP)) * (h - padT - padB);
  const slotW = (w - padL - padR) / S4_CANDLES.length;
  const bodyW = Math.max(19, slotW * 0.7);
  const cx = (i: number) => padL + slotW * (i + 0.5);
  const resY = py(3695);

  return (
    <CameraRig
      continuousPush={0.015}
      drift={0.42}
      keyframes={[
        { ms: 0, zoom: 0.97, y: 10 },
        { ms: 4200, zoom: 1.03, y: 0, curve: "appleFluid" },
        { ms: 9600, zoom: 1.08, y: -10, rotateX: 1.6, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop depth={0.28} />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={0.14}>
          <FrostedCard variant="dark" width="100%" padding="24px">
            {/* Institutional Header + Absorption Bar */}
            <VoSyncedReveal triggerMs={sceneStartMs + 200} sceneStartMs={sceneStartMs} focusEndMs={sceneStartMs + 4200} direction="up">
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 15,
                      background: "linear-gradient(145deg, rgba(16,185,129,0.22), rgba(5,150,105,0.12))",
                      border: "1px solid rgba(110,231,183,0.35)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Layers size={25} color="#6EE7B7" strokeWidth={2.3} />
                  </div>
                  <div>
                    <div style={{ fontSize: 18, fontWeight: 800, color: "#6EE7B7", letterSpacing: 0.8 }}>
                      X-RAY ORDER INSTITUSI
                    </div>
                    <div style={{ fontSize: 29, fontWeight: 900, color: "#FFFFFF" }}>
                      Antrean Ritel = Likuiditas
                    </div>
                  </div>
                </div>
                <div
                  style={{
                    background: absorbPct >= 99 ? "rgba(239,68,68,0.22)" : "rgba(16,185,129,0.18)",
                    border: `1px solid ${absorbPct >= 99 ? "rgba(248,113,113,0.5)" : "rgba(110,231,183,0.4)"}`,
                    borderRadius: 999,
                    padding: "8px 16px",
                    fontSize: 19,
                    fontWeight: 900,
                    color: absorbPct >= 99 ? "#FCA5A5" : "#6EE7B7",
                  }}
                >
                  {absorbPct}% TERSERAP
                </div>
              </div>
            </VoSyncedReveal>

            {/* Top Liquidity Flow Pipe: Retail Buy + Seller SL -> Big Player */}
            <VoSyncedReveal triggerMs={sceneStartMs + 2800} sceneStartMs={sceneStartMs} focusEndMs={sceneStartMs + 8500} direction="scale">
              <div
                style={{
                  background: "rgba(15, 23, 42, 0.72)",
                  borderRadius: 20,
                  padding: "12px 16px",
                  border: "1px solid rgba(255,255,255,0.12)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 10,
                  marginBottom: 16,
                }}
              >
                <div style={{ background: "rgba(34,197,94,0.16)", border: "1px solid rgba(74,222,128,0.35)", borderRadius: 12, padding: "8px 14px", fontSize: 18, fontWeight: 800, color: "#86EFAC" }}>
                  Buy Ritel + SL
                </div>
                <div style={{ flex: 1, height: 10, borderRadius: 999, background: "rgba(255,255,255,0.10)", overflow: "hidden", position: "relative" }}>
                  <div
                    style={{
                      width: `${absorbPct}%`,
                      height: "100%",
                      borderRadius: 999,
                      background: "linear-gradient(90deg, #10B981 0%, #EF4444 100%)",
                    }}
                  />
                </div>
                <div style={{ background: "rgba(239,68,68,0.22)", border: "1px solid rgba(248,113,113,0.45)", borderRadius: 12, padding: "8px 14px", fontSize: 18, fontWeight: 900, color: "#FCA5A5" }}>
                  Order Institusi
                </div>
              </div>
            </VoSyncedReveal>

            {/* Dark Obsidian Candlestick Rejection Chart (18 Candles) */}
            <div
              style={{
                background: "rgba(7, 13, 18, 0.76)",
                borderRadius: 22,
                padding: "12px 12px",
                border: "1px solid rgba(255,255,255,0.11)",
                marginBottom: 16,
              }}
            >
              <svg width="100%" viewBox={`0 0 ${w} ${h}`} style={{ display: "block", overflow: "visible" }}>
                {[3710, 3700, 3690, 3680, 3670].map((p) => (
                  <g key={p}>
                    <line x1={padL} y1={py(p)} x2={w - padR} y2={py(p)} stroke="rgba(255,255,255,0.08)" strokeDasharray="5 6" />
                    <text x={w - padR + 10} y={py(p) + 6} fill="rgba(226,232,240,0.65)" fontSize={18} fontWeight={800}>
                      ${p.toLocaleString()}
                    </text>
                  </g>
                ))}

                {/* Liquidity Zone Above $3,695 */}
                <rect x={padL} y={padT} width={w - padL - padR} height={Math.max(0, resY - padT)} fill="rgba(239,68,68,0.10)" rx={6} />
                <line x1={padL} y1={resY} x2={w - padR} y2={resY} stroke="#F59E0B" strokeWidth={2.6} strokeDasharray="8 5" />
                <rect x={w - padR + 6} y={resY - 15} width={86} height={30} rx={8} fill="#F59E0B" />
                <text x={w - padR + 49} y={resY + 6} textAnchor="middle" fill="#111815" fontSize={17} fontWeight={900}>
                  $3,695
                </text>

                {S4_CANDLES.map(([o, hi, lo, c], i) => {
                  const p = candleEase(Math.max(0, Math.min(1, shown - i)));
                  if (p <= 0.01) return null;
                  const bull = c >= o;
                  const xMid = cx(i);
                  const yTop = py(Math.max(o, c));
                  const yBot = py(Math.min(o, c));
                  const bodyH = Math.max(5, yBot - yTop) * p;
                  const bodyY = bull ? yBot - bodyH : yTop;
                  const isSlamCandle = i >= 11;
                  const fill = isSlamCandle && !bull ? "#EF4444" : bull ? "#22C55E" : "#F87171";
                  const stroke = isSlamCandle && !bull ? "#FCA5A5" : bull ? "#86EFAC" : "#FCA5A5";
                  return (
                    <g key={i} opacity={Math.min(1, p * 1.3)}>
                      <line x1={xMid} y1={py(hi)} x2={xMid} y2={py(lo)} stroke={stroke} strokeWidth={i === 11 ? 3.4 : 2.5} strokeLinecap="round" />
                      <rect x={xMid - bodyW / 2} y={bodyY} width={bodyW} height={bodyH} rx={4} fill={fill} />
                    </g>
                  );
                })}

                {/* Pulsing Shooting Star Beacon + Clean Dashed Pointer from Right Side (never hides wick!) */}
                {wickBeaconP > 0.05 && (
                  <g opacity={wickBeaconP}>
                    <circle cx={cx(11)} cy={py(3710)} r={11 + pulse * 9} fill="rgba(239,68,68,0.28)" />
                    <circle cx={cx(11)} cy={py(3710)} r={6} fill="#EF4444" stroke="#FFFFFF" strokeWidth={2.5} />
                    <line x1={cx(11) + 8} y1={py(3710)} x2={500} y2={padT + 22} stroke="#FCA5A5" strokeWidth={2} strokeDasharray="4 4" />
                    <g transform={`translate(500, ${padT + 4})`}>
                      <rect x={0} y={0} width={186} height={38} rx={12} fill="#DC2626" stroke="#FCA5A5" strokeWidth={1.5} />
                      <text x={93} y={25} textAnchor="middle" fill="#FFFFFF" fontSize={17} fontWeight={900}>
                        SUMBU FAKEOUT
                      </text>
                    </g>
                  </g>
                )}
              </svg>
            </div>

            {/* Bottom Alert Strip */}
            <VoSyncedReveal triggerMs={sceneStartMs + 9500} sceneStartMs={sceneStartMs} direction="up">
              <div
                style={{
                  ...tileRose,
                  padding: "14px 18px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  transform: `scale(${0.92 + 0.08 * slamStrike})`,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <TrendingDown size={28} color="#B91C1C" strokeWidth={2.6} />
                  <div>
                    <div style={{ fontSize: 25, fontWeight: 900, color: "#111815" }}>FAKEOUT ✗</div>
                    <div style={{ fontSize: 19, fontWeight: 700, color: "#991B1B" }}>Harga Dibanting Masuk Area Awal</div>
                  </div>
                </div>
                <div style={{ background: "#991B1B", color: "#FFFFFF", borderRadius: 12, padding: "8px 14px", fontSize: 18, fontWeight: 900 }}>
                  POSISI NYANGKUT
                </div>
              </div>
            </VoSyncedReveal>
          </FrostedCard>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 5 (35.3–46.8s): FAKEOUT vs VALID RETEST DUEL + 2-STEP CHECKLIST      */
/* -------------------------------------------------------------------------- */
export const D15E: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sf = (s: number) => Math.round(s * fps);
  const candleEase = easeCurve("backSoft");

  // Spotlight timing mapped directly to VO:
  // 35.3–38.2s: "Jadi gimana bedain breakout asli sama fakeout?" (duel opens)
  // 38.2–41.0s: "Jangan masuk pas candle baru menyentuh garis." (Left Fakeout highlights)
  // 41.0–46.8s: "Tunggu satu candle ditutup penuh di luar area, lalu cek apakah retest bertahan sebelum entry." (Right Valid + 2 checklist)
  const leftPlotP = easeStep(frame, sf(2.7), sf(5.0), "expoOut");
  const rightCloseP = easeStep(frame, sf(5.5), sf(7.8), "expoOut");
  const rightRetestP = easeStep(frame, sf(8.2), sf(10.6), "backSoft");

  const leftActive = frame >= sf(2.5) && frame < sf(5.4);
  const rightActive = frame >= sf(5.4);

  const leftCandles: readonly OhlcTuple[] = [
    [3685, 3689, 3682, 3687],
    [3687, 3692, 3685, 3691],
    [3691, 3695, 3689, 3693],
    [3693, 3705, 3686, 3687], // wick touch + slam under
    [3687, 3689, 3679, 3681],
    [3681, 3684, 3676, 3678],
  ];

  const rightCandles: readonly OhlcTuple[] = [
    [3686, 3691, 3684, 3690],
    [3690, 3695, 3689, 3694],
    [3694, 3704, 3693, 3703], // Full close outside!
    [3703, 3704, 3695, 3699], // Clean retest touching $3,695 & holding
    [3699, 3708, 3698, 3707], // Bullish continuation
    [3707, 3713, 3705, 3712],
  ];

  const miniW = 350;
  const miniH = 260;
  const minP = 3673;
  const maxP = 3716;
  const mPy = (p: number) => 24 + ((maxP - p) / (maxP - minP)) * (miniH - 48);
  const mSlot = (miniW - 36) / 6;
  const mBw = 26;
  const mCx = (i: number) => 18 + mSlot * (i + 0.5);
  const mResY = mPy(3695);

  return (
    <CameraRig
      continuousPush={0.014}
      drift={0.36}
      keyframes={[
        { ms: 0, zoom: 0.96, y: 10 },
        { ms: 3400, zoom: 1.02, x: -8, curve: "appleFluid" },
        { ms: 6200, zoom: 1.05, x: 10, curve: "expoOut" },
        { ms: 9200, zoom: 1.06, x: 0, y: -8, curve: "appleFluid" },
      ]}
    >
      <CameraParallaxBackdrop depth={0.26} />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={0.14}>
          <div style={{ ...crystalShell, padding: 24 }}>
            <VoSyncedReveal triggerMs={sceneStartMs} sceneStartMs={sceneStartMs} focusEndMs={sceneStartMs + 3000} direction="up">
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
                <div style={{ fontSize: 31, fontWeight: 900, color: "#111815", letterSpacing: -0.5 }}>
                  Filter Breakout Valid
                </div>
                <div style={{ ...tileMint, borderRadius: 999, padding: "7px 16px", fontSize: 18, fontWeight: 900, color: "#0F6C3A" }}>
                  DUEL KONFIRMASI
                </div>
              </div>
            </VoSyncedReveal>

            {/* Side-by-Side Duel Cards inside Recessed Tray */}
            <div style={{ ...crystalWell, padding: 14, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 16 }}>
              {/* Left: FAKEOUT ✗ */}
              <div
                style={{
                  ...tileRose,
                  padding: 14,
                  opacity: rightActive ? 0.68 : 1,
                  transform: `scale(${leftActive ? 1.015 : 0.99})`,
                  boxShadow: leftActive
                    ? "0 14px 28px rgba(185, 28, 28, 0.18), 0 0 0 2px rgba(220, 38, 38, 0.38)"
                    : tileRose.boxShadow,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                  <span style={{ fontSize: 22, fontWeight: 900, color: "#991B1B" }}>FAKEOUT</span>
                  <XCircle size={24} color="#DC2626" strokeWidth={2.6} />
                </div>
                <div style={{ background: "rgba(255,255,255,0.72)", borderRadius: 14, padding: 6 }}>
                  <svg width="100%" viewBox={`0 0 ${miniW} ${miniH}`} style={{ display: "block", overflow: "visible" }}>
                    <line x1={12} y1={mResY} x2={miniW - 12} y2={mResY} stroke="#B91C1C" strokeWidth={2.4} strokeDasharray="6 4" />
                    {leftCandles.map(([o, hi, lo, c], i) => {
                      const p = candleEase(Math.max(0, Math.min(1, 2 + leftPlotP * 4 - i)));
                      if (p <= 0.01) return null;
                      const bull = c >= o;
                      const xMid = mCx(i);
                      const yTop = mPy(Math.max(o, c));
                      const yBot = mPy(Math.min(o, c));
                      const bodyH = Math.max(5, yBot - yTop) * p;
                      const bodyY = bull ? yBot - bodyH : yTop;
                      return (
                        <g key={i}>
                          <line x1={xMid} y1={mPy(hi)} x2={xMid} y2={mPy(lo)} stroke={bull ? "#15803D" : "#B91C1C"} strokeWidth={2.6} />
                          <rect x={xMid - mBw / 2} y={bodyY} width={mBw} height={bodyH} rx={4} fill={bull ? "#22C55E" : "#EF4444"} />
                        </g>
                      );
                    })}
                    {leftPlotP > 0.45 && (
                      <g opacity={leftPlotP}>
                        <rect x={16} y={8} width={220} height={30} rx={10} fill="#DC2626" />
                        <text x={126} y={29} textAnchor="middle" fill="#FFFFFF" fontSize={15} fontWeight={900}>
                          NYOLEK LALU BALIK ✗
                        </text>
                      </g>
                    )}
                  </svg>
                </div>
              </div>

              {/* Right: VALID RETEST ✓ */}
              <div
                style={{
                  ...tileMint,
                  padding: 14,
                  transform: `scale(${rightActive ? 1.02 : 0.99})`,
                  boxShadow: rightActive
                    ? "0 16px 32px rgba(15, 108, 58, 0.20), 0 0 0 2.5px rgba(22, 163, 74, 0.48)"
                    : tileMint.boxShadow,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                  <span style={{ fontSize: 22, fontWeight: 900, color: "#0F6C3A" }}>VALID</span>
                  <CheckCircle2 size={24} color="#15803D" strokeWidth={2.6} />
                </div>
                <div style={{ background: "rgba(255,255,255,0.78)", borderRadius: 14, padding: 6 }}>
                  <svg width="100%" viewBox={`0 0 ${miniW} ${miniH}`} style={{ display: "block", overflow: "visible" }}>
                    <line x1={12} y1={mResY} x2={miniW - 12} y2={mResY} stroke="#15803D" strokeWidth={2.6} strokeDasharray="6 4" />
                    {rightCandles.map(([o, hi, lo, c], i) => {
                      const shownR = 2 + rightCloseP * 1.5 + rightRetestP * 2.5;
                      const p = candleEase(Math.max(0, Math.min(1, shownR - i)));
                      if (p <= 0.01) return null;
                      const bull = c >= o;
                      const xMid = mCx(i);
                      const yTop = mPy(Math.max(o, c));
                      const yBot = mPy(Math.min(o, c));
                      const bodyH = Math.max(5, yBot - yTop) * p;
                      const bodyY = bull ? yBot - bodyH : yTop;
                      return (
                        <g key={i}>
                          <line x1={xMid} y1={mPy(hi)} x2={xMid} y2={mPy(lo)} stroke={bull ? "#0F6C3A" : "#D97706"} strokeWidth={2.6} />
                          <rect x={xMid - mBw / 2} y={bodyY} width={mBw} height={bodyH} rx={4} fill={bull ? "#16A34A" : "#F59E0B"} />
                        </g>
                      );
                    })}

                    {/* Clean badges placed at open bottom/top away from candles */}
                    {rightCloseP > 0.35 && (
                      <g opacity={rightCloseP}>
                        <rect x={12} y={8} width={160} height={30} rx={10} fill="#15803D" />
                        <text x={92} y={29} textAnchor="middle" fill="#FFFFFF" fontSize={15} fontWeight={900}>
                          CLOSE PENUH ✓
                        </text>
                      </g>
                    )}

                    {rightRetestP > 0.35 && (
                      <g opacity={rightRetestP}>
                        <rect x={148} y={miniH - 36} width={186} height={30} rx={10} fill="#0F172A" />
                        <text x={241} y={miniH - 15} textAnchor="middle" fill="#6EE7B7" fontSize={15} fontWeight={900}>
                          RETEST TAHAN ↑
                        </text>
                      </g>
                    )}
                  </svg>
                </div>
              </div>
            </div>

            {/* Bottom 2-Step Checklist Synced to VO */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <VoSyncedReveal triggerMs={sceneStartMs + 5600} sceneStartMs={sceneStartMs} focusEndMs={sceneStartMs + 8300} direction="up">
                <div style={{ ...tileMint, padding: "14px 16px", display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ ...appIconGreen, width: 42, height: 42, borderRadius: 12, fontSize: 21, fontWeight: 900, color: "#FFFFFF" }}>
                    1
                  </div>
                  <div>
                    <div style={{ fontSize: 21, fontWeight: 900, color: "#111815" }}>Close Penuh di Luar</div>
                    <div style={{ fontSize: 17, fontWeight: 700, color: "#0F6C3A" }}>Bukan Sekadar Sumbu</div>
                  </div>
                </div>
              </VoSyncedReveal>

              <VoSyncedReveal triggerMs={sceneStartMs + 8400} sceneStartMs={sceneStartMs} direction="up">
                <div style={{ ...tileMint, padding: "14px 16px", display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ ...appIconGreen, width: 42, height: 42, borderRadius: 12, fontSize: 21, fontWeight: 900, color: "#FFFFFF" }}>
                    2
                  </div>
                  <div>
                    <div style={{ fontSize: 21, fontWeight: 900, color: "#111815" }}>Cek Retest Bertahan</div>
                    <div style={{ fontSize: 17, fontWeight: 700, color: "#0F6C3A" }}>Baru Valid Untuk Entry</div>
                  </div>
                </div>
              </VoSyncedReveal>
            </div>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 6 (46.8–51.8s): 9:19.5 DARK-EMERALD IPHONE PERMANENT CTA             */
/* -------------------------------------------------------------------------- */
export const D15F: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sf = (s: number) => Math.round(s * fps);

  // Follow cursor arcs to button and triggers follow click right on "sekarang" (~1.66s into CTA)
  const clickStartF = sf(0.95);
  const clickTapF = sf(1.72);
  const clicked = frame >= clickTapF;
  const pressDip = interpolate(frame, [clickTapF - 2, clickTapF, clickTapF + 5], [1, 0.93, 1], {
    easing: easeCurve("backSoft"),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const rippleP = easeStep(frame, clickTapF, clickTapF + sf(0.65), "expoOut");
  const jitter = noise2D("d15-phone", frame * 0.02, 0.5) * 1.4;

  // Exact Phone dimensions: width = 495, aspect-ratio = 9 / 19.5 -> height = 1072.5px (Zero stretch!)
  return (
    <CameraRig
      continuousPush={0.012}
      drift={0.28}
      keyframes={[
        { ms: 0, zoom: 0.97, y: 12 },
        { ms: 1600, zoom: 1.0, y: 0, curve: "appleFluid" },
        { ms: 4400, zoom: 1.04, y: -6, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop depth={0.22} />
      <div style={{ ...stageCenteredStyle, alignItems: "center" }}>
        <DepthLayer depth={0.14}>
          {/* Relative Phone Wrapper matching 495 x 1072.5 so VirtualCursor coordinates are pixel-exact */}
          <div
            style={{
              position: "relative",
              width: 495,
              aspectRatio: "9 / 19.5",
              transform: `translateY(${jitter}px)`,
            }}
          >
            {/* Titanium Bezel */}
            <div
              style={{
                width: "100%",
                height: "100%",
                borderRadius: 56,
                padding: 15,
                background: "linear-gradient(155deg, #27322D 0%, #0E1512 52%, #1E2823 100%)",
                boxShadow:
                  "0 36px 76px rgba(10, 30, 20, 0.28), 0 10px 26px rgba(10, 30, 20, 0.16), inset 0 2px 3px rgba(255,255,255,0.28)",
                position: "relative",
                boxSizing: "border-box",
              }}
            >
              {/* Side Hardware Buttons */}
              <div style={{ position: "absolute", left: -4, top: 185, width: 4, height: 52, borderRadius: 2, background: "#2A3630" }} />
              <div style={{ position: "absolute", left: -4, top: 255, width: 4, height: 76, borderRadius: 2, background: "#2A3630" }} />
              <div style={{ position: "absolute", right: -4, top: 225, width: 4, height: 92, borderRadius: 2, background: "#2A3630" }} />

              {/* Dark-Emerald OLED Screen */}
              <div
                style={{
                  width: "100%",
                  height: "100%",
                  borderRadius: 43,
                  background: "linear-gradient(175deg, #0D2219 0%, #091510 55%, #0F291E 100%)",
                  padding: "20px 22px 26px",
                  boxSizing: "border-box",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                {/* Status Bar + Dynamic Island */}
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 8px" }}>
                  <span style={{ fontSize: 17, fontWeight: 800, color: "#E2F7EC" }}>09:41</span>
                  <div style={{ width: 122, height: 32, borderRadius: 999, background: "#000000", boxShadow: "inset 0 1px 2px rgba(255,255,255,0.12)" }} />
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <div style={{ width: 22, height: 12, borderRadius: 4, border: "1.5px solid #E2F7EC", padding: 2, display: "flex" }}>
                      <div style={{ flex: 1, background: "#22C55E", borderRadius: 2 }} />
                    </div>
                  </div>
                </div>

                {/* Middle Rich Breakout Watch Stack (fills iPhone screen cleanly, anchors ProfileCard deterministically above Home Indicator) */}
                <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 14 }}>
                  <VoSyncedReveal triggerMs={sceneStartMs} sceneStartMs={sceneStartMs} direction="up">
                    <div
                      style={{
                        background: "linear-gradient(155deg, rgba(255,255,255,0.11), rgba(255,255,255,0.04))",
                        border: "1px solid rgba(110, 231, 183, 0.24)",
                        borderRadius: 24,
                        padding: 18,
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <Bell size={19} color="#6EE7B7" strokeWidth={2.4} />
                          <span style={{ fontSize: 16, fontWeight: 800, color: "#6EE7B7", letterSpacing: 0.6 }}>
                            LEVEL PENTING XAU/USD
                          </span>
                        </div>
                        <ShieldCheck size={19} color="#6EE7B7" />
                      </div>
                      <div style={{ fontSize: 34, fontWeight: 900, color: "#FFFFFF", letterSpacing: -0.5 }}>
                        $3,695 Zone
                      </div>
                      <div style={{ fontSize: 17, fontWeight: 700, color: "#A7F3D0", marginTop: 4 }}>
                        Filter: Close Penuh + Retest Hold
                      </div>

                      <div style={{ marginTop: 12, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                        <div style={{ background: "rgba(0,0,0,0.32)", borderRadius: 14, padding: "10px 12px" }}>
                          <div style={{ fontSize: 14, fontWeight: 700, color: "#94A3B8" }}>CLOSE KONFIRM</div>
                          <div style={{ fontSize: 18, fontWeight: 900, color: "#6EE7B7", marginTop: 2 }}>&gt; $3,698 ✓</div>
                        </div>
                        <div style={{ background: "rgba(0,0,0,0.32)", borderRadius: 14, padding: "10px 12px" }}>
                          <div style={{ fontSize: 14, fontWeight: 700, color: "#94A3B8" }}>FAKEOUT WATCH</div>
                          <div style={{ fontSize: 18, fontWeight: 900, color: "#22C55E", marginTop: 2 }}>AKTIF ✓</div>
                        </div>
                      </div>
                    </div>
                  </VoSyncedReveal>
                </div>

                {/* Official Dupoin Jakarta 2 Profile Card anchored cleanly above Home Indicator */}
                <div style={{ marginBottom: 18 }}>
                  <VoSyncedReveal triggerMs={sceneStartMs + 450} sceneStartMs={sceneStartMs} direction="up">
                    <div
                      style={{
                        background: "linear-gradient(160deg, #F4FBF7 0%, #E3F6EC 100%)",
                        borderRadius: 28,
                        padding: 20,
                        boxShadow: "0 18px 36px rgba(0,0,0,0.35)",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 16 }}>
                        <div style={{ ...appIconGreen, width: 58, height: 58, borderRadius: 18 }}>
                          <span style={{ fontSize: 28, fontWeight: 900, color: "#FFFFFF" }}>D</span>
                        </div>
                        <div>
                          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                            <span style={{ fontSize: 23, fontWeight: 900, color: "#111815" }}>Dupoin Jakarta 2</span>
                            <BadgeCheck size={22} color="#15803D" strokeWidth={2.5} />
                          </div>
                          <div style={{ fontSize: 18, fontWeight: 700, color: "#4B6356" }}>@dupoinjkt2</div>
                        </div>
                      </div>

                      {/* Follow Button centered at deterministic y = 1072.5 - (15 + 26 + 5 + 18 + 20 + 32) = 956 */}
                      <div
                        style={{
                          position: "relative",
                          height: 64,
                          borderRadius: 18,
                          background: clicked
                            ? "linear-gradient(135deg, #0F6C3A 0%, #15803D 100%)"
                            : "linear-gradient(135deg, #16A34A 0%, #0E743C 100%)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          boxShadow: "0 10px 24px rgba(15, 108, 58, 0.34)",
                          transform: `scale(${pressDip})`,
                          overflow: "hidden",
                        }}
                      >
                        {clicked && (
                          <div
                            style={{
                              position: "absolute",
                              width: 360 * rippleP,
                              height: 360 * rippleP,
                              borderRadius: "50%",
                              background: `rgba(255,255,255,${0.32 * (1 - rippleP)})`,
                            }}
                          />
                        )}
                        <span style={{ fontSize: 22, fontWeight: 900, color: "#FFFFFF", zIndex: 1 }}>
                          {clicked ? "Mengikuti @dupoinjkt2 ✓" : "Follow Sekarang"}
                        </span>
                      </div>
                    </div>
                  </VoSyncedReveal>
                </div>

                {/* Home Indicator */}
                <div style={{ width: 150, height: 5, borderRadius: 999, background: "rgba(255,255,255,0.45)", alignSelf: "center" }} />
              </div>
            </div>

            {/* Curved Bezier VirtualCursor aligned precisely to Follow button center inside 495x1072.5 wrapper */}
            <VirtualCursor
              fromX={435}
              fromY={1010}
              toX={248}
              toY={956}
              startFrame={clickStartF}
              clickFrame={clickTapF}
              arcOffset={85}
            />
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};
