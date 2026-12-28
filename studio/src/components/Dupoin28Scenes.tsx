import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import {
  AlertTriangle,
  BarChart2,
  CheckCircle2,
  Clock,
  Globe,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  XCircle,
} from "lucide-react";
import { CameraParallaxBackdrop, CameraRig, DepthLayer } from "./CameraRig";
import {
  graphStagger,
  impactRecoil,
  momentumStep,
  springStep,
  VirtualCursor,
  VoSyncedReveal,
} from "./MotionPrimitives";
import { EasingName, STYLE_THEME } from "../theme";

function easeCurve(name: EasingName = "expoOut") {
  const [x1, y1, x2, y2] = STYLE_THEME.easings[name];
  return Easing.bezier(x1, y1, x2, y2);
}

const crystalShell: React.CSSProperties = {
  background:
    "linear-gradient(148deg, rgba(247, 253, 250, 0.97) 0%, rgba(226, 247, 236, 0.94) 58%, rgba(206, 241, 222, 0.95) 100%)",
  backdropFilter: "blur(24px) saturate(165%)",
  WebkitBackdropFilter: "blur(24px) saturate(165%)",
  borderRadius: 34,
  border: "2px solid rgba(255, 255, 255, 0.96)",
  boxShadow:
    "0 28px 64px rgba(17, 45, 32, 0.12), 0 8px 20px rgba(17, 45, 32, 0.05), inset 0 3px 5px rgba(255, 255, 255, 0.98)",
  position: "relative",
  overflow: "hidden",
};

const crystalWell: React.CSSProperties = {
  background: "rgba(226, 238, 231, 0.74)",
  borderRadius: 24,
  border: "1.5px solid rgba(255, 255, 255, 0.88)",
  boxShadow: "inset 0 2px 9px rgba(17, 45, 32, 0.065), 0 2px 0 rgba(255, 255, 255, 0.92)",
  overflow: "hidden",
};

const tileNeutral: React.CSSProperties = {
  background: "linear-gradient(180deg, #FFFFFF 0%, #F7FBF9 100%)",
  borderRadius: 24,
  border: "1.5px solid rgba(17, 45, 32, 0.08)",
  boxShadow: "0 14px 32px rgba(17, 45, 32, 0.08), inset 0 2px 2px #FFFFFF",
};

const tileMint: React.CSSProperties = {
  background: "linear-gradient(180deg, #EAFBF1 0%, #D9F6E5 100%)",
  borderRadius: 24,
  border: "1.5px solid rgba(34, 197, 94, 0.36)",
  boxShadow: "0 16px 34px rgba(15, 108, 58, 0.11), inset 0 2px 2px rgba(255, 255, 255, 0.94)",
};

const tileRose: React.CSSProperties = {
  background: "linear-gradient(180deg, #FFF0F2 0%, #FDE0E3 100%)",
  borderRadius: 24,
  border: "1.5px solid rgba(220, 38, 38, 0.30)",
  boxShadow: "0 16px 34px rgba(185, 28, 28, 0.11), inset 0 2px 2px rgba(255, 255, 255, 0.94)",
};

const tileEmerald: React.CSSProperties = {
  background: "linear-gradient(135deg, #0E6937 0%, #178248 100%)",
  borderRadius: 28,
  border: "2px solid rgba(255, 255, 255, 0.36)",
  boxShadow: "0 22px 52px rgba(14, 105, 55, 0.28), inset 0 2px 3px rgba(255,255,255,0.3)",
  color: "#FFFFFF",
};

const stageCenteredStyle: React.CSSProperties = {
  position: "absolute",
  left: 84,
  right: 84,
  top: 410,
  bottom: 320,
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
};

type OhlcTuple = readonly [number, number, number, number];
type ChartLevel = {
  p: number;
  l: string;
  c: string;
  tc: string;
  bg?: string;
  pill?: boolean;
};

