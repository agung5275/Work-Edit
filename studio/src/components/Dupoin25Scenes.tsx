import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import {
  ArrowDown,
  ArrowUp,
  BarChart2,
  Flame,
  TrendingDown,
  TrendingUp,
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
  h = 370,
  padR = 136,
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
              fontSize={16}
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
        const col = markerDot.color || "#15803D";
        return (
          <g opacity={mp} transform={`translate(${mx}, ${my}) scale(${mp}) translate(${-mx}, ${-my})`}>
            <circle cx={mx} cy={my} r={14 + pulse * 7} fill="rgba(21,128,61,0.22)" />
            <circle cx={mx} cy={my} r={7.5} fill={col} stroke="#FFFFFF" strokeWidth={2.5} />
          </g>
        );
      })()}
    </svg>
  );
};

// 16 tight organic candles for Silver XAG/USD: pullback -> consolidation -> breakout to $43.35
const SILVER_16_CANDLES: readonly OhlcTuple[] = [
  [41.1, 41.3, 40.7, 40.8],
  [40.8, 41.2, 40.6, 41.1],
  [41.1, 41.6, 41.0, 41.5],
  [41.5, 41.8, 41.2, 41.3],
  [41.3, 41.5, 41.0, 41.2],
  [41.2, 41.9, 41.1, 41.8],
  [41.8, 42.3, 41.6, 42.1],
  [42.1, 42.4, 41.8, 41.9],
  [41.9, 42.2, 41.7, 42.0],
  [42.0, 42.6, 41.9, 42.5],
  [42.5, 42.8, 42.2, 42.4],
  [42.4, 42.9, 42.3, 42.8],
  [42.8, 43.2, 42.7, 43.1],
  [43.1, 43.3, 42.9, 43.0],
  [43.0, 43.4, 42.9, 43.3],
  [43.3, 43.5, 43.1, 43.35],
];

// 18 tight organic candles for Dow Jones: 2 healthy pullback waves + marubozu breakout above 50.530
const DOW_18_CANDLES: readonly OhlcTuple[] = [
  [49820, 49890, 49780, 49860],
  [49860, 49940, 49840, 49920],
  [49920, 49960, 49860, 49880],
  [49880, 49910, 49810, 49830],
  [49830, 49920, 49820, 49900],
  [49900, 50020, 49890, 50000],
  [50000, 50090, 49970, 50060],
  [50060, 50110, 50010, 50030],
  [50030, 50070, 49960, 49980],
  [49980, 50050, 49950, 50040],
  [50040, 50160, 50020, 50140],
  [50140, 50240, 50120, 50210],
  [50210, 50270, 50170, 50190],
  [50190, 50260, 50160, 50240],
  [50240, 50360, 50220, 50340],
  [50340, 50440, 50320, 50420],
  [50420, 50510, 50400, 50490],
  [50490, 50560, 50480, 50530],
];

