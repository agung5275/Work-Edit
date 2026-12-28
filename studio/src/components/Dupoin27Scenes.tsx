import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import {
  Activity,
  AlertTriangle,
  Calendar,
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

// 19 organic candles: quiet holiday consolidation -> FOMC minutes whipsaw spike up & down -> sharp flush
const FOMC_WHIPSAW_CANDLES: readonly OhlcTuple[] = [
  [100, 106, 96, 103],
  [103, 107, 98, 100],
  [100, 104, 97, 102],
  [102, 105, 99, 101],
  [101, 105, 96, 104],
  [104, 108, 101, 102],
  [102, 106, 98, 104],
  [104, 107, 99, 101],
  [101, 104, 97, 102],
  [102, 105, 98, 103],
  [103, 106, 99, 101],
  [101, 134, 98, 128], // sudden spike up
  [128, 144, 92, 96],  // brutal whipsaw sweep
  [96, 126, 74, 82],   // downside liquidity sweep
  [82, 108, 70, 102],  // violent rebound
  [102, 114, 86, 90],
  [90, 104, 82, 98],
  [98, 105, 88, 91],
  [91, 97, 83, 86],
];

// ==============================================================================
// SCENE 1 (0ms - 11600ms): Zoomed Dec Calendar (28-30 Des + Rawan Sweep)
// ==============================================================================
export const D27A: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sweepRecoil = impactRecoil(frame, 288, fps);

  return (
    <CameraRig
      drift={0.13}
      continuousPush={0.014}
      keyframes={[
        { frame: 0, zoom: 1.0, x: 0, y: 0, curve: "snapInOut" },
        { frame: 165, zoom: 1.07, x: 0, y: -10, curve: "snapInOut" },
        { frame: 310, zoom: 1.12, x: 0, y: -20, curve: "whipInOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <VoSyncedReveal triggerMs={0} durationFrames={16} direction="scale" curve="expoOut" floatAmp={2.5}>
          <div style={{ ...crystalShell, padding: 28, display: "flex", flexDirection: "column", gap: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontSize: 15, fontWeight: 900, color: "#0F6C3A", letterSpacing: "0.06em" }}>
                  MINGGU TERAKHIR 2026
                </div>
                <div style={{ fontSize: 32, fontWeight: 900, color: "#111815", marginTop: 2 }}>
                  Jadwal 28–31 Des
                </div>
              </div>
              <div style={{ padding: "8px 16px", borderRadius: 999, background: "#FAC0C5", color: "#991B1B", fontSize: 15, fontWeight: 900 }}>
                RAWAN SWEEP
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14 }}>
              <VoSyncedReveal triggerMs={1520} durationFrames={14} direction="up" curve="expoOut">
                <div style={{ ...tileNeutral, padding: "22px 14px", textAlign: "center" }}>
                  <div style={{ fontSize: 14, fontWeight: 800, color: "#5E7266" }}>SEN</div>
                  <div style={{ fontSize: 44, fontWeight: 900, color: "#111815", margin: "6px 0" }}>28</div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: "#5E7266" }}>London Off</div>
                </div>
              </VoSyncedReveal>

              <VoSyncedReveal triggerMs={3640} durationFrames={14} direction="up" curve="expoOut">
                <div style={{ ...tileNeutral, padding: "22px 14px", textAlign: "center" }}>
                  <div style={{ fontSize: 14, fontWeight: 800, color: "#5E7266" }}>SEL</div>
                  <div style={{ fontSize: 44, fontWeight: 900, color: "#111815", margin: "6px 0" }}>29</div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: "#5E7266" }}>Lelang AS</div>
                </div>
              </VoSyncedReveal>

              <VoSyncedReveal triggerMs={5660} durationFrames={14} direction="up" curve="expoOut">
                <div style={{ ...tileEmerald, padding: "22px 14px", textAlign: "center" }}>
                  <div style={{ fontSize: 14, fontWeight: 800, opacity: 0.9 }}>RAB</div>
                  <div style={{ fontSize: 44, fontWeight: 900, margin: "6px 0" }}>30</div>
                  <div style={{ fontSize: 14, fontWeight: 800 }}>FOMC ★</div>
                </div>
              </VoSyncedReveal>
            </div>

            <VoSyncedReveal triggerMs={7200} durationFrames={14} curve="expoOut">
              <div
                style={{
                  ...tileRose,
                  padding: "20px 22px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  transform: `translateY(${sweepRecoil.y}px) scale(${sweepRecoil.scale})`,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <AlertTriangle size={24} color="#B91C1C" strokeWidth={2.5} />
                  <span style={{ fontSize: 20, fontWeight: 900, color: "#991B1B" }}>
                    Stop loss gampang tersapu mendadak!
                  </span>
                </div>
                <div style={{ padding: "7px 14px", borderRadius: 999, background: "#FAC0C5", color: "#991B1B", fontSize: 14, fontWeight: 900 }}>
                  HATI-HATI
                </div>
              </div>
            </VoSyncedReveal>
          </div>
        </VoSyncedReveal>
      </div>
    </CameraRig>
  );
};