const OhlcStaggerChart: React.FC<{
  candles: readonly OhlcTuple[];
  startFrame: number;
  burstFrames: number;
  minP: number;
  maxP: number;
  w?: number;
  h?: number;
  padR?: number;
  levels?: ChartLevel[];
  zone?: { top: number; bottom: number; fill: string };
  markerDot?: { idx: number; triggerFrame: number; color?: string };
}> = ({
  candles,
  startFrame,
  burstFrames,
  minP,
  maxP,
  w = 820,
  h = 340,
  padR = 144,
  levels = [],
  zone,
  markerDot,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const padL = 18;
  const padY = 20;
  const plotW = w - padL - padR;
  const plotH = h - padY * 2;
  const py = (p: number) => padY + (1 - (p - minP) / Math.max(1, maxP - minP)) * plotH;
  const step = plotW / candles.length;
  const bodyW = Math.max(12, step * 0.72);
  const pulse = (Math.sin(frame * 0.2) + 1) * 0.5;
  const guideProg = momentumStep(frame, startFrame, startFrame + Math.round(burstFrames * 0.5), "expoOut");

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ width: "100%", height: "auto", display: "block" }}>
      {zone && (
        <rect
          x={padL}
          y={py(zone.top)}
          width={plotW * guideProg}
          height={Math.max(10, py(zone.bottom) - py(zone.top))}
          rx={8}
          fill={zone.fill}
        />
      )}

      {[0.22, 0.5, 0.78].map((r, i) => (
        <line
          key={i}
          x1={padL}
          y1={padY + r * plotH}
          x2={w - padR}
          y2={padY + r * plotH}
          stroke="rgba(17,45,32,0.08)"
          strokeDasharray="5 6"
        />
      ))}

      {levels.map((lv, i) => {
        const y = py(lv.p);
        return (
          <g key={i} opacity={guideProg}>
            <line
              x1={padL}
              y1={y}
              x2={padL + plotW * guideProg}
              y2={y}
              stroke={lv.c}
              strokeWidth={2}
              strokeDasharray="7 6"
            />
            {lv.pill && (
              <rect
                x={w - padR + 8}
                y={y - 16}
                width={padR - 14}
                height={32}
                rx={16}
                fill={lv.bg || (lv.c === "#DC2626" ? "#FEE2E2" : "#DCFCE7")}
                stroke={lv.c}
                strokeWidth={1.2}
              />
            )}
            <text
              x={lv.pill ? w - padR + 8 + (padR - 14) / 2 : w - padR + 10}
              y={y + 6}
              textAnchor={lv.pill ? "middle" : "start"}
              fontSize={15}
              fontWeight={900}
              fill={lv.tc}
            >
              {lv.l}
            </text>
          </g>
        );
      })}

      {candles.map(([o, hi, lo, c], i) => {
        const grow = graphStagger(frame, startFrame, burstFrames, i, candles.length, fps, "expoOut", STYLE_THEME.springs.pop);
        if (grow <= 0.005) return null;
        const bull = c >= o;
        const col = bull ? "#15803D" : "#DC2626";
        const cx = padL + (i + 0.5) * step;
        const bTop = py(Math.max(o, c));
        const bBot = py(Math.min(o, c));
        const bh = Math.max(4.5, bBot - bTop);
        const midY = (bTop + bBot) / 2;
        return (
          <g key={i} transform={`translate(${cx}, ${midY}) scale(1, ${grow}) translate(${-cx}, ${-midY})`}>
            <line x1={cx} y1={py(hi)} x2={cx} y2={py(lo)} stroke={col} strokeWidth={2.8} strokeLinecap="round" />
            <rect x={cx - bodyW / 2} y={bTop} width={bodyW} height={bh} rx={3.5} fill={col} />
          </g>
        );
      })}

      {markerDot && (() => {
        const candleGrow = graphStagger(frame, startFrame, burstFrames, markerDot.idx, candles.length, fps, "expoOut", STYLE_THEME.springs.pop);
        const gate = interpolate(candleGrow, [0.7, 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const mp = springStep(frame, markerDot.triggerFrame, fps, STYLE_THEME.springs.pop) * gate;
        if (mp <= 0.04) return null;
        const mc = candles[markerDot.idx];
        const mx = padL + (markerDot.idx + 0.5) * step;
        const my = py(mc[3]);
        const col = markerDot.color || "#DC2626";
        return (
          <g opacity={mp} transform={`translate(${mx}, ${my}) scale(${mp}) translate(${-mx}, ${-my})`}>
            <circle cx={mx} cy={my} r={14 + pulse * 7} fill="rgba(220,38,38,0.22)" />
            <circle cx={mx} cy={my} r={7.5} fill={col} stroke="#FFFFFF" strokeWidth={2.5} />
          </g>
        );
      })()}
    </svg>
  );
};

// 16 organic candles: tight Asian range -> sudden 08:00 WIB green breakout
const ASIA_BREAKOUT_CANDLES: readonly OhlcTuple[] = [
  [2640, 2642, 2638, 2641],
  [2641, 2643, 2639, 2640],
  [2640, 2642, 2638, 2641],
  [2641, 2644, 2639, 2642],
  [2642, 2643, 2639, 2640],
  [2640, 2643, 2639, 2642],
  [2642, 2645, 2640, 2643],
  [2643, 2645, 2641, 2642],
  [2642, 2644, 2640, 2643],
  [2643, 2652, 2642, 2650],
  [2650, 2662, 2649, 2660],
  [2660, 2668, 2657, 2666],
  [2666, 2671, 2661, 2664],
  [2664, 2672, 2663, 2670],
  [2670, 2676, 2667, 2674],
  [2674, 2678, 2669, 2675],
];