// ==============================================================================
// SCENE 1 (0ms - 10967ms): 2x2 Quadrant w/ Micro-Sparklines (Pergeseran Besar)
// ==============================================================================
export const D25A: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const sparkProg = momentumStep(frame, 36, 130, "whipInOut");
  const alertRecoil = impactRecoil(frame, 295, fps, 14); // "salah pilih aset" (9840ms)

  const quadrants = [
    {
      name: "DOW JONES",
      val: "50.530",
      badge: "REKOR ↑",
      pts: "6,52 44,44 82,48 120,30 158,24 196,10",
      col: "#15803D",
      bgBadge: "#DCFCE7",
      fgBadge: "#0F6C3A",
      tile: tileMint,
      ms: 2840,
    },
    {
      name: "PERAK SPOT",
      val: "$43,35",
      badge: "KOKOH ↑",
      pts: "6,48 44,40 82,44 120,28 158,22 196,12",
      col: "#15803D",
      bgBadge: "#DCFCE7",
      fgBadge: "#0F6C3A",
      tile: tileMint,
      ms: 3580,
    },
    {
      name: "EMAS SPOT",
      val: "<$3.620",
      badge: "LESU →",
      pts: "6,28 44,34 82,26 120,32 158,28 196,34",
      col: "#64748B",
      bgBadge: "#E2E8F0",
      fgBadge: "#334155",
      tile: tileNeutral,
      ms: 4300,
    },
    {
      name: "MINYAK WTI",
      val: "$80,00",
      badge: "TEKAN ↓",
      pts: "6,14 44,22 82,18 120,36 158,42 196,52",
      col: "#DC2626",
      bgBadge: "#FEE2E2",
      fgBadge: "#B91C1C",
      tile: tileRose,
      ms: 5120,
    },
  ];

  return (
    <CameraRig
      drift={0.14}
      continuousPush={0.014}
      autoMotionBlur={0.35}
      keyframes={[
        { frame: 0, zoom: 1.0, x: 0, y: 0, curve: "expoOut" },
        { frame: 130, zoom: 1.03, x: -6, y: 4, curve: "expoOut" },
        { frame: 280, zoom: 1.055, x: 6, y: -4, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={1}>
          <div style={{ ...crystalShell, padding: 30, display: "flex", flexDirection: "column", gap: 18 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
              {quadrants.map((q) => (
                <VoSyncedReveal key={q.name} triggerMs={q.ms} sceneStartMs={0} durationFrames={14} curve="expoOut" floatAmp={2}>
                  <div style={{ ...q.tile, padding: "22px 20px", display: "flex", flexDirection: "column", gap: 12 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: 15, fontWeight: 900, color: "#334155", letterSpacing: 0.6 }}>{q.name}</span>
                      <span style={{ padding: "5px 12px", borderRadius: 999, background: q.bgBadge, color: q.fgBadge, fontSize: 14, fontWeight: 900 }}>
                        {q.badge}
                      </span>
                    </div>
                    <div style={{ fontSize: 42, fontWeight: 900, color: "#111815", lineHeight: 1 }}>{q.val}</div>
                    <div style={{ ...crystalWell, padding: "8px 10px", height: 74, display: "flex", alignItems: "center" }}>
                      <svg width="202" height="60" viewBox="0 0 202 60" style={{ width: "100%", height: "auto" }}>
                        <polyline
                          points={q.pts}
                          fill="none"
                          stroke={q.col}
                          strokeWidth={4.5}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeDasharray={250}
                          strokeDashoffset={250 * (1 - sparkProg)}
                        />
                      </svg>
                    </div>
                  </div>
                </VoSyncedReveal>
              ))}
            </div>

            <VoSyncedReveal triggerMs={6000} sceneStartMs={0} durationFrames={14} curve="expoOut" floatAmp={2}>
              <div
                style={{
                  ...tileNeutral,
                  padding: "20px 24px",
                  textAlign: "center",
                  fontSize: 21,
                  fontWeight: 900,
                  color: "#111815",
                  transform: `scale(${alertRecoil.scale})`,
                }}
              >
                Rekap penutupan akhir pekan sebelum masuk sesi Senin!
              </div>
            </VoSyncedReveal>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

// ==============================================================================
// SCENE 2 (10967ms - 15667ms): Tall Divergence Pillars — Pemimpin Rekor vs Goyah
// ==============================================================================
export const D25B: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 10967 }) => {
  return (
    <CameraRig
      drift={0.14}
      continuousPush={0.014}
      keyframes={[
        { frame: 0, zoom: 1.0, x: 0, y: 0, curve: "expoOut" },
        { frame: 80, zoom: 1.04, x: 6, y: -4, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <div style={{ ...crystalShell, padding: 32, display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 18, fontWeight: 900, letterSpacing: 1.2, color: "#0F6C3A" }}>
            DIVERGENSI PEMBUKAAN PEKAN
          </div>

          <div style={{ perspective: 1100, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
            <VoSyncedReveal triggerMs={11680} sceneStartMs={sceneStartMs} durationFrames={14} direction="left" curve="expoOut" floatAmp={2}>
              <div
                style={{
                  ...tileEmerald,
                  padding: "30px 20px",
                  transform: "rotateY(6deg)",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 14,
                  textAlign: "center",
                }}
              >
                <div style={{ fontSize: 16, fontWeight: 900, opacity: 0.9 }}>PEMIMPIN REKOR</div>
                <ArrowUp size={46} strokeWidth={3} />
                <div style={{ fontSize: 25, fontWeight: 900 }}>Dow &amp; S&amp;P • Perak</div>
                <div style={{ padding: "8px 16px", borderRadius: 999, background: "rgba(255,255,255,0.22)", fontSize: 17, fontWeight: 900 }}>
                  50.530 • $43,35
                </div>
              </div>
            </VoSyncedReveal>

            <VoSyncedReveal triggerMs={13860} sceneStartMs={sceneStartMs} durationFrames={14} direction="right" curve="expoOut" floatAmp={2}>
              <div
                style={{
                  ...tileRose,
                  padding: "30px 20px",
                  transform: "rotateY(-6deg)",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 14,
                  textAlign: "center",
                }}
              >
                <div style={{ fontSize: 16, fontWeight: 900, color: "#B91C1C" }}>MULAI GOYAH</div>
                <ArrowDown size={46} strokeWidth={3} color="#DC2626" />
                <div style={{ fontSize: 25, fontWeight: 900, color: "#111815" }}>Emas &amp; Minyak</div>
                <div style={{ padding: "8px 16px", borderRadius: 999, background: "#FEE2E2", color: "#B91C1C", fontSize: 17, fontWeight: 900 }}>
                  &lt;$3.620 • ~$80
                </div>
              </div>
            </VoSyncedReveal>
          </div>

          <VoSyncedReveal triggerMs={14740} sceneStartMs={sceneStartMs} durationFrames={14} curve="expoOut" floatAmp={2}>
            <div style={{ ...tileNeutral, padding: "20px 22px", textAlign: "center", fontSize: 21, fontWeight: 900, color: "#111815" }}>
              Masuk Senin tanpa rekap penutupan bikin salah pilih aset!
            </div>
          </VoSyncedReveal>
        </div>
      </div>
    </CameraRig>
  );
};

// ==============================================================================
// SCENE 3 (15667ms - 21467ms): 16-Candle Silver — Tak Semua Komoditas Rontok
// ==============================================================================
export const D25C: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 15667 }) => {
  return (
    <CameraRig
      drift={0.12}
      continuousPush={0.014}
      keyframes={[
        { frame: 0, zoom: 1.0, x: 0, y: 0, curve: "expoOut" },
        { frame: 110, zoom: 1.035, x: -6, y: 4, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <div style={{ ...crystalShell, padding: 32, display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
            <div style={{ ...tileNeutral, padding: "12px 18px", flex: 1, fontSize: 20, fontWeight: 800, color: "#64748B", textDecoration: "line-through" }}>
              Asumsi: Emas Lesu = Semua Jatuh
            </div>
            <VoSyncedReveal triggerMs={19700} sceneStartMs={sceneStartMs} durationFrames={12} curve="expoOut">
              <div style={{ padding: "12px 18px", borderRadius: 18, background: "#DCFCE7", color: "#0F6C3A", fontSize: 20, fontWeight: 900 }}>
                ✕ SALAH
              </div>
            </VoSyncedReveal>
          </div>

          <div style={{ ...crystalWell, padding: "12px 10px" }}>
            <OhlcStaggerChart
              candles={SILVER_16_CANDLES}
              startFrame={10}
              burstFrames={105}
              minP={40.4}
              maxP={43.7}
              zone={{ top: 43.5, bottom: 42.9, fill: "rgba(21,128,61,0.12)" }}
              levels={[
                { p: 43.35, l: "$43,35", c: "#15803D", tc: "#0E5A31", bg: "#DCFCE7", pill: true },
                { p: 41.2, l: "BASE", c: "#64748B", tc: "#334155", bg: "#E2E8F0", pill: true },
              ]}
              markerDot={{ idx: 15, triggerFrame: 102, color: "#15803D" }}
            />
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 14 }}>
            <VoSyncedReveal triggerMs={18560} sceneStartMs={sceneStartMs} durationFrames={14} curve="expoOut">
              <div style={{ ...tileNeutral, padding: "18px 22px", fontSize: 21, fontWeight: 900, color: "#111815" }}>
                Perak Spot Kokoh $43,35/oz
              </div>
            </VoSyncedReveal>
            <VoSyncedReveal triggerMs={20180} sceneStartMs={sceneStartMs} durationFrames={14} curve="expoOut">
              <div style={{ ...tileEmerald, padding: "18px 22px", fontSize: 19, fontWeight: 900 }}>
                TAHAN BANTING
              </div>
            </VoSyncedReveal>
          </div>
        </div>
      </div>
    </CameraRig>
  );
};

// ==============================================================================
// SCENE 4 (21467ms - 34067ms): 18-Candle Dow Jones 50.530 + Perak $43,35
// ==============================================================================
export const D25D: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 21467 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // "tembus di atas 50.500" -> 25040ms (local f=107)
  const rekorRecoil = impactRecoil(frame, 134, fps, 14);

  return (
    <CameraRig
      drift={0.14}
      continuousPush={0.015}
      keyframes={[
        { frame: 0, zoom: 1.0, x: 0, y: 0, curve: "expoOut" },
        { frame: 130, zoom: 1.03, x: -6, y: 0, curve: "expoOut" },
        { frame: 270, zoom: 1.055, x: 6, y: -4, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <div style={{ ...crystalShell, padding: 32, display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <BarChart2 size={24} color="#0F6C3A" />
              <span style={{ fontSize: 18, fontWeight: 900, color: "#0F6C3A", letterSpacing: 1 }}>
                DOW JONES INDUSTRIAL • WALL ST
              </span>
            </div>
            <VoSyncedReveal triggerMs={24680} sceneStartMs={sceneStartMs} durationFrames={12} curve="expoOut">
              <div
                style={{
                  padding: "8px 18px",
                  borderRadius: 999,
                  background: "#DCFCE7",
                  color: "#0F6C3A",
                  fontSize: 18,
                  fontWeight: 900,
                  transform: `scale(${rekorRecoil.scale})`,
                }}
              >
                REKOR ↑
              </div>
            </VoSyncedReveal>
          </div>

          <div style={{ ...crystalWell, padding: "12px 10px" }}>
            <OhlcStaggerChart
              candles={DOW_18_CANDLES}
              startFrame={18}
              burstFrames={130}
              minP={49740}
              maxP={50620}
              zone={{ top: 50560, bottom: 50460, fill: "rgba(21,128,61,0.12)" }}
              levels={[
                { p: 50530, l: "50.530", c: "#15803D", tc: "#0E5A31", bg: "#DCFCE7", pill: true },
                { p: 50040, l: "SUPP", c: "#64748B", tc: "#334155", bg: "#E2E8F0", pill: true },
              ]}
              markerDot={{ idx: 17, triggerFrame: 132, color: "#15803D" }}
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <VoSyncedReveal triggerMs={25920} sceneStartMs={sceneStartMs} durationFrames={14} curve="expoOut">
              <div style={{ ...tileNeutral, padding: "16px 18px", textAlign: "center" }}>
                <div style={{ fontSize: 15, fontWeight: 800, color: "#5E7266" }}>PENUTUPAN</div>
                <div style={{ fontSize: 28, fontWeight: 900, color: "#0F6C3A", marginTop: 2 }}>50.530</div>
              </div>
            </VoSyncedReveal>
            <VoSyncedReveal triggerMs={28360} sceneStartMs={sceneStartMs} durationFrames={14} curve="expoOut">
              <div style={{ ...tileMint, padding: "16px 18px", textAlign: "center" }}>
                <div style={{ fontSize: 15, fontWeight: 800, color: "#0F6C3A" }}>PEMICU</div>
                <div style={{ fontSize: 25, fontWeight: 900, color: "#111815", marginTop: 2 }}>Jeda Dagang</div>
              </div>
            </VoSyncedReveal>
          </div>

          <VoSyncedReveal triggerMs={30740} sceneStartMs={sceneStartMs} durationFrames={14} curve="expoOut">
            <div style={{ ...tileEmerald, padding: "16px 22px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 20, fontWeight: 900 }}>PERAK SPOT IKUT BERTAHAN</span>
              <span style={{ fontSize: 24, fontWeight: 900 }}>$43,35 / oz</span>
            </div>
          </VoSyncedReveal>
        </div>
      </div>
    </CameraRig>
  );
};

// ==============================================================================
// SCENE 5 (34067ms - 42667ms): Twin Curves (Perak $43,35 vs Minyak WTI $80)
// ==============================================================================
export const D25E: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 34067 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // "tergelincir berat di kisaran 80" -> 36740ms (local f=80)
  const silverDraw = momentumStep(frame, 18, 95, "whipInOut");
  const wtiDraw = momentumStep(frame, 70, 148, "whipInOut");
  const stockRecoil = impactRecoil(frame, 188, fps, 14); // "kelebihan stok" 40320ms

  return (
    <CameraRig
      drift={0.12}
      continuousPush={0.014}
      keyframes={[
        { frame: 0, zoom: 1.0, x: 0, y: 0, curve: "expoOut" },
        { frame: 130, zoom: 1.035, x: 6, y: -4, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <div style={{ ...crystalShell, padding: 32, display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
            <VoSyncedReveal triggerMs={34160} sceneStartMs={sceneStartMs} durationFrames={14} direction="left" curve="expoOut" floatAmp={2}>
              <div style={{ ...tileMint, padding: "26px 20px", display: "flex", flexDirection: "column", gap: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 16, fontWeight: 900, color: "#0F6C3A" }}>XAG/USD</span>
                  <span style={{ padding: "5px 12px", borderRadius: 999, background: "#DCFCE7", color: "#0F6C3A", fontSize: 14, fontWeight: 900 }}>KUAT</span>
                </div>
                <div style={{ fontSize: 44, fontWeight: 900, color: "#111815", lineHeight: 1 }}>$43,35</div>
                <div style={{ ...crystalWell, padding: 12, height: 150, display: "flex", alignItems: "center" }}>
                  <svg width="240" height="120" viewBox="0 0 240 120" style={{ width: "100%", height: "auto" }}>
                    <polyline
                      points="8,104 54,84 96,92 142,58 186,44 232,18"
                      fill="none"
                      stroke="#15803D"
                      strokeWidth={6}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray={320}
                      strokeDashoffset={320 * (1 - silverDraw)}
                    />
                    {silverDraw > 0.9 && <circle cx={232} cy={18} r={8} fill="#15803D" />}
                  </svg>
                </div>
                <div style={{ fontSize: 17, fontWeight: 800, color: "#0E5A31" }}>Bertahan di Zona Atas</div>
              </div>
            </VoSyncedReveal>

            <VoSyncedReveal triggerMs={35600} sceneStartMs={sceneStartMs} durationFrames={14} direction="right" curve="expoOut" floatAmp={2}>
              <div style={{ ...tileRose, padding: "26px 20px", display: "flex", flexDirection: "column", gap: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 16, fontWeight: 900, color: "#B91C1C" }}>MINYAK WTI</span>
                  <span style={{ padding: "5px 12px", borderRadius: 999, background: "#FEE2E2", color: "#B91C1C", fontSize: 14, fontWeight: 900 }}>TURUN</span>
                </div>
                <div style={{ fontSize: 44, fontWeight: 900, color: "#111815", lineHeight: 1 }}>$80,00</div>
                <div style={{ ...crystalWell, padding: 12, height: 150, display: "flex", alignItems: "center" }}>
                  <svg width="240" height="120" viewBox="0 0 240 120" style={{ width: "100%", height: "auto" }}>
                    <polyline
                      points="8,18 54,32 96,26 142,66 186,82 232,104"
                      fill="none"
                      stroke="#DC2626"
                      strokeWidth={6}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray={320}
                      strokeDashoffset={320 * (1 - wtiDraw)}
                    />
                    {wtiDraw > 0.9 && <circle cx={232} cy={104} r={8} fill="#DC2626" />}
                  </svg>
                </div>
                <div style={{ fontSize: 17, fontWeight: 800, color: "#991B1B", transform: `scale(${stockRecoil.scale})` }}>
                  Surplus Stok 2027
                </div>
              </div>
            </VoSyncedReveal>
          </div>

          <VoSyncedReveal triggerMs={39820} sceneStartMs={sceneStartMs} durationFrames={14} curve="expoOut" floatAmp={2}>
            <div style={{ ...tileNeutral, padding: "20px 24px", textAlign: "center", fontSize: 21, fontWeight: 900, color: "#111815" }}>
              Jurang perbedaan komoditas logam vs energi
            </div>
          </VoSyncedReveal>
        </div>
      </div>
    </CameraRig>
  );
};

// ==============================================================================
// SCENE 6 (42667ms - 50033ms): Smart Funnel — Rotasi Pekan Terakhir 2026
// ==============================================================================
export const D25F: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 42667 }) => {
  const frame = useCurrentFrame();

  const rows = [
    { label: "Wall Street & Perak", pct: 88, col: "#15803D", bg: "#DCFCE7", fg: "#0F6C3A", delay: 20 },
    { label: "Emas (Tunggu Katalis)", pct: 45, col: "#F59E0B", bg: "#FEF3C7", fg: "#92400E", delay: 44 },
    { label: "Energi / Minyak", pct: 24, col: "#DC2626", bg: "#FEE2E2", fg: "#B91C1C", delay: 68 },
  ];

  return (
    <CameraRig
      drift={0.12}
      continuousPush={0.014}
      keyframes={[
        { frame: 0, zoom: 1.0, x: 0, y: 0, curve: "expoOut" },
        { frame: 120, zoom: 1.035, x: 0, y: 6, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <div style={{ ...crystalShell, padding: 34, display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 18, fontWeight: 900, letterSpacing: 1.2, color: "#0F6C3A" }}>
            ROTASI PEKAN TERAKHIR 2026
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {rows.map((r) => {
              const prog = momentumStep(frame, r.delay, r.delay + 56, "whipInOut");
              return (
                <div key={r.label} style={{ ...tileNeutral, padding: "22px 24px", display: "flex", flexDirection: "column", gap: 12 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 22, fontWeight: 900, color: "#111815" }}>{r.label}</span>
                    <span style={{ padding: "5px 14px", borderRadius: 999, background: r.bg, color: r.fg, fontSize: 18, fontWeight: 900 }}>
                      {Math.round(r.pct * prog)}%
                    </span>
                  </div>
                  <div style={{ width: "100%", height: 14, borderRadius: 999, background: "#E2E8F0", overflow: "hidden" }}>
                    <div style={{ width: `${r.pct * prog}%`, height: "100%", borderRadius: 999, background: r.col }} />
                  </div>
                </div>
              );
            })}
          </div>

          <VoSyncedReveal triggerMs={47600} sceneStartMs={sceneStartMs} durationFrames={14} curve="expoOut" floatAmp={2}>
            <div style={{ ...tileEmerald, padding: "22px 24px", textAlign: "center", fontSize: 21, fontWeight: 900 }}>
              Aliran dana memburu aset paling siap di sesi buka!
            </div>
          </VoSyncedReveal>
        </div>
      </div>
    </CameraRig>
  );
};

// ==============================================================================
// SCENE 7 (50033ms - 55100ms): CTA Permanen iPhone 9:19.5 (@dupoinjkt2)
// ==============================================================================
export const D25G: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 50033 }) => {
  const frame = useCurrentFrame();

  // "sekarang," -> 51933ms -> local frame = round((51933 - 50033) * 30 / 1000) = 57
  const isClicked = frame >= 57;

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
        <VoSyncedReveal triggerMs={50273} sceneStartMs={sceneStartMs} durationFrames={16} direction="scale" curve="expoOut" floatAmp={2}>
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
                  <div style={{ fontSize: 25, fontWeight: 900, marginTop: 2 }}>Rekap Akhir Pekan</div>
                </div>
                <div style={{ padding: "7px 14px", borderRadius: 999, background: "rgba(255,255,255,0.22)", fontSize: 15, fontWeight: 900 }}>
                  WINNERS
                </div>
              </div>

              <div style={{ ...tileMint, padding: "20px 22px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 800, color: "#0F6C3A" }}>DOW JONES &amp; PERAK</div>
                  <div style={{ fontSize: 24, fontWeight: 900, color: "#111815" }}>50.530 • $43,35</div>
                </div>
                <div style={{ padding: "7px 14px", borderRadius: 999, background: "#DCFCE7", color: "#0F6C3A", fontSize: 15, fontWeight: 900 }}>
                  KUAT ↑
                </div>
              </div>

              <div style={{ ...tileRose, padding: "20px 22px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 800, color: "#B91C1C" }}>MINYAK WTI</div>
                  <div style={{ fontSize: 24, fontWeight: 900, color: "#111815" }}>$80,00 / Barel</div>
                </div>
                <div style={{ padding: "7px 14px", borderRadius: 999, background: "#FEE2E2", color: "#B91C1C", fontSize: 15, fontWeight: 900 }}>
                  LESU ↓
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
                clickFrame={57}
                arcOffset={45}
              />
            </div>
          </div>
        </VoSyncedReveal>
      </div>
    </CameraRig>
  );
};