// ==============================================================================
// SCENE 2 (11600ms - 16600ms): Depth Drain Ladder (-72% Liquidity)
// ==============================================================================
export const D27B: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 11600 }) => {
  const frame = useCurrentFrame();
  const normBar = momentumStep(frame, 8, 65, "whipInOut");
  const thinBar = momentumStep(frame, 20, 85, "snapInOut");

  return (
    <CameraRig
      drift={0.12}
      continuousPush={0.014}
      keyframes={[
        { frame: 0, zoom: 1.0, x: 0, y: 0, curve: "snapInOut" },
        { frame: 95, zoom: 1.08, x: 0, y: -10, curve: "whipInOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <VoSyncedReveal triggerMs={11680} sceneStartMs={sceneStartMs} durationFrames={15} direction="scale" curve="expoOut" floatAmp={2}>
          <div style={{ ...crystalShell, padding: 28, display: "flex", flexDirection: "column", gap: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 17, fontWeight: 900, color: "#334155", letterSpacing: "0.05em" }}>
                KEDALAMAN ORDERBOOK
              </span>
              <span style={{ padding: "7px 14px", borderRadius: 999, background: "#FAC0C5", color: "#991B1B", fontSize: 15, fontWeight: 900 }}>
                SISA ~28%
              </span>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "0.85fr 1.15fr", gap: 18 }}>
              <VoSyncedReveal triggerMs={12360} sceneStartMs={sceneStartMs} durationFrames={14} direction="up" curve="expoOut">
                <div style={{ ...tileRose, padding: "26px 18px", textAlign: "center", display: "flex", flexDirection: "column", justifyContent: "center" }}>
                  <div style={{ fontSize: 14, fontWeight: 800, color: "#B91C1C" }}>LIKUIDITAS</div>
                  <div style={{ fontSize: 54, fontWeight: 900, color: "#B91C1C", margin: "8px 0" }}>
                    -{Math.round(thinBar * 72)}%
                  </div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: "#5E7266" }}>Volume Libur</div>
                </div>
              </VoSyncedReveal>

              <div style={{ ...tileNeutral, padding: "24px 20px", display: "flex", flexDirection: "column", justifyContent: "center", gap: 18 }}>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 800, color: "#0F6C3A", marginBottom: 8 }}>Order Normal (100%)</div>
                  <div style={{ height: 14, borderRadius: 999, background: "rgba(17,45,32,0.10)", overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${Math.max(4, normBar * 100)}%`, borderRadius: 999, background: "#15803D" }} />
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: 16, fontWeight: 800, color: "#B91C1C", marginBottom: 8 }}>Akhir Tahun (28%)</div>
                  <div style={{ height: 14, borderRadius: 999, background: "rgba(185,28,28,0.12)", overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${Math.max(4, thinBar * 28)}%`, borderRadius: 999, background: "#DC2626" }} />
                  </div>
                </div>
              </div>
            </div>

            <VoSyncedReveal triggerMs={13860} sceneStartMs={sceneStartMs} durationFrames={14} curve="expoOut">
              <div style={{ ...crystalWell, padding: "16px 20px", textAlign: "center", fontSize: 19, fontWeight: 800, color: "#111815" }}>
                Agenda apa saja yang diam-diam mengintai Senin–Tahun Baru?
              </div>
            </VoSyncedReveal>
          </div>
        </VoSyncedReveal>
      </div>
    </CameraRig>
  );
};