// 19 organic candles: Asia fake spike sweeps SL -> London bearish engulfing reversal
const LONDON_REVERSAL_CANDLES: readonly OhlcTuple[] = [
  [2644, 2647, 2642, 2645],
  [2645, 2648, 2643, 2644],
  [2644, 2647, 2642, 2646],
  [2646, 2655, 2645, 2654],
  [2654, 2666, 2653, 2664],
  [2664, 2674, 2661, 2672],
  [2672, 2682, 2670, 2675], // Stop Hunt upper wick
  [2675, 2677, 2664, 2666],
  [2666, 2670, 2656, 2658],
  [2658, 2663, 2653, 2661], // Pullback
  [2661, 2664, 2648, 2650],
  [2650, 2653, 2642, 2644],
  [2644, 2648, 2639, 2646], // Mini bounce
  [2646, 2647, 2632, 2634],
  [2634, 2638, 2627, 2629],
  [2629, 2633, 2624, 2631],
  [2631, 2632, 2619, 2621],
  [2621, 2625, 2616, 2618],
  [2618, 2620, 2611, 2613],
];

// ==============================================================================
// SCENE 1 (0ms - 11100ms): Analog Clock 08:00 WIB + Intraday Reversal Curve
// ==============================================================================
export const D28A: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // VO Sync: "melesat tajam di pagi hari" -> 2560ms..4100ms (f=77..123)
  // "siangnya harga langsung balik arah bikin akun minus" -> 5040ms..7520ms (f=151..225)
  const curveProg = interpolate(frame, [62, 198], [0, 1], {
    easing: easeCurve("expoOut"),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const handSweep = interpolate(frame, [15, 110], [0, 1], {
    easing: easeCurve("expoOut"),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const trapRecoil = impactRecoil(frame, 236, fps, 14); // "jebakan klasik" ~7880ms

  return (
    <CameraRig
      drift={0.14}
      continuousPush={0.014}
      autoMotionBlur={0.35}
      keyframes={[
        { frame: 0, zoom: 1.0, x: 0, y: 0, curve: "expoOut" },
        { frame: 110, zoom: 1.03, x: -6, y: 4, curve: "expoOut" },
        { frame: 250, zoom: 1.055, x: 6, y: -4, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={1}>
          <div style={{ ...crystalShell, padding: 34, display: "flex", flexDirection: "column", gap: 22 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontSize: 18, fontWeight: 900, letterSpacing: 1.2, color: "#0F6C3A" }}>
                  PEMBUKAAN PAGI • SESI ASIA
                </div>
                <div style={{ fontSize: 34, fontWeight: 900, color: "#111815", marginTop: 4 }}>
                  Lonjakan 08:00 WIB
                </div>
              </div>
              <VoSyncedReveal triggerMs={7880} sceneStartMs={0} durationFrames={14} curve="expoOut" floatAmp={2}>
                <div
                  style={{
                    padding: "10px 20px",
                    borderRadius: 999,
                    background: "#FEE2E2",
                    color: "#B91C1C",
                    fontSize: 20,
                    fontWeight: 900,
                    border: "1.5px solid rgba(220,38,38,0.28)",
                  }}
                >
                  JEBAKAN
                </div>
              </VoSyncedReveal>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "0.86fr 1.14fr", gap: 20, alignItems: "stretch" }}>
              <VoSyncedReveal triggerMs={1460} sceneStartMs={0} durationFrames={16} curve="expoOut" floatAmp={2}>
                <div
                  style={{
                    ...tileNeutral,
                    padding: "24px 18px",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 14,
                  }}
                >
                  <svg width={170} height={170} viewBox="0 0 170 170">
                    <circle cx={85} cy={85} r={74} fill="#F7FBF9" stroke="#15803D" strokeWidth={5} />
                    {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg, idx) => {
                      const rad = (deg * Math.PI) / 180;
                      return (
                        <line
                          key={idx}
                          x1={85 + 60 * Math.cos(rad)}
                          y1={85 + 60 * Math.sin(rad)}
                          x2={85 + 68 * Math.cos(rad)}
                          y2={85 + 68 * Math.sin(rad)}
                          stroke="#94A3B8"
                          strokeWidth={deg % 90 === 0 ? 3.5 : 2}
                        />
                      );
                    })}
                    {/* 08:00 hour hand (~240 deg from 12 o'clock = 150 deg in SVG) */}
                    <line
                      x1={85}
                      y1={85}
                      x2={85 + 38 * Math.cos((150 * Math.PI) / 180)}
                      y2={85 + 38 * Math.sin((150 * Math.PI) / 180)}
                      stroke="#111815"
                      strokeWidth={6}
                      strokeLinecap="round"
                    />
                    {/* Minute hand sweeps to 12 o'clock */}
                    <line
                      x1={85}
                      y1={85}
                      x2={85 + 52 * Math.cos(((-90 - 90 * (1 - handSweep)) * Math.PI) / 180)}
                      y2={85 + 52 * Math.sin(((-90 - 90 * (1 - handSweep)) * Math.PI) / 180)}
                      stroke="#DC2626"
                      strokeWidth={4}
                      strokeLinecap="round"
                    />
                    <circle cx={85} cy={85} r={7} fill="#DC2626" />
                  </svg>
                  <div style={{ fontSize: 22, fontWeight: 900, color: "#111815" }}>08:00 WIB</div>
                </div>
              </VoSyncedReveal>

              <VoSyncedReveal triggerMs={2560} sceneStartMs={0} durationFrames={16} curve="expoOut" floatAmp={2}>
                <div
                  style={{
                    ...tileRose,
                    padding: "24px 22px",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    gap: 12,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 17, fontWeight: 900, color: "#B91C1C" }}>
                    <TrendingDown size={20} /> PAGI NAIK → SIANG BALIK
                  </div>
                  <div style={{ ...crystalWell, padding: "12px 10px", height: 145, display: "flex", alignItems: "center" }}>
                    <svg width={320} height={115} viewBox="0 0 320 115" style={{ width: "100%", height: "auto" }}>
                      <line x1={12} y1={58} x2={308} y2={58} stroke="rgba(17,45,32,0.16)" strokeDasharray="5 5" strokeWidth={2} />
                      <path
                        d="M 14 66 Q 55 58 92 22 T 152 38 T 220 76 T 304 100"
                        fill="none"
                        stroke="#DC2626"
                        strokeWidth={6}
                        strokeLinecap="round"
                        strokeDasharray={380}
                        strokeDashoffset={380 * (1 - curveProg)}
                      />
                      {curveProg > 0.9 && <circle cx={304} cy={100} r={8} fill="#DC2626" />}
                    </svg>
                  </div>
                  <div style={{ fontSize: 19, fontWeight: 800, color: "#991B1B" }}>
                    Akun langsung minus!
                  </div>
                </div>
              </VoSyncedReveal>
            </div>

            <VoSyncedReveal triggerMs={7880} sceneStartMs={0} durationFrames={14} curve="expoOut" floatAmp={2}>
              <div
                style={{
                  ...tileEmerald,
                  padding: "20px 26px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  transform: `scale(${trapRecoil.scale})`,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 22, fontWeight: 900 }}>
                  <AlertTriangle size={24} /> Jebakan Klasik Pembukaan Pemula!
                </div>
                <div
                  style={{
                    padding: "8px 18px",
                    borderRadius: 999,
                    background: "rgba(255,255,255,0.22)",
                    fontSize: 18,
                    fontWeight: 900,
                  }}
                >
                  TRAP
                </div>
              </div>
            </VoSyncedReveal>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

// ==============================================================================
// SCENE 2 (11100ms - 14767ms): Big Question — Porsi Likuiditas Global 24 Jam
// ==============================================================================
export const D28B: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 11100 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const sessions = [
    { label: "ASIA (PAGI)", pct: 0.15, txt: "~15% TIPIS", tile: tileRose, barCol: "#DC2626", txtCol: "#B91C1C" },
    { label: "LONDON (SIANG)", pct: 0.46, txt: "~46% BESAR", tile: tileMint, barCol: "#15803D", txtCol: "#0F6C3A" },
    { label: "NEW YORK (MALAM)", pct: 0.39, txt: "~39%", tile: tileNeutral, barCol: "#0F6C3A", txtCol: "#111815" },
  ];

  return (
    <CameraRig
      drift={0.14}
      continuousPush={0.014}
      keyframes={[
        { frame: 0, zoom: 1.0, x: 0, y: 0, curve: "expoOut" },
        { frame: 75, zoom: 1.035, x: 6, y: -4, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <div style={{ ...crystalShell, padding: 34, display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontSize: 18, fontWeight: 900, letterSpacing: 1.2, color: "#0F6C3A" }}>
              PORSI LIKUIDITAS GLOBAL 24 JAM
            </div>
            <Globe size={24} color="#0F6C3A" />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {sessions.map((s, idx) => {
              const g = graphStagger(frame, 12, 54, idx, 3, fps, "expoOut", STYLE_THEME.springs.pop);
              return (
                <div key={idx} style={{ ...s.tile, padding: "20px 24px", display: "flex", flexDirection: "column", gap: 10 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 20, fontWeight: 900, color: s.txtCol }}>{s.label}</span>
                    <span style={{ fontSize: 20, fontWeight: 900, color: s.txtCol }}>{s.txt}</span>
                  </div>
                  <div style={{ ...crystalWell, height: 22, padding: 3, borderRadius: 999 }}>
                    <div
                      style={{
                        width: `${Math.max(4, s.pct * g * 100)}%`,
                        height: "100%",
                        borderRadius: 999,
                        background: s.barCol,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <VoSyncedReveal triggerMs={13600} sceneStartMs={sceneStartMs} durationFrames={12} curve="expoOut" floatAmp={2}>
            <div style={{ ...tileNeutral, padding: "18px 22px", textAlign: "center", fontSize: 21, fontWeight: 900, color: "#111815" }}>
              Institusi utama baru aktif saat sesi Eropa masuk!
            </div>
          </VoSyncedReveal>
        </div>
      </div>
    </CameraRig>
  );
};

// ==============================================================================
// SCENE 3 (14767ms - 21300ms): Tampilan Grafik Jam 08:00 — Seolah Tren Besar Dimulai
// ==============================================================================
export const D28C: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 14767 }) => {
  return (
    <CameraRig
      drift={0.12}
      continuousPush={0.015}
      keyframes={[
        { frame: 0, zoom: 1.0, x: 0, y: 0, curve: "expoOut" },
        { frame: 130, zoom: 1.04, x: -6, y: 4, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <div style={{ ...crystalShell, padding: 32, display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <TrendingUp size={24} color="#0F6C3A" />
              <span style={{ fontSize: 18, fontWeight: 900, color: "#0F6C3A", letterSpacing: 1 }}>
                TAMPILAN GRAFIK JAM 08:00
              </span>
            </div>
            <VoSyncedReveal triggerMs={18640} sceneStartMs={sceneStartMs} durationFrames={12} curve="expoOut">
              <div style={{ padding: "7px 16px", borderRadius: 999, background: "#DCFCE7", color: "#0F6C3A", fontSize: 17, fontWeight: 900 }}>
                SEOLAH TREN
              </div>
            </VoSyncedReveal>
          </div>

          <div style={{ ...crystalWell, padding: "12px 10px" }}>
            <OhlcStaggerChart
              candles={ASIA_BREAKOUT_CANDLES}
              startFrame={10}
              burstFrames={110}
              minP={2634}
              maxP={2682}
              zone={{ top: 2678, bottom: 2658, fill: "rgba(21,128,61,0.12)" }}
              levels={[
                { p: 2666, l: "BREAK?", c: "#0F6C3A", tc: "#0F6C3A", bg: "#DCFCE7", pill: true },
                { p: 2645, l: "RANGE", c: "#64748B", tc: "#334155", bg: "#E2E8F0", pill: true },
              ]}
              markerDot={{ idx: 11, triggerFrame: 82, color: "#15803D" }}
            />
          </div>

          <VoSyncedReveal triggerMs={19380} sceneStartMs={sceneStartMs} durationFrames={14} curve="expoOut" floatAmp={2}>
            <div style={{ ...tileMint, padding: "20px 24px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 22, fontWeight: 900, color: "#111815" }}>
                Tampak meyakinkan untuk ikut beli!
              </span>
              <span style={{ padding: "8px 18px", borderRadius: 999, background: "#15803D", color: "#FFFFFF", fontSize: 18, fontWeight: 900 }}>
                FOMO BUY?
              </span>
            </div>
          </VoSyncedReveal>
        </div>
      </div>
    </CameraRig>
  );
};

// ==============================================================================
// SCENE 4 (21300ms - 26500ms): Likuiditas Sesi Asia Tipis vs London & New York
// ==============================================================================
export const D28D: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 21300 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // VO: "likuiditas di sesi Asia masih jauh lebih tipis dibanding sesi London dan New York"
  const asiaFill = interpolate(frame, [26, 78], [0, 0.24], { easing: easeCurve("expoOut"), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const londonFill = interpolate(frame, [70, 125], [0, 0.92], { easing: easeCurve("expoOut"), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const nyFill = interpolate(frame, [85, 138], [0, 0.80], { easing: easeCurve("expoOut"), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const thinRecoil = impactRecoil(frame, 102, fps, 12);

  return (
    <CameraRig
      drift={0.14}
      continuousPush={0.015}
      keyframes={[
        { frame: 0, zoom: 1.0, x: 0, y: 0, curve: "expoOut" },
        { frame: 100, zoom: 1.04, x: 6, y: -4, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <div style={{ ...crystalShell, padding: 34, display: "flex", flexDirection: "column", gap: 22 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontSize: 18, fontWeight: 900, letterSpacing: 1.2, color: "#0F6C3A" }}>
              FAKTA KEDALAMAN LIKUIDITAS
            </div>
            <VoSyncedReveal triggerMs={21480} sceneStartMs={sceneStartMs} durationFrames={12} curve="expoOut">
              <div style={{ padding: "8px 18px", borderRadius: 999, background: "#FEE2E2", color: "#B91C1C", fontSize: 18, fontWeight: 900 }}>
                PADAHAL TIPIS
              </div>
            </VoSyncedReveal>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 18 }}>
            <div style={{ ...tileRose, padding: "22px 14px", display: "flex", flexDirection: "column", alignItems: "center", gap: 14, transform: `scale(${thinRecoil.scale})` }}>
              <div style={{ fontSize: 17, fontWeight: 900, color: "#B91C1C" }}>ASIA</div>
              <div style={{ width: 52, height: 195, background: "#FECDD3", borderRadius: 14, padding: 6, display: "flex", alignItems: "flex-end" }}>
                <div style={{ width: "100%", height: `${asiaFill * 100}%`, background: "#DC2626", borderRadius: 8 }} />
              </div>
              <div style={{ fontSize: 22, fontWeight: 900, color: "#B91C1C" }}>15% TIPIS</div>
            </div>

            <div style={{ ...tileMint, padding: "22px 14px", display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
              <div style={{ fontSize: 17, fontWeight: 900, color: "#0F6C3A" }}>LONDON</div>
              <div style={{ width: 52, height: 195, background: "#BBF7D0", borderRadius: 14, padding: 6, display: "flex", alignItems: "flex-end" }}>
                <div style={{ width: "100%", height: `${londonFill * 100}%`, background: "#15803D", borderRadius: 8 }} />
              </div>
              <div style={{ fontSize: 22, fontWeight: 900, color: "#0F6C3A" }}>46% BESAR</div>
            </div>

            <div style={{ ...tileNeutral, padding: "22px 14px", display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
              <div style={{ fontSize: 17, fontWeight: 900, color: "#334155" }}>NEW YORK</div>
              <div style={{ width: 52, height: 195, background: "#E2E8F0", borderRadius: 14, padding: 6, display: "flex", alignItems: "flex-end" }}>
                <div style={{ width: "100%", height: `${nyFill * 100}%`, background: "#0F6C3A", borderRadius: 8 }} />
              </div>
              <div style={{ fontSize: 22, fontWeight: 900, color: "#111815" }}>39% BESAR</div>
            </div>
          </div>

          <VoSyncedReveal triggerMs={24480} sceneStartMs={sceneStartMs} durationFrames={14} curve="expoOut" floatAmp={2}>
            <div style={{ ...tileNeutral, padding: "20px 24px", textAlign: "center", fontSize: 22, fontWeight: 900, color: "#111815" }}>
              Volume tipis mudah digerakkan order kecil!
            </div>
          </VoSyncedReveal>
        </div>
      </div>
    </CameraRig>
  );
};

// ==============================================================================
// SCENE 5 (26500ms - 34733ms): Pelebaran Spread + 19-Candle Fake Spike Sweep SL
// ==============================================================================
export const D28E: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 26500 }) => {
  const frame = useCurrentFrame();
  // "pelebaran spread" ~29700ms (local f=96), "lonjakan semu menyapu SL" ~31760ms (local f=158)
  const spreadRatio = interpolate(frame, [70, 130], [0, 1], {
    easing: easeCurve("expoOut"),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <CameraRig
      drift={0.12}
      continuousPush={0.015}
      keyframes={[
        { frame: 0, zoom: 1.0, x: 0, y: 0, curve: "expoOut" },
        { frame: 140, zoom: 1.035, x: -6, y: 4, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <div style={{ ...crystalShell, padding: 30, display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <BarChart2 size={24} color="#B91C1C" />
              <span style={{ fontSize: 18, fontWeight: 900, color: "#B91C1C", letterSpacing: 1 }}>
                ASIA FAKEOUT • SAPU STOP LOSS
              </span>
            </div>
            <VoSyncedReveal triggerMs={31760} sceneStartMs={sceneStartMs} durationFrames={12} curve="expoOut">
              <div style={{ padding: "7px 16px", borderRadius: 999, background: "#FEE2E2", color: "#DC2626", fontSize: 17, fontWeight: 900 }}>
                STOP HUNT
              </div>
            </VoSyncedReveal>
          </div>

          <div style={{ ...crystalWell, padding: "10px 8px" }}>
            <OhlcStaggerChart
              candles={LONDON_REVERSAL_CANDLES}
              startFrame={8}
              burstFrames={150}
              minP={2606}
              maxP={2688}
              h={305}
              zone={{ top: 2682, bottom: 2668, fill: "rgba(220,38,38,0.12)" }}
              levels={[
                { p: 2675, l: "FAKEOUT", c: "#DC2626", tc: "#DC2626", bg: "#FEE2E2", pill: true },
                { p: 2644, l: "LONDON", c: "#0F6C3A", tc: "#0F6C3A", bg: "#DCFCE7", pill: true },
              ]}
              markerDot={{ idx: 6, triggerFrame: 78, color: "#DC2626" }}
            />
          </div>

          <VoSyncedReveal triggerMs={29700} sceneStartMs={sceneStartMs} durationFrames={14} curve="expoOut" floatAmp={2}>
            <div style={{ ...tileRose, padding: "18px 22px", display: "flex", flexDirection: "column", gap: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 18, fontWeight: 900, color: "#111815" }}>Spread Asia (Volume Tipis)</span>
                <span style={{ padding: "5px 14px", borderRadius: 999, background: "#DC2626", color: "#FFFFFF", fontSize: 17, fontWeight: 900 }}>
                  4.8 PIPS (3×)
                </span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: `${22 * spreadRatio}%`, height: 14, borderRadius: 999, background: "#15803D" }} />
                <div style={{ width: `${66 * spreadRatio}%`, height: 14, borderRadius: 999, background: "#DC2626" }} />
                <span style={{ fontSize: 14, fontWeight: 900, color: "#B91C1C" }}>↔ GAP</span>
              </div>
            </div>
          </VoSyncedReveal>
        </div>
      </div>
    </CameraRig>
  );
};

// ==============================================================================
// SCENE 6 (34733ms - 46500ms): Bank Eropa Balik Arah -> Protokol Tunggu London
// ==============================================================================
export const D28F: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 34733 }) => {
  const frame = useCurrentFrame();
  // Highlight Pro Protocol when VO says "sabar menunggu konfirmasi struktur saat sesi London" (~42720ms -> local f=240)
  const proActive = frame >= 225;

  return (
    <CameraRig
      drift={0.12}
      continuousPush={0.014}
      keyframes={[
        { frame: 0, zoom: 1.0, x: 0, y: 0, curve: "expoOut" },
        { frame: 180, zoom: 1.035, x: 6, y: -4, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <div style={{ ...crystalShell, padding: 34, display: "flex", flexDirection: "column", gap: 22 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontSize: 18, fontWeight: 900, letterSpacing: 1.2, color: "#0F6C3A" }}>
              PROTOKOL TRADER BERPENGALAMAN
            </div>
            <VoSyncedReveal triggerMs={34900} sceneStartMs={sceneStartMs} durationFrames={12} curve="expoOut">
              <div style={{ padding: "8px 16px", borderRadius: 999, background: "#DCFCE7", color: "#0F6C3A", fontSize: 17, fontWeight: 900 }}>
                SESI LONDON
              </div>
            </VoSyncedReveal>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
            <VoSyncedReveal triggerMs={38100} sceneStartMs={sceneStartMs} durationFrames={14} direction="left" curve="expoOut" floatAmp={2}>
              <div
                style={{
                  ...tileRose,
                  padding: "28px 20px",
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 16,
                  textAlign: "center",
                }}
              >
                <div style={{ fontSize: 17, fontWeight: 900, color: "#B91C1C" }}>PEMULA</div>
                <XCircle size={54} color="#DC2626" />
                <div style={{ fontSize: 22, fontWeight: 900, color: "#111815", lineHeight: 1.3 }}>
                  Kejar Spike 08:00 Pagi
                </div>
                <div style={{ padding: "8px 18px", borderRadius: 999, background: "#FECDD3", color: "#991B1B", fontSize: 17, fontWeight: 900 }}>
                  KEJEBAK
                </div>
              </div>
            </VoSyncedReveal>

            <VoSyncedReveal triggerMs={42300} sceneStartMs={sceneStartMs} durationFrames={14} direction="right" curve="expoOut" floatAmp={2}>
              <div
                style={{
                  ...tileEmerald,
                  padding: "28px 20px",
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 16,
                  textAlign: "center",
                  transform: proActive ? "scale(1.03)" : "scale(1)",
                }}
              >
                <div style={{ fontSize: 17, fontWeight: 900, opacity: 0.9 }}>TRADER PRO</div>
                <CheckCircle2 size={54} color="#FFFFFF" />
                <div style={{ fontSize: 22, fontWeight: 900, lineHeight: 1.3 }}>
                  Tunggu Struktur London
                </div>
                <div style={{ padding: "8px 18px", borderRadius: 999, background: "rgba(255,255,255,0.22)", fontSize: 17, fontWeight: 900 }}>
                  VALID ✓
                </div>
              </div>
            </VoSyncedReveal>
          </div>

          <VoSyncedReveal triggerMs={43580} sceneStartMs={sceneStartMs} durationFrames={14} curve="expoOut" floatAmp={2}>
            <div style={{ ...tileNeutral, padding: "20px 24px", display: "flex", alignItems: "center", justifyContent: "center", gap: 10, fontSize: 21, fontWeight: 900, color: "#111815" }}>
              <ShieldCheck size={24} color="#0F6C3A" /> Tunggu bank Eropa membuka struktur tren!
            </div>
          </VoSyncedReveal>
        </div>
      </div>
    </CameraRig>
  );
};

// ==============================================================================
// SCENE 7 (46500ms - 51967ms): CTA Permanen iPhone 9:19.5 (@dupoinjkt2)
// ==============================================================================
export const D28G: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 46500 }) => {
  const frame = useCurrentFrame();
  const isClicked = frame >= 54;

  return (
    <CameraRig
      drift={0.1}
      continuousPush={0.012}
      keyframes={[
        { frame: 0, zoom: 1.0, x: 0, y: 0, curve: "expoOut" },
        { frame: 100, zoom: 1.03, x: 0, y: -6, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={{ ...stageCenteredStyle, alignItems: "center" }}>
        <VoSyncedReveal triggerMs={46500} sceneStartMs={sceneStartMs} durationFrames={16} direction="scale" curve="expoOut" floatAmp={2}>
          <div
            style={{
              width: 550,
              aspectRatio: "9 / 19.5",
              borderRadius: 56,
              padding: 15,
              background: "linear-gradient(155deg, #27322D 0%, #0E1512 100%)",
              boxShadow: "0 44px 96px rgba(10, 30, 20, 0.34), inset 0 2px 4px rgba(255,255,255,0.22)",
              display: "flex",
              position: "relative",
            }}
          >
            <div
              style={{
                width: "100%",
                height: "100%",
                borderRadius: 44,
                background: "linear-gradient(175deg, #F4FBF7 0%, #E1F5EB 100%)",
                padding: "22px 24px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                position: "relative",
                overflow: "hidden",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 16, fontWeight: 800, color: "#111815" }}>
                <span>08:30</span>
                <div style={{ width: 110, height: 24, borderRadius: 999, background: "#0F172A" }} />
                <span style={{ color: "#0F6C3A" }}>5G</span>
              </div>

              <div style={{ ...tileEmerald, padding: "20px 22px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 800, opacity: 0.88 }}>@dupoinjkt2</div>
                  <div style={{ fontSize: 25, fontWeight: 900, marginTop: 2 }}>Panduan Sesi Asia</div>
                </div>
                <div style={{ padding: "7px 14px", borderRadius: 999, background: "rgba(255,255,255,0.22)", fontSize: 16, fontWeight: 900 }}>
                  EDUKASI
                </div>
              </div>

              <div style={{ ...tileRose, padding: "20px 22px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 800, color: "#B91C1C" }}>JAM RAWAN FAKEOUT</div>
                  <div style={{ fontSize: 24, fontWeight: 900, color: "#111815" }}>07:00 – 09:00 WIB</div>
                </div>
                <div style={{ padding: "7px 14px", borderRadius: 999, background: "#FEE2E2", color: "#B91C1C", fontSize: 15, fontWeight: 900 }}>
                  WASPADA
                </div>
              </div>

              <div style={{ ...tileMint, padding: "20px 22px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 800, color: "#0F6C3A" }}>KONFIRMASI NYATA</div>
                  <div style={{ fontSize: 24, fontWeight: 900, color: "#111815" }}>Pembukaan London</div>
                </div>
                <div style={{ padding: "7px 14px", borderRadius: 999, background: "#DCFCE7", color: "#0F6C3A", fontSize: 15, fontWeight: 900 }}>
                  VALID ✓
                </div>
              </div>

              <div
                style={{
                  background: isClicked ? "#0E6937" : "#15803D",
                  color: "#FFFFFF",
                  borderRadius: 20,
                  padding: "20px 16px",
                  textAlign: "center",
                  fontSize: 22,
                  fontWeight: 900,
                  transform: isClicked ? "scale(0.97)" : "scale(1)",
                  boxShadow: "0 14px 28px rgba(21,128,61,0.28)",
                }}
              >
                {isClicked ? "Mengikuti @dupoinjkt2 ✓" : "Follow @dupoinjkt2"}
              </div>

              <div style={{ fontSize: 15, fontWeight: 700, color: "#5E7266", textAlign: "center" }}>
                Update Level Penting Harian
              </div>

              <VirtualCursor
                fromX={420}
                fromY={1040}
                toX={255}
                toY={885}
                startFrame={16}
                clickFrame={54}
                arcOffset={45}
              />
            </div>
          </div>
        </VoSyncedReveal>
      </div>
    </CameraRig>
  );
};
