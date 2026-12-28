import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Cpu,
  Lock,
  ShieldAlert,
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

// 18 organic BTC/USD H4 weekend candles: pullback into 48.2K -> doji base -> higher-low bounce toward 50K
const BTC_WEEKEND_CANDLES: readonly OhlcTuple[] = [
  [48500, 48820, 48340, 48720],
  [48720, 49120, 48620, 49040],
  [49040, 49160, 48640, 48710],
  [48710, 48800, 48240, 48320],
  [48320, 48480, 48020, 48190],
  [48190, 48350, 47960, 48230], // rejection wick
  [48230, 48620, 48180, 48560],
  [48560, 48980, 48500, 48910],
  [48910, 49110, 48820, 48940], // small pause
  [48940, 49040, 48640, 48710], // pullback
  [48710, 48880, 48580, 48840], // higher low
  [48840, 49280, 48790, 49210],
  [49210, 49640, 49140, 49560],
  [49560, 49720, 49320, 49390],
  [49390, 49680, 49310, 49620],
  [49620, 49940, 49540, 49860],
  [49860, 49980, 49610, 49720],
  [49720, 49990, 49650, 49910],
];

// ==============================================================================
// SCENE 1 (0ms - 14600ms): Crypto Ticker + $50K Progress + $30B On-Chain Alert
// ==============================================================================
export const D26A: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const barProg = momentumStep(frame, 85, 175, "whipInOut");
  const alertImpact = impactRecoil(frame, 352, fps);

  return (
    <CameraRig
      drift={0.13}
      continuousPush={0.014}
      keyframes={[
        { frame: 0, zoom: 1.0, x: 0, y: 0, curve: "snapInOut" },
        { frame: 180, zoom: 1.06, x: 0, y: -10, curve: "snapInOut" },
        { frame: 360, zoom: 1.11, x: 0, y: -22, curve: "whipInOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <VoSyncedReveal triggerMs={0} durationFrames={16} direction="scale" curve="expoOut" floatAmp={2.5}>
          <div style={{ ...crystalShell, padding: 28, display: "flex", flexDirection: "column", gap: 20 }}>
            <DepthLayer depth={0.2}>
              <div style={{ ...tileEmerald, padding: "24px 26px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 800, opacity: 0.9, letterSpacing: "0.06em" }}>
                    BTC/USD • FOREX TUTUP
                  </div>
                  <div style={{ fontSize: 56, fontWeight: 900, lineHeight: 1.05, marginTop: 4 }}>$49.700</div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 8 }}>
                  <div style={{ padding: "8px 16px", borderRadius: 999, background: "rgba(255,255,255,0.22)", fontSize: 16, fontWeight: 900 }}>
                    AMBANG $50K
                  </div>
                  <div style={{ fontSize: 20, fontWeight: 800, opacity: 0.95 }}>ETH $1.550</div>
                </div>
              </div>
            </DepthLayer>

            <VoSyncedReveal triggerMs={2700} durationFrames={14} curve="expoOut">
              <div style={{ ...crystalWell, padding: "20px 24px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <span style={{ fontSize: 18, fontWeight: 800, color: "#334155" }}>Jarak ke $50.000</span>
                  <span style={{ fontSize: 20, fontWeight: 900, color: "#0F6C3A" }}>
                    {(barProg * 99.4).toFixed(1).replace(".", ",")}%
                  </span>
                </div>
                <div style={{ height: 18, borderRadius: 999, background: "rgba(17,45,32,0.10)", overflow: "hidden" }}>
                  <div
                    style={{
                      height: "100%",
                      width: `${Math.max(2, barProg * 94)}%`,
                      borderRadius: 999,
                      background: "linear-gradient(90deg, #15803D 0%, #34D399 100%)",
                    }}
                  />
                </div>
              </div>
            </VoSyncedReveal>

            <VoSyncedReveal triggerMs={11560} durationFrames={14} curve="expoOut">
              <div
                style={{
                  ...tileRose,
                  padding: "22px 24px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  transform: `translateY(${alertImpact.y}px) scale(${alertImpact.scale})`,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <AlertTriangle size={28} color="#B91C1C" strokeWidth={2.5} />
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 800, color: "#B91C1C" }}>PERPINDAHAN BALIK LAYAR</div>
                    <div style={{ fontSize: 26, fontWeight: 900, color: "#111815" }}>$30 Miliar Pindah On-Chain</div>
                  </div>
                </div>
                <div style={{ padding: "8px 16px", borderRadius: 999, background: "#FAC0C5", color: "#991B1B", fontSize: 16, fontWeight: 900 }}>
                  ALERT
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
// SCENE 2 (14600ms - 20000ms): Vault Migration Tracker (Wallet 2009 vs ETF)
// ==============================================================================
export const D26B: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 14600 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const badgePop = springStep(frame, 88, fps, STYLE_THEME.springs.pop);

  return (
    <CameraRig
      drift={0.12}
      continuousPush={0.014}
      keyframes={[
        { frame: 0, zoom: 1.0, x: 0, y: 0, curve: "snapInOut" },
        { frame: 100, zoom: 1.08, x: 0, y: -12, curve: "whipInOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <VoSyncedReveal triggerMs={14680} sceneStartMs={sceneStartMs} durationFrames={15} direction="scale" curve="expoOut" floatAmp={2}>
          <div style={{ ...crystalShell, padding: 28, display: "flex", flexDirection: "column", gap: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 17, fontWeight: 900, color: "#334155", letterSpacing: "0.05em" }}>
                DOMPET TIDUR ON-CHAIN
              </span>
              <span style={{ padding: "7px 14px", borderRadius: 999, background: "#DCFCE7", color: "#0F6C3A", fontSize: 15, fontWeight: 900 }}>
                ETF INFLOW +
              </span>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
              <VoSyncedReveal triggerMs={15000} sceneStartMs={sceneStartMs} durationFrames={14} direction="up" curve="expoOut">
                <div style={{ ...tileNeutral, padding: "26px 20px", textAlign: "center" }}>
                  <div style={{ fontSize: 15, fontWeight: 800, color: "#5E7266" }}>ALAMAT ERA TUA</div>
                  <div style={{ fontSize: 54, fontWeight: 900, color: "#111815", margin: "10px 0" }}>2009</div>
                  <div style={{ padding: "7px 14px", borderRadius: 999, background: "#E2E8F0", color: "#334155", fontSize: 15, fontWeight: 900, display: "inline-block" }}>
                    DORMANT LAMA
                  </div>
                </div>
              </VoSyncedReveal>

              <VoSyncedReveal triggerMs={16240} sceneStartMs={sceneStartMs} durationFrames={14} direction="up" curve="expoOut">
                <div style={{ ...tileRose, padding: "26px 20px", textAlign: "center" }}>
                  <div style={{ fontSize: 15, fontWeight: 800, color: "#B91C1C" }}>MIGRASI SERENTAK</div>
                  <div style={{ fontSize: 42, fontWeight: 900, color: "#B91C1C", margin: "16px 0" }}>$30 Miliar</div>
                  <div style={{ padding: "7px 14px", borderRadius: 999, background: "#FAC0C5", color: "#991B1B", fontSize: 15, fontWeight: 900, display: "inline-block" }}>
                    PINDAH ALAMAT
                  </div>
                </div>
              </VoSyncedReveal>
            </div>

            <VoSyncedReveal triggerMs={17640} sceneStartMs={sceneStartMs} durationFrames={14} curve="expoOut">
              <div style={{ ...crystalWell, padding: "18px 22px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 20, fontWeight: 800, color: "#111815" }}>
                  Dana ETF masuk, tapi koin lama bergerak!
                </span>
                <div
                  style={{
                    padding: "9px 18px",
                    borderRadius: 999,
                    background: "#0E6937",
                    color: "#FFFFFF",
                    fontSize: 17,
                    fontWeight: 900,
                    transform: `scale(${Math.max(0.85, badgePop)})`,
                  }}
                >
                  KENAPA?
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
// SCENE 3 (20000ms - 26400ms): 18-Candle BTC/USD H4 Weekend Chart
// ==============================================================================
export const D26C: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 20000 }) => {
  return (
    <CameraRig
      drift={0.12}
      continuousPush={0.014}
      keyframes={[
        { frame: 0, zoom: 1.0, x: 0, y: 0, curve: "snapInOut" },
        { frame: 110, zoom: 1.08, x: -12, y: -10, curve: "snapInOut" },
        { frame: 185, zoom: 1.12, x: 10, y: -16, curve: "whipInOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <VoSyncedReveal triggerMs={20140} sceneStartMs={sceneStartMs} durationFrames={15} direction="scale" curve="expoOut" floatAmp={2}>
          <div style={{ ...crystalShell, padding: 26, display: "flex", flexDirection: "column", gap: 18 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <TrendingUp size={24} color="#0F6C3A" strokeWidth={2.5} />
                <span style={{ fontSize: 18, fontWeight: 900, color: "#111815" }}>BTC/USD • H4 AKHIR PEKAN</span>
              </div>
              <span style={{ padding: "7px 14px", borderRadius: 999, background: "#DCFCE7", color: "#0F6C3A", fontSize: 15, fontWeight: 900 }}>
                ETF SUPPORT
              </span>
            </div>

            <div style={{ ...crystalWell, padding: "14px 12px" }}>
              <OhlcStaggerChart
                candles={BTC_WEEKEND_CANDLES}
                startFrame={8}
                burstFrames={120}
                minP={47800}
                maxP={50250}
                zone={{ top: 50120, bottom: 49820, fill: "rgba(220, 38, 38, 0.14)" }}
                levels={[
                  { p: 50000, l: "$50.000", c: "#DC2626", tc: "#991B1B", bg: "#FEE2E2", pill: true },
                  { p: 49500, l: "$49.500", c: "#15803D", tc: "#0E5A31", bg: "#DCFCE7", pill: true },
                ]}
                markerDot={{ idx: 17, triggerFrame: 128, color: "#15803D" }}
              />
            </div>

            <VoSyncedReveal triggerMs={23460} sceneStartMs={sceneStartMs} durationFrames={14} curve="expoOut">
              <div style={{ ...tileMint, padding: "16px 22px", textAlign: "center", fontSize: 20, fontWeight: 800, color: "#0E5A31" }}>
                Aliran ETF memberi harapan pulih ke atas $50.000
              </div>
            </VoSyncedReveal>
          </div>
        </VoSyncedReveal>
      </div>
    </CameraRig>
  );
};

// ==============================================================================
// SCENE 4 (26400ms - 40000ms): Security Audit Matrix (Quantum + $30B + China)
// ==============================================================================
export const D26D: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 26400 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const alertHit = impactRecoil(frame, 185, fps);

  return (
    <CameraRig
      drift={0.13}
      continuousPush={0.014}
      keyframes={[
        { frame: 0, zoom: 1.0, x: 0, y: 0, curve: "snapInOut" },
        { frame: 180, zoom: 1.07, x: 0, y: -12, curve: "snapInOut" },
        { frame: 360, zoom: 1.12, x: 0, y: -20, curve: "whipInOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <VoSyncedReveal triggerMs={26440} sceneStartMs={sceneStartMs} durationFrames={15} direction="scale" curve="expoOut" floatAmp={2}>
          <div style={{ ...crystalShell, padding: 26, display: "flex", flexDirection: "column", gap: 20 }}>
            <DepthLayer depth={0.25}>
              <div
                style={{
                  ...tileSlate,
                  padding: "26px 26px",
                  transform: `translateY(${alertHit.y}px) scale(${alertHit.scale})`,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <Cpu size={24} color="#6EE7B7" strokeWidth={2.5} />
                    <span style={{ fontSize: 16, fontWeight: 900, color: "#6EE7B7", letterSpacing: "0.06em" }}>
                      AUDIT BLOCKCHAIN
                    </span>
                  </div>
                  <div style={{ padding: "7px 14px", borderRadius: 999, background: "#FAC0C5", color: "#991B1B", fontSize: 15, fontWeight: 900 }}>
                    KEPANIKAN
                  </div>
                </div>
                <div style={{ fontSize: 34, fontWeight: 900, lineHeight: 1.15 }}>
                  Ancaman Komputer Kuantum
                </div>
                <div style={{ fontSize: 19, fontWeight: 600, color: "#CBD5E1", marginTop: 10 }}>
                  Kekhawatiran celah keamanan kunci publik alamat tua sejak 2009
                </div>
              </div>
            </DepthLayer>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
              <VoSyncedReveal triggerMs={31240} sceneStartMs={sceneStartMs} durationFrames={14} direction="up" curve="expoOut">
                <div style={{ ...tileRose, padding: "22px 20px", textAlign: "center" }}>
                  <div style={{ fontSize: 15, fontWeight: 800, color: "#B91C1C" }}>MIGRASI</div>
                  <div style={{ fontSize: 34, fontWeight: 900, color: "#B91C1C", marginTop: 6 }}>$30 Miliar</div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: "#5E7266", marginTop: 6 }}>Alamat Tua 2009</div>
                </div>
              </VoSyncedReveal>

              <VoSyncedReveal triggerMs={36560} sceneStartMs={sceneStartMs} durationFrames={14} direction="up" curve="expoOut">
                <div style={{ ...tileNeutral, padding: "22px 20px", textAlign: "center" }}>
                  <div style={{ fontSize: 15, fontWeight: 800, color: "#5E7266" }}>KEAMANAN</div>
                  <div style={{ fontSize: 30, fontWeight: 900, color: "#111815", marginTop: 8 }}>Celah Masa Depan</div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: "#0F6C3A", marginTop: 6 }}>Serentak Pindah</div>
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
// SCENE 5 (40000ms - 44000ms): Tug-of-War (ETF Inflow vs China Mining Draft)
// ==============================================================================
export const D26E: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 40000 }) => {
  const frame = useCurrentFrame();
  const etfBar = momentumStep(frame, 10, 75, "whipInOut");
  const dragBar = momentumStep(frame, 25, 95, "snapInOut");

  return (
    <CameraRig
      drift={0.12}
      continuousPush={0.014}
      keyframes={[
        { frame: 0, zoom: 1.0, x: 0, y: 0, curve: "snapInOut" },
        { frame: 100, zoom: 1.08, x: 0, y: -12, curve: "whipInOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <VoSyncedReveal triggerMs={40020} sceneStartMs={sceneStartMs} durationFrames={14} direction="scale" curve="expoOut" floatAmp={2}>
          <div style={{ ...crystalShell, padding: 28, display: "flex", flexDirection: "column", gap: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 18, fontWeight: 900, color: "#111815", letterSpacing: "0.05em" }}>
                TARIK ULUR SENTIMEN ON-CHAIN
              </span>
              <Lock size={22} color="#B91C1C" strokeWidth={2.5} />
            </div>

            <div style={{ ...tileMint, padding: "20px 22px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                <span style={{ fontSize: 20, fontWeight: 900, color: "#0E5A31" }}>Arus Masuk ETF</span>
                <span style={{ fontSize: 17, fontWeight: 900, color: "#0F6C3A" }}>DORONG +</span>
              </div>
              <div style={{ height: 16, borderRadius: 999, background: "rgba(15,108,58,0.14)", overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${Math.max(4, etfBar * 72)}%`, borderRadius: 999, background: "#15803D" }} />
              </div>
            </div>

            <VoSyncedReveal triggerMs={40460} sceneStartMs={sceneStartMs} durationFrames={14} curve="expoOut">
              <div style={{ ...tileRose, padding: "20px 22px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                  <span style={{ fontSize: 20, fontWeight: 900, color: "#991B1B" }}>Migrasi $30B + Tambang China</span>
                  <span style={{ fontSize: 17, fontWeight: 900, color: "#B91C1C" }}>TAHAN -</span>
                </div>
                <div style={{ height: 16, borderRadius: 999, background: "rgba(185,28,28,0.14)", overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${Math.max(4, dragBar * 86)}%`, borderRadius: 999, background: "#DC2626" }} />
                </div>
              </div>
            </VoSyncedReveal>

            <VoSyncedReveal triggerMs={42060} sceneStartMs={sceneStartMs} durationFrames={13} curve="expoOut">
              <div style={{ ...crystalWell, padding: "16px 20px", textAlign: "center", fontSize: 19, fontWeight: 800, color: "#111815" }}>
                Pembeli besar ekstra hati-hati sebelum kepastian keamanan!
              </div>
            </VoSyncedReveal>
          </div>
        </VoSyncedReveal>
      </div>
    </CameraRig>
  );
};

// ==============================================================================
// SCENE 6 (44000ms - 50600ms): Scenario Gate ($50K Breakout vs Rejection)
// ==============================================================================
export const D26F: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 44000 }) => {
  const frame = useCurrentFrame();
  const scenBActive = frame >= 120;

  return (
    <CameraRig
      drift={0.12}
      continuousPush={0.014}
      keyframes={[
        { frame: 0, zoom: 1.0, x: 0, y: 0, curve: "snapInOut" },
        { frame: 100, zoom: 1.07, x: -12, y: -8, curve: "snapInOut" },
        { frame: 175, zoom: 1.11, x: 10, y: -14, curve: "whipInOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <VoSyncedReveal triggerMs={44080} sceneStartMs={sceneStartMs} durationFrames={15} direction="scale" curve="expoOut" floatAmp={2}>
          <div style={{ ...crystalShell, padding: 26, display: "flex", flexDirection: "column", gap: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 17, fontWeight: 900, color: "#334155", letterSpacing: "0.05em" }}>
                BENTENG PSIKOLOGIS
              </span>
              <span style={{ fontSize: 32, fontWeight: 900, color: "#111815" }}>$50.000</span>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
              <VoSyncedReveal triggerMs={46460} sceneStartMs={sceneStartMs} durationFrames={14} direction="up" curve="expoOut">
                <div style={{ ...tileEmerald, padding: "26px 20px", textAlign: "center" }}>
                  <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 6, fontSize: 15, fontWeight: 800, opacity: 0.9 }}>
                    <ArrowUpRight size={18} />
                    <span>SKENARIO A</span>
                  </div>
                  <div style={{ fontSize: 40, fontWeight: 900, margin: "12px 0" }}>&gt;$50K ↑</div>
                  <div style={{ fontSize: 17, fontWeight: 800, opacity: 0.95 }}>Tembus Pekan Baru</div>
                </div>
              </VoSyncedReveal>

              <VoSyncedReveal triggerMs={48600} sceneStartMs={sceneStartMs} durationFrames={14} direction="up" curve="expoOut">
                <div
                  style={{
                    ...tileRose,
                    padding: "26px 20px",
                    textAlign: "center",
                    border: scenBActive ? "2.5px solid #DC2626" : tileRose.border,
                    transform: scenBActive ? "scale(1.03)" : "scale(1)",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 6, fontSize: 15, fontWeight: 800, color: "#B91C1C" }}>
                    <ArrowDownRight size={18} />
                    <span>SKENARIO B</span>
                  </div>
                  <div style={{ fontSize: 40, fontWeight: 900, color: "#B91C1C", margin: "12px 0" }}>&lt;$49.5K ↓</div>
                  <div style={{ fontSize: 17, fontWeight: 800, color: "#991B1B" }}>Berbalik Tertekan</div>
                </div>
              </VoSyncedReveal>
            </div>

            <div style={{ ...crystalWell, padding: "16px 20px", textAlign: "center", fontSize: 19, fontWeight: 800, color: "#0F6C3A" }}>
              Ujian penentuan arah di pekan tahun baru!
            </div>
          </div>
        </VoSyncedReveal>
      </div>
    </CameraRig>
  );
};

// ==============================================================================
// SCENE 7 (50600ms - 55500ms): CTA Permanen iPhone 9:19.5 (@dupoinjkt2)
// ==============================================================================
export const D26G: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 50600 }) => {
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
        <VoSyncedReveal triggerMs={50683} sceneStartMs={sceneStartMs} durationFrames={16} direction="scale" curve="expoOut" floatAmp={2}>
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
                  <div style={{ fontSize: 25, fontWeight: 900, marginTop: 2 }}>Radar Kripto</div>
                </div>
                <div style={{ padding: "7px 14px", borderRadius: 999, background: "rgba(255,255,255,0.22)", fontSize: 16, fontWeight: 900 }}>
                  BTC $49.7K
                </div>
              </div>

              <div style={{ ...tileNeutral, padding: "20px 22px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 800, color: "#5E7266" }}>MONITORING UTAMA</div>
                  <div style={{ fontSize: 24, fontWeight: 900, color: "#111815" }}>$50.000 • ETH $1.550</div>
                </div>
                <div style={{ padding: "7px 16px", borderRadius: 999, background: "#DCFCE7", color: "#0F6C3A", fontSize: 15, fontWeight: 900 }}>PANTAU</div>
              </div>

              <div style={{ ...tileRose, padding: "20px 22px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 800, color: "#B91C1C" }}>ON-CHAIN ALERT</div>
                  <div style={{ fontSize: 24, fontWeight: 900, color: "#111815" }}>Migrasi $30 Miliar</div>
                </div>
                <div style={{ padding: "7px 14px", borderRadius: 999, background: "#FAC0C5", color: "#991B1B", fontSize: 14, fontWeight: 900 }}>KUANTUM</div>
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
