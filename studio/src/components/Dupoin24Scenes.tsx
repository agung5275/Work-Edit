import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import {
  AlertTriangle,
  BarChart2,
  Calendar,
  Clock,
  Flame,
  Percent,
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

// 17 tight organic candles: drop into support -> weak corrective bounce -> rejection at resistance
const XAU_BOUNCE_TRAP_CANDLES: readonly OhlcTuple[] = [
  [3648, 3651, 3640, 3642],
  [3642, 3645, 3633, 3635],
  [3635, 3638, 3628, 3630],
  [3630, 3634, 3622, 3624],
  [3624, 3627, 3616, 3618],
  [3618, 3621, 3614, 3619],
  [3619, 3625, 3617, 3624],
  [3624, 3626, 3620, 3621],
  [3621, 3629, 3619, 3628],
  [3628, 3634, 3626, 3633],
  [3633, 3636, 3629, 3630],
  [3630, 3639, 3629, 3637],
  [3637, 3644, 3635, 3642],
  [3642, 3646, 3634, 3636],
  [3636, 3639, 3627, 3629],
  [3629, 3632, 3622, 3624],
  [3624, 3626, 3617, 3619],
];

// ==============================================================================
// SCENE 1 (0ms - 12600ms): Annual Drawdown -16% Showcase (Terburuk Sejak 2013)
// ==============================================================================
export const D24A: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // "merosot lebih dari 20%" -> 2490ms..4590ms (f=75..138)
  const dropProg = interpolate(frame, [74, 134], [0, 1], {
    easing: easeCurve("expoOut"),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const pctVal = Math.round(20 * dropProg);

  // "tekanan suku bunga belum berhenti" -> 11650ms (f=350)
  const rateRecoil = impactRecoil(frame, 350, fps, 14);

  const annualBars = [
    { yr: "'23", val: 0.56, bull: true, lbl: "+13%" },
    { yr: "'24", val: 0.78, bull: true, lbl: "+27%" },
    { yr: "'25", val: 0.62, bull: true, lbl: "+19%" },
    { yr: "'26", val: 0.78, bull: false, lbl: "-20%+" },
  ];

  return (
    <CameraRig
      drift={0.14}
      continuousPush={0.014}
      autoMotionBlur={0.35}
      keyframes={[
        { frame: 0, zoom: 1.0, x: 0, y: 0, curve: "expoOut" },
        { frame: 114, zoom: 1.03, x: -6, y: 4, curve: "expoOut" },
        { frame: 320, zoom: 1.055, x: 6, y: -4, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={1}>
          <div style={{ ...crystalShell, padding: 34, display: "flex", flexDirection: "column", gap: 22 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontSize: 18, fontWeight: 900, letterSpacing: 1.2, color: "#0F6C3A" }}>
                  PERFORMA TAHUNAN EMAS
                </div>
                <div style={{ fontSize: 34, fontWeight: 900, color: "#111815", marginTop: 4 }}>
                  Terburuk Sejak 2013
                </div>
              </div>
              <VoSyncedReveal triggerMs={5790} sceneStartMs={0} durationFrames={14} curve="expoOut" floatAmp={2}>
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
                  BEARISH
                </div>
              </VoSyncedReveal>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "0.95fr 1.15fr", gap: 20, alignItems: "stretch" }}>
              <VoSyncedReveal triggerMs={2490} sceneStartMs={0} durationFrames={16} curve="expoOut" floatAmp={2}>
                <div
                  style={{
                    ...tileRose,
                    padding: "28px 22px",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    alignItems: "center",
                    gap: 10,
                    textAlign: "center",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 17, fontWeight: 900, color: "#B91C1C" }}>
                    <TrendingDown size={20} /> KOREKSI 2026
                  </div>
                  <div style={{ fontSize: 68, fontWeight: 900, color: "#DC2626", lineHeight: 1 }}>
                    -{pctVal}%+
                  </div>
                  <div style={{ fontSize: 19, fontWeight: 800, color: "#991B1B" }}>
                    13-Year Low
                  </div>
                </div>
              </VoSyncedReveal>

              <VoSyncedReveal triggerMs={4760} sceneStartMs={0} durationFrames={16} curve="expoOut" floatAmp={2}>
                <div
                  style={{
                    ...tileNeutral,
                    padding: "22px 20px",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    gap: 10,
                  }}
                >
                  <div style={{ fontSize: 16, fontWeight: 900, color: "#5E7266", letterSpacing: 0.8 }}>
                    PERBANDINGAN TAHUNAN
                  </div>
                  <div style={{ ...crystalWell, padding: "16px 14px", height: 190, display: "flex", alignItems: "flex-end", gap: 14 }}>
                    {annualBars.map((b, idx) => {
                      const g = graphStagger(frame, 130, 62, idx, annualBars.length, fps, "expoOut", STYLE_THEME.springs.pop);
                      return (
                        <div key={b.yr} style={{ flex: 1, height: "100%", display: "flex", flexDirection: "column", justifyContent: "flex-end", alignItems: "center", gap: 6 }}>
                          <span style={{ fontSize: 14, fontWeight: 900, color: b.bull ? "#0F6C3A" : "#DC2626", opacity: g }}>
                            {b.lbl}
                          </span>
                          <div
                            style={{
                              width: "100%",
                              height: `${b.val * g * 72}%`,
                              background: b.bull
                                ? "linear-gradient(180deg, #34D399 0%, #15803D 100%)"
                                : "linear-gradient(180deg, #F87171 0%, #DC2626 100%)",
                              borderRadius: 8,
                            }}
                          />
                          <span style={{ fontSize: 15, fontWeight: 800, color: "#334155" }}>{b.yr}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </VoSyncedReveal>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <VoSyncedReveal triggerMs={7700} sceneStartMs={0} durationFrames={14} direction="left" curve="expoOut" floatAmp={2}>
                <div style={{ ...tileNeutral, padding: "18px 20px", textAlign: "center", fontSize: 20, fontWeight: 900, color: "#111815" }}>
                  Ritel Berharap Terbang
                </div>
              </VoSyncedReveal>
              <VoSyncedReveal triggerMs={10500} sceneStartMs={0} durationFrames={14} direction="right" curve="expoOut" floatAmp={2}>
                <div
                  style={{
                    ...tileRose,
                    padding: "18px 20px",
                    textAlign: "center",
                    fontSize: 20,
                    fontWeight: 900,
                    color: "#B91C1C",
                    transform: `scale(${rateRecoil.scale})`,
                  }}
                >
                  Bunga Masih Ketat!
                </div>
              </VoSyncedReveal>
            </div>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

// ==============================================================================
// SCENE 2 (12600ms - 16100ms): Split Burden Stack — Kenapa Emas Terbebani?
// ==============================================================================
export const D24B: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 12600 }) => {
  const pressures = [
    { label: "1. Core PCE AS", badge: "3,4%", bg: "#FEE2E2", fg: "#B91C1C", ms: 13540 },
    { label: "2. Hike Januari", badge: "85%", bg: "#FEE2E2", fg: "#B91C1C", ms: 14060 },
    { label: "3. Risalah Fed", badge: "Rabu", bg: "#E2E8F0", fg: "#334155", ms: 14860 },
  ];

  return (
    <CameraRig
      drift={0.14}
      continuousPush={0.014}
      keyframes={[
        { frame: 0, zoom: 1.0, x: 0, y: 0, curve: "expoOut" },
        { frame: 80, zoom: 1.04, x: 8, y: -4, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <div style={{ perspective: 1100, display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ display: "grid", gridTemplateColumns: "0.9fr 1.2fr", gap: 20, alignItems: "stretch" }}>
            <VoSyncedReveal triggerMs={12760} sceneStartMs={sceneStartMs} durationFrames={14} direction="left" curve="expoOut" floatAmp={2}>
              <div
                style={{
                  ...tileEmerald,
                  padding: "30px 24px",
                  height: "100%",
                  transform: "rotateY(6deg)",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: 16,
                }}
              >
                <div style={{ fontSize: 16, fontWeight: 900, opacity: 0.85, letterSpacing: 1 }}>AKHIR TAHUN</div>
                <div>
                  <div style={{ fontSize: 54, fontWeight: 900, lineHeight: 0.98 }}>DES</div>
                  <div style={{ fontSize: 54, fontWeight: 900, lineHeight: 0.98 }}>2026</div>
                </div>
                <div
                  style={{
                    padding: "10px 14px",
                    borderRadius: 14,
                    background: "rgba(255,255,255,0.18)",
                    fontSize: 17,
                    fontWeight: 800,
                    textAlign: "center",
                  }}
                >
                  Penutup Kuartal IV
                </div>
              </div>
            </VoSyncedReveal>

            <VoSyncedReveal triggerMs={13160} sceneStartMs={sceneStartMs} durationFrames={14} direction="right" curve="expoOut" floatAmp={2}>
              <div
                style={{
                  ...crystalShell,
                  padding: "24px 22px",
                  height: "100%",
                  transform: "rotateY(-5deg)",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: 12,
                }}
              >
                <div style={{ fontSize: 16, fontWeight: 900, color: "#0F6C3A", letterSpacing: 1 }}>
                  3 TEKANAN AKTIF
                </div>
                {pressures.map((p) => (
                  <VoSyncedReveal key={p.label} triggerMs={p.ms} sceneStartMs={sceneStartMs} durationFrames={12} curve="expoOut">
                    <div style={{ ...tileNeutral, padding: "14px 18px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: 19, fontWeight: 900, color: "#111815" }}>{p.label}</span>
                      <span style={{ padding: "5px 14px", borderRadius: 999, background: p.bg, color: p.fg, fontSize: 17, fontWeight: 900 }}>
                        {p.badge}
                      </span>
                    </div>
                  </VoSyncedReveal>
                ))}
              </div>
            </VoSyncedReveal>
          </div>

          <VoSyncedReveal triggerMs={14280} sceneStartMs={sceneStartMs} durationFrames={14} curve="expoOut" floatAmp={2}>
            <div style={{ ...tileNeutral, padding: "22px 26px", textAlign: "center", fontSize: 23, fontWeight: 900, color: "#111815" }}>
              Kenapa emas gagal pulih hingga penutupan Desember?
            </div>
          </VoSyncedReveal>
        </div>
      </div>
    </CameraRig>
  );
};

// ==============================================================================
// SCENE 3 (16100ms - 21133ms): 17-Candle Bounce Trap — Memantul Tipis
// ==============================================================================
export const D24C: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 16100 }) => {
  return (
    <CameraRig
      drift={0.12}
      continuousPush={0.014}
      keyframes={[
        { frame: 0, zoom: 1.0, x: 0, y: 0, curve: "expoOut" },
        { frame: 100, zoom: 1.035, x: -6, y: 4, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <div style={{ ...crystalShell, padding: 32, display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <BarChart2 size={24} color="#0F6C3A" />
              <span style={{ fontSize: 18, fontWeight: 900, color: "#0F6C3A", letterSpacing: 1 }}>
                XAU/USD • REBOUND TIPIS
              </span>
            </div>
            <VoSyncedReveal triggerMs={19200} sceneStartMs={sceneStartMs} durationFrames={12} curve="expoOut">
              <div style={{ padding: "8px 16px", borderRadius: 999, background: "#FEE2E2", color: "#DC2626", fontSize: 17, fontWeight: 900 }}>
                RAWAN JEBAKAN
              </div>
            </VoSyncedReveal>
          </div>

          <div style={{ ...crystalWell, padding: "12px 10px" }}>
            <OhlcStaggerChart
              candles={XAU_BOUNCE_TRAP_CANDLES}
              startFrame={8}
              burstFrames={96}
              minP={3610}
              maxP={3655}
              zone={{ top: 3646, bottom: 3638, fill: "rgba(220,38,38,0.11)" }}
              levels={[
                { p: 3642, l: "ATAP", c: "#DC2626", tc: "#B91C1C", bg: "#FEE2E2", pill: true },
                { p: 3618, l: "PANTUL", c: "#15803D", tc: "#0E5A31", bg: "#DCFCE7", pill: true },
              ]}
              markerDot={{ idx: 12, triggerFrame: 86, color: "#DC2626" }}
            />
          </div>

          <VoSyncedReveal triggerMs={19580} sceneStartMs={sceneStartMs} durationFrames={14} curve="expoOut" floatAmp={2}>
            <div style={{ ...tileRose, padding: "20px 24px", textAlign: "center", fontSize: 21, fontWeight: 900, color: "#B91C1C" }}>
              Di layar tampak pulih — padahal tertahan atap resisten!
            </div>
          </VoSyncedReveal>
        </div>
      </div>
    </CameraRig>
  );
};

// ==============================================================================
// SCENE 4 (21133ms - 30500ms): Aligned Core PCE Bar Race (3,4% vs Target Fed 2,0%)
// ==============================================================================
export const D24D: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 21133 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // "naik ke 3,4%" -> 24740ms (local f=108), "tertinggi dalam 3 tahun" -> 26560ms (local f=163)
  const overRecoil = impactRecoil(frame, 180, fps, 14);
  const targetProg = momentumStep(frame, 20, 65, "expoOut");

  const pceBars = [
    { lbl: "2024", val: 2.6, col: "#94A3B8" },
    { lbl: "2025", val: 2.8, col: "#94A3B8" },
    { lbl: "Q2 '26", val: 2.9, col: "#F59E0B" },
    { lbl: "Q3 '26", val: 3.1, col: "#F97316" },
    { lbl: "KINI", val: 3.4, col: "#DC2626", peak: true },
  ];

  // Plot height 250px, max scale 4.0% -> Target 2.0% is at 50% height (125px from bottom)
  const maxScale = 4.0;
  const plotH = 240;
  const targetBottomPx = (2.0 / maxScale) * plotH;

  return (
    <CameraRig
      drift={0.14}
      continuousPush={0.015}
      keyframes={[
        { frame: 0, zoom: 1.0, x: 0, y: 0, curve: "expoOut" },
        { frame: 110, zoom: 1.03, x: -6, y: 0, curve: "expoOut" },
        { frame: 220, zoom: 1.055, x: 6, y: -4, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <div style={{ ...crystalShell, padding: 34, display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontSize: 18, fontWeight: 900, letterSpacing: 1.1, color: "#0F6C3A" }}>
              US CORE PCE • 3-YR HIGH
            </div>
            <VoSyncedReveal triggerMs={28380} sceneStartMs={sceneStartMs} durationFrames={12} curve="expoOut">
              <div style={{ padding: "8px 18px", borderRadius: 999, background: "#FEE2E2", color: "#B91C1C", fontSize: 18, fontWeight: 900 }}>
                JAUH DI ATAS 2%
              </div>
            </VoSyncedReveal>
          </div>

          <div style={{ ...crystalWell, padding: "24px 20px 18px", position: "relative" }}>
            <div style={{ position: "relative", height: plotH, display: "flex", alignItems: "flex-end", gap: 18 }}>
              {/* Target Fed 2.0% horizontal line */}
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  bottom: targetBottomPx,
                  borderTop: "2.5px dashed #0F6C3A",
                  opacity: targetProg,
                  zIndex: 2,
                  pointerEvents: "none",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    left: 8,
                    top: -36,
                    padding: "5px 14px",
                    borderRadius: 999,
                    background: "#DCFCE7",
                    border: "1.5px solid #15803D",
                    color: "#0F6C3A",
                    fontSize: 15,
                    fontWeight: 900,
                  }}
                >
                  TARGET FED 2,0%
                </div>
              </div>

              {pceBars.map((b, idx) => {
                const g = graphStagger(frame, 36, 95, idx, pceBars.length, fps, "expoOut", STYLE_THEME.springs.pop);
                const barH = (b.val / maxScale) * plotH * g;
                return (
                  <div
                    key={b.lbl}
                    style={{
                      flex: 1,
                      height: "100%",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "flex-end",
                      alignItems: "center",
                      gap: 8,
                      zIndex: 3,
                    }}
                  >
                    {b.peak && (
                      <div
                        style={{
                          fontSize: 28,
                          fontWeight: 900,
                          color: "#DC2626",
                          opacity: g,
                          transform: `scale(${overRecoil.scale})`,
                        }}
                      >
                        3,4%
                      </div>
                    )}
                    <div
                      style={{
                        width: "100%",
                        height: Math.max(4, barH),
                        background: b.peak
                          ? "linear-gradient(180deg, #EF4444 0%, #B91C1C 100%)"
                          : b.col,
                        borderRadius: "12px 12px 6px 6px",
                        boxShadow: b.peak ? "0 10px 24px rgba(220,38,38,0.28)" : undefined,
                      }}
                    />
                  </div>
                );
              })}
            </div>

            <div style={{ display: "flex", gap: 18, marginTop: 12 }}>
              {pceBars.map((b) => (
                <div key={b.lbl} style={{ flex: 1, textAlign: "center", fontSize: 17, fontWeight: b.peak ? 900 : 800, color: b.peak ? "#DC2626" : "#334155" }}>
                  {b.lbl}
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 14 }}>
            <VoSyncedReveal triggerMs={26560} sceneStartMs={sceneStartMs} durationFrames={14} curve="expoOut">
              <div style={{ ...tileNeutral, padding: "18px 22px", fontSize: 21, fontWeight: 900, color: "#111815" }}>
                Rekor tertinggi dalam 3 tahun!
              </div>
            </VoSyncedReveal>
            <VoSyncedReveal triggerMs={28900} sceneStartMs={sceneStartMs} durationFrames={14} curve="expoOut">
              <div
                style={{
                  ...tileRose,
                  padding: "18px 22px",
                  fontSize: 20,
                  fontWeight: 900,
                  color: "#B91C1C",
                  transform: `scale(${overRecoil.scale})`,
                }}
              >
                +1,4% OVER
              </div>
            </VoSyncedReveal>
          </div>
        </div>
      </div>
    </CameraRig>
  );
};

// ==============================================================================
// SCENE 5 (30500ms - 38467ms): Twin Hike Donuts (85% Jan & >60% Mar)
// ==============================================================================
export const D24E: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 30500 }) => {
  const frame = useCurrentFrame();

  // "peluang 85%" -> 31520ms (local f=31..78), "di atas 60%" -> 36300ms (local f=174..220)
  const janProg = momentumStep(frame, 28, 76, "whipInOut");
  const marProg = momentumStep(frame, 168, 218, "whipInOut");

  const r = 74;
  const circ = 2 * Math.PI * r;

  return (
    <CameraRig
      drift={0.12}
      continuousPush={0.014}
      keyframes={[
        { frame: 0, zoom: 1.0, x: 0, y: 0, curve: "expoOut" },
        { frame: 110, zoom: 1.03, x: -6, y: 0, curve: "expoOut" },
        { frame: 200, zoom: 1.05, x: 6, y: -4, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <div style={{ ...crystalShell, padding: 34, display: "flex", flexDirection: "column", gap: 22 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontSize: 18, fontWeight: 900, letterSpacing: 1.1, color: "#0F6C3A" }}>
              PROBABILITAS FED HIKE
            </div>
            <VoSyncedReveal triggerMs={33820} sceneStartMs={sceneStartMs} durationFrames={12} curve="expoOut">
              <div style={{ padding: "8px 18px", borderRadius: 999, background: "#FEE2E2", color: "#B91C1C", fontSize: 18, fontWeight: 900 }}>
                +25 BPS / RAPAT
              </div>
            </VoSyncedReveal>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
            <VoSyncedReveal triggerMs={31140} sceneStartMs={sceneStartMs} durationFrames={14} direction="left" curve="expoOut" floatAmp={2}>
              <div style={{ ...tileRose, padding: "26px 18px", display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
                <div style={{ position: "relative", width: 186, height: 186, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <svg width={186} height={186} viewBox="0 0 186 186" style={{ transform: "rotate(-90deg)" }}>
                    <circle cx={93} cy={93} r={r} fill="none" stroke="rgba(220,38,38,0.14)" strokeWidth={20} />
                    <circle
                      cx={93}
                      cy={93}
                      r={r}
                      fill="none"
                      stroke="#DC2626"
                      strokeWidth={20}
                      strokeLinecap="round"
                      strokeDasharray={circ}
                      strokeDashoffset={circ * (1 - 0.85 * janProg)}
                    />
                  </svg>
                  <div style={{ position: "absolute", fontSize: 42, fontWeight: 900, color: "#DC2626" }}>
                    {Math.round(85 * janProg)}%
                  </div>
                </div>
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 22, fontWeight: 900, color: "#111815" }}>JANUARI</div>
                  <div style={{ fontSize: 17, fontWeight: 800, color: "#B91C1C", marginTop: 2 }}>Hampir Pasti Naik</div>
                </div>
              </div>
            </VoSyncedReveal>

            <VoSyncedReveal triggerMs={35860} sceneStartMs={sceneStartMs} durationFrames={14} direction="right" curve="expoOut" floatAmp={2}>
              <div style={{ ...tileNeutral, padding: "26px 18px", display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
                <div style={{ position: "relative", width: 186, height: 186, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <svg width={186} height={186} viewBox="0 0 186 186" style={{ transform: "rotate(-90deg)" }}>
                    <circle cx={93} cy={93} r={r} fill="none" stroke="rgba(234,88,12,0.14)" strokeWidth={20} />
                    <circle
                      cx={93}
                      cy={93}
                      r={r}
                      fill="none"
                      stroke="#EA580C"
                      strokeWidth={20}
                      strokeLinecap="round"
                      strokeDasharray={circ}
                      strokeDashoffset={circ * (1 - 0.63 * marProg)}
                    />
                  </svg>
                  <div style={{ position: "absolute", fontSize: 40, fontWeight: 900, color: "#EA580C" }}>
                    &gt;{Math.round(60 * marProg)}%
                  </div>
                </div>
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 22, fontWeight: 900, color: "#111815" }}>MARET</div>
                  <div style={{ fontSize: 17, fontWeight: 800, color: "#5E7266", marginTop: 2 }}>Lanjutan Q1</div>
                </div>
              </div>
            </VoSyncedReveal>
          </div>

          <VoSyncedReveal triggerMs={36540} sceneStartMs={sceneStartMs} durationFrames={14} curve="expoOut" floatAmp={2}>
            <div style={{ ...tileEmerald, padding: "20px 24px", textAlign: "center", fontSize: 22, fontWeight: 900 }}>
              Pasar mematok 2 kali kenaikan bunga berturut!
            </div>
          </VoSyncedReveal>
        </div>
      </div>
    </CameraRig>
  );
};

// ==============================================================================
// SCENE 6 (38467ms - 48267ms): Watchboard 3-Panel (Risalah Fed, WTI $80, JPY 162)
// ==============================================================================
export const D24F: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 38467 }) => {
  const frame = useCurrentFrame();

  // "minyak di kisaran 80 dolar" -> 43320ms (local f=146), "dolar yen ... 162" -> 45560ms (local f=213)
  const wtiProg = momentumStep(frame, 140, 190, "whipInOut");
  const jpyProg = momentumStep(frame, 206, 256, "whipInOut");

  return (
    <CameraRig
      drift={0.12}
      continuousPush={0.014}
      keyframes={[
        { frame: 0, zoom: 1.0, x: 0, y: 0, curve: "expoOut" },
        { frame: 150, zoom: 1.035, x: 0, y: 6, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <div style={{ ...crystalShell, padding: 34, display: "flex", flexDirection: "column", gap: 20 }}>
          <VoSyncedReveal triggerMs={38880} sceneStartMs={sceneStartMs} durationFrames={14} curve="expoOut" floatAmp={2}>
            <div style={{ ...tileEmerald, padding: "24px 26px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <Calendar size={26} />
                <span style={{ fontSize: 24, fontWeight: 900 }}>RISALAH RAPAT THE FED</span>
              </div>
              <div style={{ padding: "8px 18px", borderRadius: 999, background: "rgba(255,255,255,0.22)", fontSize: 18, fontWeight: 900 }}>
                RABU 30 DES
              </div>
            </div>
          </VoSyncedReveal>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
            <VoSyncedReveal triggerMs={43320} sceneStartMs={sceneStartMs} durationFrames={14} direction="left" curve="expoOut" floatAmp={2}>
              <div style={{ ...tileNeutral, padding: "26px 22px", display: "flex", flexDirection: "column", gap: 14 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 17, fontWeight: 900, color: "#0F6C3A" }}>
                  <Flame size={20} /> MINYAK WTI
                </div>
                <div style={{ fontSize: 44, fontWeight: 900, color: "#111815", lineHeight: 1 }}>$80,46</div>
                <div style={{ width: "100%", height: 12, borderRadius: 999, background: "#E2E8F0", overflow: "hidden" }}>
                  <div style={{ width: `${wtiProg * 68}%`, height: "100%", borderRadius: 999, background: "#15803D" }} />
                </div>
                <div style={{ fontSize: 17, fontWeight: 800, color: "#5E7266" }}>$79,39 — $82,75</div>
              </div>
            </VoSyncedReveal>

            <VoSyncedReveal triggerMs={45560} sceneStartMs={sceneStartMs} durationFrames={14} direction="right" curve="expoOut" floatAmp={2}>
              <div style={{ ...tileRose, padding: "26px 22px", display: "flex", flexDirection: "column", gap: 14 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 17, fontWeight: 900, color: "#B91C1C" }}>
                  <AlertTriangle size={20} /> USD / JPY
                </div>
                <div style={{ fontSize: 44, fontWeight: 900, color: "#111815", lineHeight: 1 }}>162,00</div>
                <div style={{ width: "100%", height: 12, borderRadius: 999, background: "#FECDD3", overflow: "hidden" }}>
                  <div style={{ width: `${jpyProg * 86}%`, height: "100%", borderRadius: 999, background: "#DC2626" }} />
                </div>
                <div style={{ fontSize: 17, fontWeight: 800, color: "#991B1B" }}>161,89 — 162,15</div>
              </div>
            </VoSyncedReveal>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <VoSyncedReveal triggerMs={41340} sceneStartMs={sceneStartMs} durationFrames={12} curve="expoOut">
              <div style={{ ...tileNeutral, padding: "18px 20px", textAlign: "center", fontSize: 19, fontWeight: 900, color: "#334155" }}>
                Sentimen Hari Ini: Datar
              </div>
            </VoSyncedReveal>
            <VoSyncedReveal triggerMs={42140} sceneStartMs={sceneStartMs} durationFrames={12} curve="expoOut">
              <div style={{ ...tileMint, padding: "18px 20px", textAlign: "center", fontSize: 19, fontWeight: 900, color: "#0F6C3A" }}>
                Data Ekonomi: 00:00
              </div>
            </VoSyncedReveal>
          </div>
        </div>
      </div>
    </CameraRig>
  );
};

// ==============================================================================
// SCENE 7 (48267ms - 53300ms): CTA Permanen iPhone 9:19.5 (@dupoinjkt2)
// ==============================================================================
export const D24G: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 48267 }) => {
  const frame = useCurrentFrame();

  // "sekarang," -> 50145ms -> local frame = round((50145 - 48267) * 30 / 1000) = 56
  const isClicked = frame >= 56;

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
        <VoSyncedReveal triggerMs={48485} sceneStartMs={sceneStartMs} durationFrames={16} direction="scale" curve="expoOut" floatAmp={2}>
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
                  <div style={{ fontSize: 25, fontWeight: 900, marginTop: 2 }}>Watchlist Makro</div>
                </div>
                <div style={{ padding: "7px 14px", borderRadius: 999, background: "rgba(255,255,255,0.22)", fontSize: 15, fontWeight: 900 }}>
                  FED + PCE
                </div>
              </div>

              <div style={{ ...tileRose, padding: "20px 22px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 800, color: "#B91C1C" }}>CORE PCE AS</div>
                  <div style={{ fontSize: 24, fontWeight: 900, color: "#111815" }}>3,4% (85% Jan)</div>
                </div>
                <div style={{ padding: "7px 14px", borderRadius: 999, background: "#FEE2E2", color: "#B91C1C", fontSize: 15, fontWeight: 900 }}>
                  HAWKISH
                </div>
              </div>

              <div style={{ ...tileMint, padding: "20px 22px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 800, color: "#0F6C3A" }}>FOKUS PEKAN INI</div>
                  <div style={{ fontSize: 24, fontWeight: 900, color: "#111815" }}>WTI $80 • JPY 162</div>
                </div>
                <div style={{ padding: "7px 14px", borderRadius: 999, background: "#DCFCE7", color: "#0F6C3A", fontSize: 15, fontWeight: 900 }}>
                  RABU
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
                clickFrame={56}
                arcOffset={45}
              />
            </div>
          </div>
        </VoSyncedReveal>
      </div>
    </CameraRig>
  );
};