// ==============================================================================
// SCENE 3 (16600ms - 20700ms): 3-Catalyst Contrast (Mitos vs Fakta AS)
// ==============================================================================
export const D27C: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 16600 }) => {
  return (
    <CameraRig
      drift={0.12}
      continuousPush={0.014}
      keyframes={[
        { frame: 0, zoom: 1.0, x: 0, y: 0, curve: "snapInOut" },
        { frame: 95, zoom: 1.08, x: 0, y: -10, curve: "whipInOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <VoSyncedReveal triggerMs={16740} sceneStartMs={sceneStartMs} durationFrames={15} direction="scale" curve="expoOut" floatAmp={2}>
          <div style={{ ...crystalShell, padding: 26, display: "flex", flexDirection: "column", gap: 18 }}>
            <div style={{ ...crystalWell, padding: "16px 22px", display: "flex", justifyContent: "space-between", alignItems: "center", opacity: 0.78 }}>
              <span style={{ fontSize: 20, fontWeight: 800, color: "#64748B", textDecoration: "line-through" }}>
                Mitos: Pasar Tutup Sepi Sampai Januari
              </span>
              <span style={{ fontSize: 22, fontWeight: 900, color: "#DC2626" }}>✕</span>
            </div>

            <VoSyncedReveal triggerMs={18260} sceneStartMs={sceneStartMs} durationFrames={14} direction="up" curve="expoOut">
              <div style={{ ...tileEmerald, padding: "22px 24px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 26, fontWeight: 900 }}>Fakta: 3 Penggerak Aktif AS!</span>
                <div style={{ padding: "7px 14px", borderRadius: 999, background: "rgba(255,255,255,0.22)", fontSize: 15, fontWeight: 900 }}>
                  VOLATIL
                </div>
              </div>
            </VoSyncedReveal>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <VoSyncedReveal triggerMs={19340} sceneStartMs={sceneStartMs} durationFrames={13} direction="up" curve="expoOut">
                <div style={{ ...tileNeutral, padding: "20px 18px", textAlign: "center" }}>
                  <div style={{ fontSize: 14, fontWeight: 800, color: "#5E7266" }}>LELANG OBLIGASI</div>
                  <div style={{ fontSize: 24, fontWeight: 900, color: "#111815", marginTop: 6 }}>Senin &amp; Selasa</div>
                </div>
              </VoSyncedReveal>

              <VoSyncedReveal triggerMs={19860} sceneStartMs={sceneStartMs} durationFrames={13} direction="up" curve="expoOut">
                <div style={{ ...tileRose, padding: "20px 18px", textAlign: "center" }}>
                  <div style={{ fontSize: 14, fontWeight: 800, color: "#B91C1C" }}>NOTULEN FOMC</div>
                  <div style={{ fontSize: 24, fontWeight: 900, color: "#B91C1C", marginTop: 6 }}>Rabu Malam</div>
                </div>
              </VoSyncedReveal>
            </div>
          </div>
        </VoSyncedReveal>
      </div>
    </CameraRig>
  );
};

// ==============================================================================
// SCENE 4 (20700ms - 37600ms): Sequential Sen-Rab Cards (London -> Lelang -> FOMC)
// ==============================================================================
export const D27D: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 20700 }) => {
  const frame = useCurrentFrame();
  const fomcActive = frame >= 370;

  return (
    <CameraRig
      drift={0.13}
      continuousPush={0.014}
      keyframes={[
        { frame: 0, zoom: 1.0, x: 0, y: 0, curve: "snapInOut" },
        { frame: 220, zoom: 1.07, x: 0, y: -12, curve: "snapInOut" },
        { frame: 440, zoom: 1.12, x: 0, y: -22, curve: "whipInOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <VoSyncedReveal triggerMs={20820} sceneStartMs={sceneStartMs} durationFrames={15} direction="scale" curve="expoOut" floatAmp={2}>
          <div style={{ ...crystalShell, padding: 26, display: "flex", flexDirection: "column", gap: 18 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <Calendar size={22} color="#0F6C3A" strokeWidth={2.5} />
              <span style={{ fontSize: 17, fontWeight: 900, color: "#334155", letterSpacing: "0.05em" }}>
                RANGKAIAN AGENDA KUNCI
              </span>
            </div>

            <VoSyncedReveal triggerMs={21760} sceneStartMs={sceneStartMs} durationFrames={14} direction="up" curve="expoOut">
              <div style={{ ...tileNeutral, padding: "20px 22px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 800, color: "#5E7266" }}>SENIN 28 DES</div>
                  <div style={{ fontSize: 23, fontWeight: 900, color: "#111815", marginTop: 2 }}>London Libur Boxing Day</div>
                </div>
                <div style={{ padding: "7px 14px", borderRadius: 999, background: "#E2E8F0", color: "#334155", fontSize: 14, fontWeight: 900 }}>
                  EROPA SEPI
                </div>
              </div>
            </VoSyncedReveal>

            <VoSyncedReveal triggerMs={28280} sceneStartMs={sceneStartMs} durationFrames={14} direction="up" curve="expoOut">
              <div style={{ ...tileNeutral, padding: "20px 22px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 800, color: "#5E7266" }}>SENIN – SELASA</div>
                  <div style={{ fontSize: 23, fontWeight: 900, color: "#111815", marginTop: 2 }}>Lelang Obligasi AS (2Y/5Y/7Y)</div>
                </div>
                <div style={{ padding: "7px 14px", borderRadius: 999, background: "#DCFCE7", color: "#0F6C3A", fontSize: 14, fontWeight: 900 }}>
                  YIELD MOVE
                </div>
              </div>
            </VoSyncedReveal>

            <VoSyncedReveal triggerMs={33100} sceneStartMs={sceneStartMs} durationFrames={15} direction="up" curve="expoOut">
              <div
                style={{
                  ...tileEmerald,
                  padding: "22px 24px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  transform: fomcActive ? "scale(1.025)" : "scale(1)",
                }}
              >
                <div>
                  <div style={{ fontSize: 14, fontWeight: 800, opacity: 0.9 }}>RABU MALAM • 30 DES</div>
                  <div style={{ fontSize: 25, fontWeight: 900, marginTop: 2 }}>Notulen Rapat The Fed</div>
                </div>
                <div style={{ padding: "8px 16px", borderRadius: 999, background: "rgba(255,255,255,0.22)", fontSize: 15, fontWeight: 900 }}>
                  KLIMAKS ★
                </div>
              </div>
            </VoSyncedReveal>
          </div>
        </VoSyncedReveal>
      </div>
    </CameraRig>
  );
};

// ==============================================================================
// SCENE 5 (37600ms - 43200ms): 19-Candle Whipsaw (FOMC Thin Volume Spike)
// ==============================================================================
export const D27E: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 37600 }) => {
  return (
    <CameraRig
      drift={0.12}
      continuousPush={0.014}
      keyframes={[
        { frame: 0, zoom: 1.0, x: 0, y: 0, curve: "snapInOut" },
        { frame: 100, zoom: 1.09, x: -12, y: -10, curve: "snapInOut" },
        { frame: 165, zoom: 1.13, x: 10, y: -16, curve: "whipInOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <VoSyncedReveal triggerMs={37680} sceneStartMs={sceneStartMs} durationFrames={15} direction="scale" curve="expoOut" floatAmp={2}>
          <div style={{ ...crystalShell, padding: 26, display: "flex", flexDirection: "column", gap: 18 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <Flame size={24} color="#DC2626" strokeWidth={2.5} />
                <span style={{ fontSize: 18, fontWeight: 900, color: "#111815" }}>EFEK VOLUME TIPIS + FOMC</span>
              </div>
              <span style={{ padding: "7px 14px", borderRadius: 999, background: "#FAC0C5", color: "#991B1B", fontSize: 14, fontWeight: 900 }}>
                WHIPSAW SPIKE
              </span>
            </div>

            <div style={{ ...crystalWell, padding: "14px 12px" }}>
              <OhlcStaggerChart
                candles={FOMC_WHIPSAW_CANDLES}
                startFrame={8}
                burstFrames={105}
                minP={64}
                maxP={150}
                zone={{ top: 112, bottom: 92, fill: "rgba(21, 128, 61, 0.12)" }}
                levels={[
                  { p: 132, l: "SWEEP ↑", c: "#DC2626", tc: "#991B1B", bg: "#FEE2E2", pill: true },
                  { p: 78, l: "SWEEP ↓", c: "#15803D", tc: "#0E5A31", bg: "#DCFCE7", pill: true },
                ]}
                markerDot={{ idx: 12, triggerFrame: 80, color: "#DC2626" }}
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <VoSyncedReveal triggerMs={39440} sceneStartMs={sceneStartMs} durationFrames={13} curve="expoOut">
                <div style={{ ...tileNeutral, padding: "14px 16px", textAlign: "center", fontSize: 17, fontWeight: 800, color: "#334155" }}>
                  Pra-Rilis: Sepi Tipis
                </div>
              </VoSyncedReveal>

              <VoSyncedReveal triggerMs={41060} sceneStartMs={sceneStartMs} durationFrames={13} curve="expoOut">
                <div style={{ ...tileRose, padding: "14px 16px", textAlign: "center", fontSize: 17, fontWeight: 900, color: "#B91C1C" }}>
                  Saat FOMC: Lonjakan Tajam
                </div>
              </VoSyncedReveal>
            </div>
          </div>
        </VoSyncedReveal>
      </div>
    </CameraRig>
  );
};

// ==============================================================================
// SCENE 6 (43200ms - 46100ms): XAU vs DXY Volatility Impact
// ==============================================================================
export const D27F: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 43200 }) => {
  const frame = useCurrentFrame();
  const drawProg = momentumStep(frame, 6, 56, "whipInOut");

  return (
    <CameraRig
      drift={0.12}
      continuousPush={0.014}
      keyframes={[
        { frame: 0, zoom: 1.0, x: 0, y: 0, curve: "snapInOut" },
        { frame: 85, zoom: 1.09, x: 0, y: -12, curve: "whipInOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <VoSyncedReveal triggerMs={43200} sceneStartMs={sceneStartMs} durationFrames={14} direction="scale" curve="expoOut" floatAmp={2}>
          <div style={{ ...crystalShell, padding: 26, display: "flex", flexDirection: "column", gap: 18 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
              <div style={{ ...tileMint, padding: "22px 18px", textAlign: "center", display: "flex", flexDirection: "column", gap: 12 }}>
                <div style={{ fontSize: 14, fontWeight: 800, color: "#0F6C3A" }}>XAU/USD</div>
                <div style={{ fontSize: 34, fontWeight: 900, color: "#111815" }}>EMAS</div>
                <svg width="260" height="86" viewBox="0 0 260 86" style={{ width: "100%", height: "auto" }}>
                  <path
                    d="M 10 66 L 52 54 L 84 62 L 122 24 L 160 44 L 200 18 L 248 32"
                    fill="none"
                    stroke="#15803D"
                    strokeWidth={6}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray={380}
                    strokeDashoffset={380 * (1 - drawProg)}
                  />
                </svg>
                <div style={{ padding: "8px 12px", borderRadius: 12, background: "#0E6937", color: "#FFFFFF", fontSize: 14, fontWeight: 900 }}>
                  SENSITIF YIELD
                </div>
              </div>

              <div style={{ ...tileRose, padding: "22px 18px", textAlign: "center", display: "flex", flexDirection: "column", gap: 12 }}>
                <div style={{ fontSize: 14, fontWeight: 800, color: "#B91C1C" }}>US DOLLAR</div>
                <div style={{ fontSize: 34, fontWeight: 900, color: "#B91C1C" }}>DXY</div>
                <svg width="260" height="86" viewBox="0 0 260 86" style={{ width: "100%", height: "auto" }}>
                  <path
                    d="M 10 26 L 52 40 L 90 22 L 128 60 L 166 36 L 206 54 L 248 26"
                    fill="none"
                    stroke="#DC2626"
                    strokeWidth={6}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray={380}
                    strokeDashoffset={380 * (1 - drawProg)}
                  />
                </svg>
                <div style={{ padding: "8px 12px", borderRadius: 12, background: "#DC2626", color: "#FFFFFF", fontSize: 14, fontWeight: 900 }}>
                  ARAH FOMC
                </div>
              </div>
            </div>

            <div style={{ ...crystalWell, padding: "16px 20px", textAlign: "center", fontSize: 19, fontWeight: 800, color: "#111815" }}>
              Atur lot &amp; jaga jarak stop loss di Rabu malam!
            </div>
          </div>
        </VoSyncedReveal>
      </div>
    </CameraRig>
  );
};

// ==============================================================================
// SCENE 7 (46100ms - 50967ms): CTA Permanen iPhone 9:19.5 (@dupoinjkt2)
// ==============================================================================
export const D27G: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 46100 }) => {
  const frame = useCurrentFrame();
  const isClicked = frame >= 46;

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
        <VoSyncedReveal triggerMs={46146} sceneStartMs={sceneStartMs} durationFrames={16} direction="scale" curve="expoOut" floatAmp={2}>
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
                  <div style={{ fontSize: 24, fontWeight: 900, marginTop: 2 }}>Kalender Pekan Ini</div>
                </div>
                <div style={{ padding: "7px 14px", borderRadius: 999, background: "rgba(255,255,255,0.22)", fontSize: 15, fontWeight: 900 }}>
                  28–31 DES
                </div>
              </div>

              <div style={{ ...tileNeutral, padding: "20px 22px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 800, color: "#5E7266" }}>SENIN 28 DES</div>
                  <div style={{ fontSize: 22, fontWeight: 900, color: "#111815" }}>London Libur • Lelang AS</div>
                </div>
                <div style={{ padding: "7px 14px", borderRadius: 999, background: "#E2E8F0", color: "#334155", fontSize: 14, fontWeight: 900 }}>TIPIS</div>
              </div>

              <div style={{ ...tileMint, padding: "20px 22px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 800, color: "#0F6C3A" }}>RABU 30 DES</div>
                  <div style={{ fontSize: 23, fontWeight: 900, color: "#111815" }}>Risalah Rapat FOMC</div>
                </div>
                <div style={{ padding: "7px 16px", borderRadius: 999, background: "#DCFCE7", color: "#0F6C3A", fontSize: 15, fontWeight: 900 }}>HIGH</div>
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
                startFrame={12}
                clickFrame={46}
                arcOffset={45}
              />
            </div>
          </div>
        </VoSyncedReveal>
      </div>
    </CameraRig>
  );
};
