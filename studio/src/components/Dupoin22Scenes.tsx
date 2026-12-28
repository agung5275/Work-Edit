import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import {
  AlertTriangle,
  BarChart2,
  Flame,
  Lock,
  ShieldAlert,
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

const tileSlate: React.CSSProperties = {
  background: "linear-gradient(145deg, #10241B 0%, #173327 100%)",
  borderRadius: 24,
  border: "1.5px solid rgba(110, 231, 183, 0.28)",
  boxShadow: "0 18px 40px rgba(10, 30, 20, 0.24), inset 0 1.5px 2px rgba(255,255,255,0.16)",
  color: "#F8FAFC",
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

/**
 * Dynamic story-synced OHLC candlestick chart.
 * Candles start at 0, grow via staggered momentum, and highlight specific beats.
 */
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

const XAU_M15_CANDLES: readonly OhlcTuple[] = [
  [3652, 3655, 3645, 3647],
  [3647, 3650, 3641, 3643],
  [3643, 3646, 3636, 3638],
  [3638, 3644, 3636, 3642],
  [3642, 3645, 3638, 3640],
  [3640, 3643, 3633, 3634],
  [3634, 3639, 3632, 3637],
  [3637, 3650, 3636, 3647],
  [3647, 3652, 3641, 3642],
  [3642, 3644, 3631, 3633],
  [3633, 3637, 3629, 3635],
  [3635, 3638, 3627, 3629],
  [3629, 3634, 3626, 3628],
  [3628, 3630, 3618, 3620],
  [3620, 3626, 3618, 3623],
  [3623, 3625, 3612, 3614],
  [3614, 3619, 3610, 3617],
  [3617, 3618, 3608, 3611],
];

// ==============================================================================
// SCENE 1 (0ms - 12467ms): Tanker Iran Diserang -> Emas Tertekan <$3.620 + Risk Dial
// ==============================================================================
export const D22A: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // VO Sync: "tertekan di bawah 3620" -> 4460ms..6980ms (f=134..209)
  const dropProg = interpolate(frame, [130, 185], [0, 1], {
    easing: easeCurve("expoOut"),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const livePrice = Math.round(3650 - 30 * dropProg);

  // Speedometer needle sweeps 0 -> 88% right on "tertekan... 3620" (f=130..195)
  const needleProg = interpolate(frame, [128, 195], [0, 0.88], {
    easing: easeCurve("expoOut"),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const needleAngle = -Math.PI + needleProg * Math.PI;
  const nx = 160 + 96 * Math.cos(needleAngle);
  const ny = 175 + 96 * Math.sin(needleAngle);

  // Impact recoil right at "kejebak" (12000ms = f360)
  const trapRecoil = impactRecoil(frame, 345, fps, 14);

  return (
    <CameraRig
      drift={0.14}
      continuousPush={0.014}
      autoMotionBlur={0.35}
      keyframes={[
        { frame: 0, zoom: 1.0, x: 0, y: 0, curve: "expoOut" },
        { frame: 130, zoom: 1.02, x: -6, y: 4, curve: "expoOut" },
        { frame: 320, zoom: 1.045, x: 6, y: -4, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={1}>
          <div style={{ ...crystalShell, padding: 34, display: "flex", flexDirection: "column", gap: 24 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontSize: 18, fontWeight: 900, letterSpacing: 1.2, color: "#0F6C3A" }}>
                  KONFLIK TELUK PERSIA • PAGI INI
                </div>
                <div style={{ fontSize: 34, fontWeight: 900, color: "#111815", marginTop: 4 }}>
                  Tanker Iran Diserang
                </div>
              </div>
              <VoSyncedReveal triggerMs={3660} sceneStartMs={0} durationFrames={14} curve="expoOut" floatAmp={2}>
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
                  XAU &lt;$3.620
                </div>
              </VoSyncedReveal>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1.12fr 1fr", gap: 20, alignItems: "stretch" }}>
              <VoSyncedReveal triggerMs={3220} sceneStartMs={0} durationFrames={16} curve="expoOut" floatAmp={2}>
                <div
                  style={{
                    ...tileRose,
                    padding: "28px 24px",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    gap: 12,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 18, fontWeight: 800, color: "#B91C1C" }}>
                    <TrendingDown size={22} /> REAKSI EMAS
                  </div>
                  <div style={{ fontSize: 64, fontWeight: 900, color: "#111815", lineHeight: 1 }}>
                    ${livePrice.toLocaleString("id-ID")}
                    <span style={{ color: "#DC2626" }}>↓</span>
                  </div>
                  <div style={{ fontSize: 20, fontWeight: 700, color: "#991B1B", lineHeight: 1.3 }}>
                    Posisi beli hari ini berisiko langsung kejebak!
                  </div>
                </div>
              </VoSyncedReveal>

              <VoSyncedReveal triggerMs={4460} sceneStartMs={0} durationFrames={16} curve="expoOut" floatAmp={2}>
                <div
                  style={{
                    ...tileNeutral,
                    padding: "22px 16px",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                  }}
                >
                  <svg width={320} height={205} viewBox="0 0 320 205" style={{ width: "100%", height: "auto" }}>
                    <path d="M 38 175 A 122 122 0 0 1 282 175" fill="none" stroke="rgba(15,23,42,0.09)" strokeWidth={28} strokeLinecap="round" />
                    <path
                      d="M 38 175 A 122 122 0 0 1 282 175"
                      fill="none"
                      stroke="#DC2626"
                      strokeWidth={28}
                      strokeLinecap="round"
                      strokeDasharray={`${383 * needleProg} 383`}
                    />
                    <line x1={160} y1={175} x2={nx} y2={ny} stroke="#111815" strokeWidth={7} strokeLinecap="round" />
                    <circle cx={160} cy={175} r={13} fill="#15803D" />
                  </svg>
                  <div style={{ fontSize: 20, fontWeight: 900, color: "#B91C1C" }}>
                    RISK: {Math.round(needleProg * 100)}% HIGH
                  </div>
                </div>
              </VoSyncedReveal>
            </div>

            <VoSyncedReveal triggerMs={9800} sceneStartMs={0} durationFrames={14} curve="expoOut" floatAmp={2}>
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
                <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 23, fontWeight: 900 }}>
                  <ShieldAlert size={26} /> Minyak Tegang ≠ Emas Terbang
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
                  KEJEBAK!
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
// SCENE 2 (12467ms - 16933ms): Big Question — Minyak Panas vs Emas Uji $3.600
// ==============================================================================
export const D22B: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 12467 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Dynamic sparkline draw with realistic bounce pullback ("emas turun mendekati 3600" = 14640ms..16440ms -> local f=65..119)
  const sparkDraw = interpolate(frame, [52, 112], [0, 1], {
    easing: easeCurve("expoOut"),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <CameraRig
      drift={0.14}
      continuousPush={0.014}
      keyframes={[
        { frame: 0, zoom: 1.0, x: 0, y: 0, curve: "expoOut" },
        { frame: 70, zoom: 1.035, x: 8, y: -4, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <div style={{ perspective: 1100, display: "flex", flexDirection: "column", gap: 22 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22 }}>
            <VoSyncedReveal triggerMs={12580} sceneStartMs={sceneStartMs} durationFrames={14} direction="left" curve="expoOut" floatAmp={2}>
              <div
                style={{
                  ...tileRose,
                  padding: "28px 24px",
                  transform: "rotateY(6deg)",
                  display: "flex",
                  flexDirection: "column",
                  gap: 14,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 17, fontWeight: 900, color: "#B91C1C" }}>
                  <Flame size={20} /> PASOKAN MINYAK
                </div>
                <div style={{ fontSize: 44, fontWeight: 900, color: "#B91C1C", lineHeight: 1 }}>PANAS ↑</div>
                <div style={{ ...crystalWell, padding: 14, display: "flex", alignItems: "flex-end", gap: 10, height: 120 }}>
                  {[0.44, 0.65, 0.82, 0.96].map((hRatio, idx) => {
                    const g = graphStagger(frame, 26, 42, idx, 4, fps, "expoOut", STYLE_THEME.springs.pop);
                    return (
                      <div
                        key={idx}
                        style={{
                          flex: 1,
                          height: `${hRatio * g * 100}%`,
                          background: idx === 3 ? "#DC2626" : "#F87171",
                          borderRadius: 6,
                        }}
                      />
                    );
                  })}
                </div>
                <div style={{ fontSize: 18, fontWeight: 800, color: "#991B1B" }}>Tensi Teluk Persia</div>
              </div>
            </VoSyncedReveal>

            <VoSyncedReveal triggerMs={14640} sceneStartMs={sceneStartMs} durationFrames={14} direction="right" curve="expoOut" floatAmp={2}>
              <div
                style={{
                  ...tileNeutral,
                  padding: "28px 24px",
                  transform: "rotateY(-6deg)",
                  display: "flex",
                  flexDirection: "column",
                  gap: 14,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 17, fontWeight: 900, color: "#5E7266" }}>
                  <TrendingDown size={20} color="#DC2626" /> EMAS SPOT
                </div>
                <div style={{ fontSize: 44, fontWeight: 900, color: "#111815", lineHeight: 1 }}>$3.600?</div>
                <div style={{ ...crystalWell, padding: 12, height: 120, display: "flex", alignItems: "center" }}>
                  <svg width="260" height="95" viewBox="0 0 260 95" style={{ width: "100%", height: "auto" }}>
                    <polyline
                      points="8,18 60,30 105,22 155,54 195,46 248,82"
                      fill="none"
                      stroke="#DC2626"
                      strokeWidth={6}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray={320}
                      strokeDashoffset={320 * (1 - sparkDraw)}
                    />
                    {sparkDraw > 0.9 && <circle cx={248} cy={82} r={8} fill="#DC2626" />}
                  </svg>
                </div>
                <div style={{ fontSize: 18, fontWeight: 800, color: "#5E7266" }}>Uji Psikologis Turun</div>
              </div>
            </VoSyncedReveal>
          </div>

          <VoSyncedReveal triggerMs={15260} sceneStartMs={sceneStartMs} durationFrames={14} curve="expoOut" floatAmp={2}>
            <div style={{ ...tileNeutral, padding: "22px 26px", textAlign: "center", fontSize: 24, fontWeight: 900, color: "#111815" }}>
              Kok ketegangan minyak justru menekan harga emas?
            </div>
          </VoSyncedReveal>
        </div>
      </div>
    </CameraRig>
  );
};

// ==============================================================================
// SCENE 3 (16933ms - 21533ms): Ekspektasi Normal -> Konflik Borong Safe Haven
// ==============================================================================
export const D22C: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 16933 }) => {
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
        <div style={{ ...crystalShell, padding: 34, display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontSize: 18, fontWeight: 900, letterSpacing: 1.2, color: "#0F6C3A" }}>
              EKSPEKTASI UMUM TREDER
            </div>
            <VoSyncedReveal triggerMs={20620} sceneStartMs={sceneStartMs} durationFrames={12} curve="expoOut">
              <div style={{ padding: "8px 18px", borderRadius: 999, background: "#FEE2E2", color: "#DC2626", fontSize: 18, fontWeight: 900 }}>
                PATAH HARI INI
              </div>
            </VoSyncedReveal>
          </div>

          <VoSyncedReveal triggerMs={18080} sceneStartMs={sceneStartMs} durationFrames={14} direction="left" curve="expoOut" floatAmp={2}>
            <div style={{ ...tileMint, padding: "26px 28px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontSize: 16, fontWeight: 800, color: "#0F6C3A" }}>POLA NORMAL TIMUR TENGAH</div>
                <div style={{ fontSize: 28, fontWeight: 900, color: "#111815", marginTop: 4 }}>
                  Konflik → Borong Safe Haven
                </div>
              </div>
              <div style={{ padding: "10px 22px", borderRadius: 999, background: "#15803D", color: "#FFFFFF", fontSize: 20, fontWeight: 900 }}>
                BUY XAU
              </div>
            </div>
          </VoSyncedReveal>

          <VoSyncedReveal triggerMs={19740} sceneStartMs={sceneStartMs} durationFrames={14} curve="expoOut" floatAmp={2}>
            <div
              style={{
                ...crystalWell,
                padding: "22px 26px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                opacity: 0.72,
              }}
            >
              <span style={{ fontSize: 24, fontWeight: 800, textDecoration: "line-through", color: "#334155" }}>
                Asumsi: Emas langsung reli ke atas
              </span>
              <span style={{ padding: "6px 16px", borderRadius: 999, background: "#FEE2E2", color: "#DC2626", fontSize: 18, fontWeight: 900 }}>
                ✕ GAGAL
              </span>
            </div>
          </VoSyncedReveal>

          <VoSyncedReveal triggerMs={20860} sceneStartMs={sceneStartMs} durationFrames={12} curve="expoOut" floatAmp={2}>
            <div style={{ ...tileRose, padding: "22px 26px", textAlign: "center", fontSize: 22, fontWeight: 900, color: "#B91C1C" }}>
              Hari Ini: Efek Biaya Energi Membalikkan Arah!
            </div>
          </VoSyncedReveal>
        </div>
      </div>
    </CameraRig>
  );
};

// ==============================================================================
// SCENE 4 (21533ms - 35733ms): Domino Energi -> Inflasi -> The Fed Ketat -> Emas 0%
// ==============================================================================
export const D22D: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 21533 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // VO-locked starts:
  // "biaya energi... naik" -> 25420ms (local f=117)
  // "memicu inflasi lagi" -> 27120ms (local f=168)
  // "The Fed bakal menjaga suku bunga tetap ketat" -> 30300ms (local f=263)
  const energyFill = interpolate(frame, [117, 165], [0, 0.84], { easing: easeCurve("expoOut"), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const inflasiFill = interpolate(frame, [168, 218], [0, 0.78], { easing: easeCurve("expoOut"), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const fedFill = interpolate(frame, [263, 325], [0, 0.92], { easing: easeCurve("expoOut"), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const burdenRecoil = impactRecoil(frame, 404, fps, 14); // 35000ms "terbebani"

  return (
    <CameraRig
      drift={0.14}
      continuousPush={0.015}
      keyframes={[
        { frame: 0, zoom: 1.0, x: 0, y: 0, curve: "expoOut" },
        { frame: 170, zoom: 1.025, x: -6, y: 0, curve: "expoOut" },
        { frame: 340, zoom: 1.045, x: 6, y: -4, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <div style={{ ...crystalShell, padding: 34, display: "flex", flexDirection: "column", gap: 22 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontSize: 18, fontWeight: 900, letterSpacing: 1.2, color: "#0F6C3A" }}>
              DOMINO PASOKAN TELUK PERSIA
            </div>
            <VoSyncedReveal triggerMs={22860} sceneStartMs={sceneStartMs} durationFrames={12} curve="expoOut">
              <div style={{ padding: "8px 18px", borderRadius: 999, background: "#FEE2E2", color: "#B91C1C", fontSize: 18, fontWeight: 900 }}>
                FAKTA PASAR
              </div>
            </VoSyncedReveal>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 18 }}>
            <VoSyncedReveal triggerMs={25160} sceneStartMs={sceneStartMs} durationFrames={14} curve="expoOut" floatAmp={2}>
              <div style={{ ...tileRose, padding: "22px 14px", display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
                <div style={{ fontSize: 17, fontWeight: 900, color: "#B91C1C" }}>ENERGI</div>
                <div style={{ width: 44, height: 190, background: "#FECDD3", borderRadius: 12, padding: 5, display: "flex", alignItems: "flex-end" }}>
                  <div style={{ width: "100%", height: `${energyFill * 100}%`, background: "#DC2626", borderRadius: 8 }} />
                </div>
                <div style={{ fontSize: 22, fontWeight: 900, color: "#111815" }}>NAIK ↑</div>
              </div>
            </VoSyncedReveal>

            <VoSyncedReveal triggerMs={27120} sceneStartMs={sceneStartMs} durationFrames={14} curve="expoOut" floatAmp={2}>
              <div style={{ ...tileRose, padding: "22px 14px", display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
                <div style={{ fontSize: 17, fontWeight: 900, color: "#B91C1C" }}>INFLASI</div>
                <div style={{ width: 44, height: 190, background: "#FECDD3", borderRadius: 12, padding: 5, display: "flex", alignItems: "flex-end" }}>
                  <div style={{ width: "100%", height: `${inflasiFill * 100}%`, background: "#DC2626", borderRadius: 8 }} />
                </div>
                <div style={{ fontSize: 22, fontWeight: 900, color: "#111815" }}>PANAS ↑</div>
              </div>
            </VoSyncedReveal>

            <VoSyncedReveal triggerMs={30300} sceneStartMs={sceneStartMs} durationFrames={14} curve="expoOut" floatAmp={2}>
              <div style={{ ...tileSlate, padding: "22px 14px", display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
                <div style={{ fontSize: 17, fontWeight: 900, color: "#6EE7B7" }}>THE FED</div>
                <div style={{ width: 44, height: 190, background: "rgba(255,255,255,0.14)", borderRadius: 12, padding: 5, display: "flex", alignItems: "flex-end" }}>
                  <div style={{ width: "100%", height: `${fedFill * 100}%`, background: "#34D399", borderRadius: 8 }} />
                </div>
                <div style={{ fontSize: 22, fontWeight: 900, color: "#FFFFFF", display: "flex", alignItems: "center", gap: 6 }}>
                  KETAT <Lock size={18} />
                </div>
              </div>
            </VoSyncedReveal>
          </div>

          <VoSyncedReveal triggerMs={33300} sceneStartMs={sceneStartMs} durationFrames={14} curve="expoOut" floatAmp={2}>
            <div
              style={{
                ...tileNeutral,
                padding: "22px 26px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                transform: `scale(${burdenRecoil.scale})`,
              }}
            >
              <div style={{ fontSize: 23, fontWeight: 900, color: "#111815" }}>Emas Tanpa Bunga (0% Yield)</div>
              <div style={{ padding: "8px 20px", borderRadius: 999, background: "#FEE2E2", color: "#B91C1C", fontSize: 20, fontWeight: 900 }}>
                TERBEBANI ↓
              </div>
            </div>
          </VoSyncedReveal>
        </div>
      </div>
    </CameraRig>
  );
};

// ==============================================================================
// SCENE 5 (35733ms - 39800ms): Data Kosong + Sideways + 18-Candle Dynamic XAU/USD
// ==============================================================================
export const D22E: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 35733 }) => {
  return (
    <CameraRig
      drift={0.12}
      continuousPush={0.015}
      keyframes={[
        { frame: 0, zoom: 1.0, x: 0, y: 0, curve: "expoOut" },
        { frame: 95, zoom: 1.035, x: 8, y: -4, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <div style={{ ...crystalShell, padding: 32, display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <BarChart2 size={24} color="#0F6C3A" />
              <span style={{ fontSize: 18, fontWeight: 900, color: "#0F6C3A", letterSpacing: 1 }}>
                XAU/USD • SESI ASIA 28 DES
              </span>
            </div>
            <VoSyncedReveal triggerMs={36500} sceneStartMs={sceneStartMs} durationFrames={12} curve="expoOut">
              <div style={{ padding: "7px 16px", borderRadius: 999, background: "#E2E8F0", color: "#334155", fontSize: 17, fontWeight: 900 }}>
                DATA 00:00 • SIDEWAYS
              </div>
            </VoSyncedReveal>
          </div>

          <div style={{ ...crystalWell, padding: "12px 10px" }}>
            <OhlcStaggerChart
              candles={XAU_M15_CANDLES}
              startFrame={6}
              burstFrames={78}
              minP={3604}
              maxP={3658}
              zone={{ top: 3623, bottom: 3608, fill: "rgba(21,128,61,0.12)" }}
              levels={[
                { p: 3643.31, l: "PP 3.643", c: "#0F6C3A", tc: "#0F6C3A", bg: "#DCFCE7", pill: true },
                { p: 3620, l: "<$3.620", c: "#DC2626", tc: "#DC2626", bg: "#FEE2E2", pill: true },
                { p: 3608, l: "S3 3.608", c: "#15803D", tc: "#0E5A31", bg: "#EAFBF1", pill: true },
              ]}
              markerDot={{ idx: 13, triggerFrame: 66, color: "#DC2626" }}
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <div style={{ ...tileNeutral, padding: "16px 20px", textAlign: "center" }}>
              <div style={{ fontSize: 15, fontWeight: 800, color: "#5E7266" }}>AGENDA HARI INI</div>
              <div style={{ fontSize: 24, fontWeight: 900, color: "#111815", marginTop: 2 }}>Data Ekonomi Kosong</div>
            </div>
            <div style={{ ...tileMint, padding: "16px 20px", textAlign: "center" }}>
              <div style={{ fontSize: 15, fontWeight: 800, color: "#0F6C3A" }}>SENTIMEN PASAR</div>
              <div style={{ fontSize: 24, fontWeight: 900, color: "#0F6C3A", marginTop: 2 }}>Bergerak Menyamping</div>
            </div>
          </div>
        </div>
      </div>
    </CameraRig>
  );
};

// ==============================================================================
// SCENE 6 (39800ms - 47700ms): Peta Level Pivot 3.643 & Support Kuat 3.622 - 3.608
// ==============================================================================
export const D22F: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 39800 }) => {
  const frame = useCurrentFrame();

  // Highlight timing locked to exact VO numbers:
  // PP 3.643 -> 40480ms (local f=20..76)
  // S1/S2 3.622 -> 43760ms (local f=119..176)
  // S3 3.608 -> 45720ms (local f=178..248)
  const ppActive = frame >= 18 && frame < 115;
  const s2Active = frame >= 115 && frame < 176;
  const s3Active = frame >= 176;

  return (
    <CameraRig
      drift={0.12}
      continuousPush={0.014}
      keyframes={[
        { frame: 0, zoom: 1.0, x: 0, y: 0, curve: "expoOut" },
        { frame: 120, zoom: 1.03, x: 0, y: 8, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <div style={{ ...crystalShell, padding: 34, display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontSize: 18, fontWeight: 900, letterSpacing: 1.2, color: "#0F6C3A" }}>
              PETA LEVEL KUNCI HARI INI
            </div>
            <div style={{ padding: "8px 16px", borderRadius: 999, background: "#E2E8F0", color: "#334155", fontSize: 17, fontWeight: 900 }}>
              XAU/USD
            </div>
          </div>

          <VoSyncedReveal triggerMs={39900} sceneStartMs={sceneStartMs} durationFrames={12} curve="expoOut">
            <div style={{ ...tileRose, padding: "20px 26px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 22, fontWeight: 900, color: "#B91C1C" }}>R1 RESISTANCE</span>
              <span style={{ fontSize: 30, fontWeight: 900, color: "#111815" }}>3.650,37</span>
            </div>
          </VoSyncedReveal>

          <VoSyncedReveal triggerMs={40480} sceneStartMs={sceneStartMs} durationFrames={14} curve="expoOut">
            <div
              style={{
                ...tileNeutral,
                padding: "24px 26px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                borderLeft: "10px solid #15803D",
                border: ppActive ? "2.5px solid #15803D" : tileNeutral.border,
                transform: ppActive ? "scale(1.025)" : "scale(1)",
                transition: "transform 0.25s",
              }}
            >
              <span style={{ fontSize: 24, fontWeight: 900, color: "#0F6C3A" }}>PP PIVOT KUNCI</span>
              <span style={{ fontSize: 34, fontWeight: 900, color: "#0F6C3A" }}>3.643,31</span>
            </div>
          </VoSyncedReveal>

          <VoSyncedReveal triggerMs={43120} sceneStartMs={sceneStartMs} durationFrames={14} curve="expoOut">
            <div
              style={{
                ...tileMint,
                padding: "22px 26px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                border: s2Active ? "2.5px solid #15803D" : tileMint.border,
                transform: s2Active ? "scale(1.025)" : "scale(1)",
              }}
            >
              <span style={{ fontSize: 22, fontWeight: 900, color: "#0E5A31" }}>S1 / S2 SUPPORT</span>
              <span style={{ fontSize: 30, fontWeight: 900, color: "#111815" }}>3.629 – 3.622</span>
            </div>
          </VoSyncedReveal>

          <VoSyncedReveal triggerMs={45720} sceneStartMs={sceneStartMs} durationFrames={14} curve="expoOut">
            <div
              style={{
                ...tileEmerald,
                padding: "24px 26px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                transform: s3Active ? "scale(1.025)" : "scale(1)",
              }}
            >
              <span style={{ fontSize: 24, fontWeight: 900 }}>S3 SUPPORT KUAT</span>
              <span style={{ fontSize: 34, fontWeight: 900 }}>3.608,07</span>
            </div>
          </VoSyncedReveal>
        </div>
      </div>
    </CameraRig>
  );
};

// ==============================================================================
// SCENE 7 (47700ms - 52500ms): CTA Permanen iPhone 9:19.5 (@dupoinjkt2)
// ==============================================================================
export const D22G: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 47700 }) => {
  const frame = useCurrentFrame();

  // Cursor clicks Follow button around 1500ms into CTA ("sekarang")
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
        <VoSyncedReveal triggerMs={47700} sceneStartMs={sceneStartMs} durationFrames={16} direction="scale" curve="expoOut" floatAmp={2}>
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
              {/* iOS Status Bar + Dynamic Island */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 16, fontWeight: 800, color: "#111815" }}>
                <span>08:30</span>
                <div style={{ width: 110, height: 24, borderRadius: 999, background: "#0F172A" }} />
                <span style={{ color: "#0F6C3A" }}>5G</span>
              </div>

              <div style={{ ...tileEmerald, padding: "20px 22px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 800, opacity: 0.88 }}>@dupoinjkt2</div>
                  <div style={{ fontSize: 25, fontWeight: 900, marginTop: 2 }}>XAU/USD Asia Brief</div>
                </div>
                <div style={{ padding: "7px 14px", borderRadius: 999, background: "rgba(255,255,255,0.22)", fontSize: 16, fontWeight: 900 }}>
                  28 DES
                </div>
              </div>

              <div style={{ ...tileNeutral, padding: "20px 22px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 800, color: "#5E7266" }}>PIVOT KUNCI</div>
                  <div style={{ fontSize: 26, fontWeight: 900, color: "#111815" }}>3.643,31</div>
                </div>
                <div style={{ padding: "7px 16px", borderRadius: 999, background: "#E2E8F0", color: "#334155", fontSize: 16, fontWeight: 900 }}>PP</div>
              </div>

              <div style={{ ...tileMint, padding: "20px 22px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 800, color: "#0F6C3A" }}>SUPPORT KUAT</div>
                  <div style={{ fontSize: 26, fontWeight: 900, color: "#111815" }}>3.622 – 3.608</div>
                </div>
                <div style={{ padding: "7px 16px", borderRadius: 999, background: "#DCFCE7", color: "#0F6C3A", fontSize: 16, fontWeight: 900 }}>S2–S3</div>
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
