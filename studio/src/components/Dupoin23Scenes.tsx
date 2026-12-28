import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import {
  BadgeCheck,
  BarChart2,
  CheckCircle2,
  Target,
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

function easeCurve(name: EasingName) {
  const [x1, y1, x2, y2] = STYLE_THEME.easings[name];
  return Easing.bezier(x1, y1, x2, y2);
}

const crystalShell: React.CSSProperties = {
  background:
    "linear-gradient(148deg, rgba(247, 253, 250, 0.97) 0%, rgba(226, 247, 236, 0.94) 58%, rgba(206, 241, 222, 0.95) 100%)",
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
  background: "rgba(226, 238, 231, 0.72)",
  borderRadius: 24,
  border: "1.5px solid rgba(255, 255, 255, 0.88)",
  boxShadow: "inset 0 2px 9px rgba(17, 45, 32, 0.065), 0 2px 0 rgba(255, 255, 255, 0.92)",
  overflow: "hidden",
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

const tileEmerald: React.CSSProperties = {
  background: "linear-gradient(135deg, #0E6937 0%, #178248 100%)",
  borderRadius: 34,
  border: "2px solid rgba(255, 255, 255, 0.35)",
  boxShadow: "0 24px 56px rgba(14, 105, 55, 0.26), inset 0 2px 3px rgba(255,255,255,0.3)",
  color: "#FFFFFF",
};

const appIconGreen: React.CSSProperties = {
  borderRadius: 16,
  background: "linear-gradient(145deg, #1E9C58 0%, #0D6B37 100%)",
  boxShadow: "0 8px 18px rgba(14, 105, 55, 0.28), inset 0 2px 3px rgba(255,255,255,0.45)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  flexShrink: 0,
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
 * Shared 16-20 tight organic OHLC candlestick component with smooth progressive wave + pop springs.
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
  rrBox?: { tp: number; entry: number; sl: number; slFrame: number; tpFrame: number };
  focusPairIndex?: number;
  focusStartFrame?: number;
  markerDot?: { idx: number; label?: string; triggerFrame: number; color?: string };
  secondDot?: { idx: number; label?: string; triggerFrame: number; color?: string };
  volume?: { values: readonly number[]; spikeIdx: number; startFrame: number; burstFrames: number };
}> = ({
  candles,
  startFrame,
  burstFrames,
  minP,
  maxP,
  w = 780,
  h = 300,
  padR = 114,
  levels = [],
  zone,
  rrBox,
  focusPairIndex,
  focusStartFrame = 30,
  markerDot,
  secondDot,
  volume,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const padL = 14;
  const padY = 18;
  const plotW = w - padL - padR;
  const fullPlotH = h - padY * 2;
  const chartH = volume ? fullPlotH * 0.72 : fullPlotH;
  const py = (p: number) => padY + (1 - (p - minP) / Math.max(1, maxP - minP)) * chartH;
  const step = plotW / candles.length;
  const bodyW = Math.max(8, step * 0.7);
  const pulse = (Math.sin(frame * 0.2) + 1) * 0.5;
  const guideProg = momentumStep(frame, startFrame, startFrame + Math.round(burstFrames * 0.6), "whipInOut");

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ width: "100%", height: "auto", display: "block" }}>
      {zone && (
        <rect
          x={padL}
          y={py(zone.top)}
          width={plotW * guideProg}
          height={Math.max(8, py(zone.bottom) - py(zone.top))}
          rx={6}
          fill={zone.fill}
        />
      )}

      {rrBox && (() => {
        const entryCandleGrow = graphStagger(frame, startFrame, burstFrames, 14, candles.length, fps, "snapInOut", STYLE_THEME.springs.pop);
        const startGate = interpolate(entryCandleGrow, [0.55, 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const slP = momentumStep(frame, rrBox.slFrame, rrBox.slFrame + 42, "whipInOut") * startGate;
        const tpP = momentumStep(frame, rrBox.tpFrame, rrBox.tpFrame + 52, "whipInOut") * startGate;
        const boxX = padL + 14 * step;
        const boxW = w - padR - boxX - 4;
        const enY = py(rrBox.entry);
        const tpY = py(rrBox.tp);
        const slY = py(rrBox.sl);
        return (
          <g>
            <rect
              x={boxX}
              y={enY - (enY - tpY) * tpP}
              width={boxW * Math.min(1, tpP * 1.4)}
              height={Math.max(0, (enY - tpY) * tpP)}
              rx={5}
              fill="rgba(21, 128, 61, 0.16)"
            />
            <rect
              x={boxX}
              y={enY}
              width={boxW * Math.min(1, slP * 1.4)}
              height={Math.max(0, (slY - enY) * slP)}
              rx={5}
              fill="rgba(220, 38, 38, 0.15)"
            />
          </g>
        );
      })()}

      {[0.25, 0.55, 0.85].map((r, i) => (
        <line
          key={i}
          x1={padL}
          y1={padY + r * chartH}
          x2={w - padR}
          y2={padY + r * chartH}
          stroke="rgba(17,45,32,0.08)"
          strokeDasharray="4 5"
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
              strokeWidth={1.8}
              strokeDasharray="6 5"
            />
            {lv.pill && (
              <rect
                x={w - padR + 8}
                y={y - 13}
                width={padR - 12}
                height={26}
                rx={13}
                fill={lv.bg || (lv.c === "#DC2626" ? "#FEE2E2" : "#DCFCE7")}
              />
            )}
            <text
              x={lv.pill ? w - padR + 8 + (padR - 12) / 2 : w - padR + 10}
              y={y + 5}
              textAnchor={lv.pill ? "middle" : "start"}
              fontSize={13.5}
              fontWeight={800}
              fill={lv.tc}
            >
              {lv.l}
            </text>
          </g>
        );
      })}

      {candles.map(([o, hi, lo, c], i) => {
        const grow = graphStagger(frame, startFrame, burstFrames, i, candles.length, fps, "snapInOut", STYLE_THEME.springs.pop);
        if (grow <= 0.005) return null;
        const bull = c >= o;
        const col = bull ? "#15803D" : "#DC2626";
        const cx = padL + (i + 0.5) * step;
        const bTop = py(Math.max(o, c));
        const bBot = py(Math.min(o, c));
        const bh = Math.max(3.5, bBot - bTop);
        const midY = (bTop + bBot) / 2;
        return (
          <g key={i} transform={`translate(${cx}, ${midY}) scale(1, ${grow}) translate(${-cx}, ${-midY})`}>
            <line x1={cx} y1={py(hi)} x2={cx} y2={py(lo)} stroke={col} strokeWidth={2.2} strokeLinecap="round" />
            <rect x={cx - bodyW / 2} y={bTop} width={bodyW} height={bh} rx={2.5} fill={col} />
          </g>
        );
      })}

      {volume &&
        volume.values.map((v, i) => {
          const vGrow = graphStagger(
            frame,
            volume.startFrame,
            volume.burstFrames,
            i,
            volume.values.length,
            fps,
            "snapInOut",
            STYLE_THEME.springs.pop
          );
          const vh = Math.max(3, v * (fullPlotH * 0.21) * vGrow);
          const cx = padL + (i + 0.5) * step;
          const isSpike = i === volume.spikeIdx;
          return (
            <rect
              key={`vol-${i}`}
              x={cx - bodyW / 2}
              y={h - 6 - vh}
              width={bodyW}
              height={vh}
              rx={2.5}
              fill={isSpike ? "#15803D" : "rgba(17, 45, 32, 0.24)"}
            />
          );
        })}

      {focusPairIndex !== undefined && (() => {
        const pairGrow = graphStagger(frame, startFrame, burstFrames, focusPairIndex + 1, candles.length, fps, "snapInOut", STYLE_THEME.springs.pop);
        const gate = interpolate(pairGrow, [0.55, 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const fp = momentumStep(frame, focusStartFrame, focusStartFrame + 38, "whipInOut") * gate;
        if (fp <= 0.02) return null;
        const rx = padL + (focusPairIndex - 0.15) * step;
        const rw = step * 2.3;
        const perim = 2 * (rw + (chartH - 34));
        return (
          <rect
            x={rx}
            y={padY + 18}
            width={rw}
            height={chartH - 34}
            rx={12}
            fill="rgba(21, 128, 61, 0.08)"
            stroke="#15803D"
            strokeWidth={2.8}
            strokeDasharray={perim}
            strokeDashoffset={perim * (1 - fp)}
          />
        );
      })()}

      {markerDot && (() => {
        const candleGrow = graphStagger(frame, startFrame, burstFrames, markerDot.idx, candles.length, fps, "snapInOut", STYLE_THEME.springs.pop);
        const candleGate = interpolate(candleGrow, [0.7, 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const mp = springStep(frame, markerDot.triggerFrame, fps, STYLE_THEME.springs.pop) * candleGate;
        if (mp <= 0.04) return null;
        const mc = candles[markerDot.idx];
        const mx = padL + (markerDot.idx + 0.5) * step;
        const my = py(mc[3]);
        const col = markerDot.color || "#15803D";
        return (
          <g opacity={mp} transform={`translate(${mx}, ${my}) scale(${mp}) translate(${-mx}, ${-my})`}>
            <circle cx={mx} cy={my} r={12 + pulse * 6} fill="rgba(21, 128, 61, 0.22)" />
            <circle cx={mx} cy={my} r={6.5} fill={col} stroke="#FFFFFF" strokeWidth={2.2} />
          </g>
        );
      })()}

      {secondDot && (() => {
        const candleGrow = graphStagger(frame, startFrame, burstFrames, secondDot.idx, candles.length, fps, "snapInOut", STYLE_THEME.springs.pop);
        const candleGate = interpolate(candleGrow, [0.7, 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const sp = springStep(frame, secondDot.triggerFrame, fps, STYLE_THEME.springs.pop) * candleGate;
        if (sp <= 0.04) return null;
        const sc = candles[secondDot.idx];
        const sx = padL + (secondDot.idx + 0.5) * step;
        const sy = py(sc[3]);
        const col = secondDot.color || "#0F6C3A";
        return (
          <g opacity={sp} transform={`translate(${sx}, ${sy}) scale(${sp}) translate(${-sx}, ${-sy})`}>
            <circle cx={sx} cy={sy} r={12 + pulse * 6} fill="rgba(15, 108, 58, 0.22)" />
            <circle cx={sx} cy={sy} r={6.5} fill={col} stroke="#FFFFFF" strokeWidth={2.2} />
          </g>
        );
      })()}
    </svg>
  );
};

/* ============================================================================
 * SHARED CANDLE SEQUENCES (16-20 tight organic OHLC candles)
 * ============================================================================ */
const BULL_18: readonly OhlcTuple[] = [
  [154, 156, 148, 150],
  [150, 152, 145, 146],
  [146, 148, 139, 141],
  [141, 143, 136, 137],
  [137, 140, 134, 139],
  [139, 141, 130, 131],
  [131, 133, 125, 126],
  [126, 128, 120, 122],
  [122, 125, 116, 118],
  [118, 120, 112, 113],
  [113, 115, 107, 108],
  [108, 111, 103, 105],
  [105, 107, 101, 102],
  [102, 104, 98, 99],   // idx 13: Small Red before engulfing
  [99, 120, 97, 118],   // idx 14: Giant Green Bullish Engulfing
  [118, 125, 115, 123], // idx 15: Green confirmation
  [123, 132, 121, 130],
  [130, 140, 128, 138],
];

const BEAR_16: readonly OhlcTuple[] = [
  [100, 104, 98, 103],
  [103, 109, 101, 108],
  [108, 112, 105, 107],
  [107, 115, 106, 114],
  [114, 120, 112, 119],
  [119, 124, 116, 122],
  [122, 128, 120, 127],
  [127, 132, 125, 131],
  [131, 137, 129, 136],
  [136, 141, 134, 140],
  [140, 145, 138, 144],
  [144, 148, 142, 147], // idx 11: Small Green at resistance
  [147, 149, 127, 128], // idx 12: Giant Red Bearish Engulfing
  [128, 131, 120, 122], // idx 13: Red confirmation
  [122, 124, 112, 114],
  [114, 116, 105, 107],
];

/* ============================================================================
 * SCENE 1 — D23A: HOOK ENGULFING ZOOM (0ms - 6500ms)
 * ============================================================================ */
export const D23A: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // VO: 0.0-1.9s "Candle ini menelan candle sebelumnya" -> engulf at frame 38-68
  // 2.2-4.6s "Ini sinyal kuat yang sering dipakai trader profesional" -> zoom reticle lock
  // 5.1-6.4s "Namanya Engulfing" -> bottom badge spring
  const engulfRecoil = impactRecoil(frame, 44, fps, 1.0);
  const badgePop = springStep(frame, 146, fps, STYLE_THEME.springs.pop);

  return (
    <CameraRig
      keyframes={[
        { ms: 0, zoom: 0.94, y: 16, rotateX: 2.5 },
        { ms: 2000, zoom: 1.06, x: 14, y: -4, rotateX: 0, curve: "snapInOut" },
        { ms: 4600, zoom: 1.14, x: 32, y: 8, rotateY: -2, curve: "whipInOut" },
        { ms: 6200, zoom: 1.02, x: 0, y: 0, rotateY: 0, curve: "snapInOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={0.3}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ ...appIconGreen, width: 34, height: 34, borderRadius: 11 }}>
                <BarChart2 size={18} color="#FFFFFF" />
              </div>
              <span style={{ fontSize: 20, fontWeight: 900, letterSpacing: "0.06em", color: "#0F6C3A" }}>
                SINYAL TREDER PRO
              </span>
            </div>
            <span
              style={{
                background: "#15803D",
                color: "#FFFFFF",
                borderRadius: 999,
                padding: "7px 16px",
                fontSize: 16,
                fontWeight: 900,
                transform: `scale(${0.86 + 0.14 * badgePop})`,
              }}
            >
              ENGULFING
            </span>
          </div>
        </DepthLayer>

        <DepthLayer depth={0.7}>
          <div style={{ ...crystalShell, padding: 26, transform: `scale(${engulfRecoil.scale}) translateY(${engulfRecoil.y}px)` }}>
            <div style={{ ...crystalWell, padding: "14px 12px", marginBottom: 18 }}>
              <OhlcStaggerChart
                candles={BULL_18}
                startFrame={2}
                burstFrames={88}
                minP={94}
                maxP={158}
                h={320}
                padR={106}
                focusPairIndex={13}
                focusStartFrame={54}
                markerDot={{ idx: 14, triggerFrame: 48 }}
                levels={[{ p: 118, l: "ENGULF", c: "#15803D", tc: "#0F6C3A", pill: true }]}
              />
            </div>

            <VoSyncedReveal triggerMs={1800} direction="up" floatAmp={2}>
              <div style={{ ...tileMint, padding: "18px 22px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 900, color: "#0F6C3A" }}>POLA PEMBALIKAN UTAMA</div>
                  <div style={{ fontSize: 23, fontWeight: 900, color: "#111815" }}>Candle #15 Menelan #14 Utuh</div>
                </div>
                <span style={{ background: "#A7E7C2", color: "#0E5A31", borderRadius: 999, padding: "8px 16px", fontSize: 16, fontWeight: 900 }}>
                  REVERSAL
                </span>
              </div>
            </VoSyncedReveal>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* ============================================================================
 * SCENE 2 — D23B: BODY COVERAGE ANATOMY (6500ms - 13333ms)
 * ============================================================================ */
export const D23B: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // VO: 6.6-9.5s ("body candle kedua") -> Body 1 lands (frames 10..48), dashed rails draw (frames 46..90)
  // 10.0-11.9s ("menutup seluruh body candle pertama") -> Body 2 expands smoothly vertically (frames 82..142 = 2.0s!)
  const body1Prog = springStep(frame, 10, fps, STYLE_THEME.springs.pop);
  const guideProg = momentumStep(frame, 42, 86, "whipInOut");
  const body2Prog = momentumStep(frame, 80, 144, "whipInOut");
  const checkPop = springStep(frame, 142, fps, STYLE_THEME.springs.pop);

  const b2Top = interpolate(body2Prog, [0, 1], [176, 62]);
  const b2Bot = interpolate(body2Prog, [0, 1], [176, 264]);

  return (
    <CameraRig
      keyframes={[
        { ms: 0, zoom: 0.94, y: 14 },
        { ms: 2600, zoom: 1.05, x: -10, y: -4, curve: "snapInOut" },
        { ms: 4800, zoom: 1.11, x: 12, y: 4, rotateY: -2, curve: "whipInOut" },
        { ms: 6500, zoom: 1.02, x: 0, y: 0, rotateY: 0, curve: "snapInOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={0.3}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
            <span style={{ fontSize: 20, fontWeight: 900, letterSpacing: "0.06em", color: "#0F6C3A" }}>
              ATURAN ANATOMI ENGULFING
            </span>
            <span style={{ background: "#DCFCE7", color: "#0F6C3A", borderRadius: 999, padding: "7px 16px", fontSize: 15, fontWeight: 900 }}>
              SYARAT WAJIB
            </span>
          </div>
        </DepthLayer>

        <DepthLayer depth={0.7}>
          <div style={{ ...crystalShell, padding: 28 }}>
            <div style={{ ...crystalWell, padding: "20px 18px", marginBottom: 20 }}>
              <svg width={760} height={330} viewBox="0 0 760 330" style={{ width: "100%", height: "auto" }}>
                {/* Dashed envelope brackets from Body 1 top & bottom */}
                <line
                  x1={110}
                  y1={116}
                  x2={110 + 530 * guideProg}
                  y2={116}
                  stroke="#15803D"
                  strokeWidth={2.5}
                  strokeDasharray="9 7"
                />
                <line
                  x1={110}
                  y1={234}
                  x2={110 + 530 * guideProg}
                  y2={234}
                  stroke="#15803D"
                  strokeWidth={2.5}
                  strokeDasharray="9 7"
                />

                {/* Candle 1 (Small Red) */}
                <g transform={`translate(220, 175) scale(${body1Prog}) translate(-220, -175)`} opacity={body1Prog}>
                  <line x1={220} y1={90} x2={220} y2={260} stroke="#DC2626" strokeWidth={7} strokeLinecap="round" />
                  <rect x={165} y={116} width={110} height={118} rx={10} fill="#DC2626" />
                  <text x={220} y={300} textAnchor="middle" fontSize={19} fontWeight={900} fill="#991B1B">
                    BODY 1
                  </text>
                </g>

                {/* Candle 2 (Large Green engulfing top & bottom rails) */}
                <g opacity={body2Prog > 0.02 ? 1 : 0}>
                  <line
                    x1={470}
                    y1={interpolate(body2Prog, [0, 1], [176, 30])}
                    x2={470}
                    y2={interpolate(body2Prog, [0, 1], [176, 294])}
                    stroke="#15803D"
                    strokeWidth={7}
                    strokeLinecap="round"
                  />
                  <rect x={402} y={b2Top} width={136} height={Math.max(4, b2Bot - b2Top)} rx={12} fill="#15803D" />
                  <text x={470} y={322} textAnchor="middle" fontSize={19} fontWeight={900} fill="#0F6C3A">
                    BODY 2 (100%)
                  </text>
                </g>

                {/* UTUH Check badge */}
                <g opacity={checkPop} transform={`translate(645, 175) scale(${checkPop}) translate(-645, -175)`}>
                  <rect x={575} y={150} width={140} height={46} rx={23} fill="#DCFCE7" stroke="#15803D" strokeWidth={2} />
                  <text x={645} y={180} textAnchor="middle" fontSize={20} fontWeight={900} fill="#0F6C3A">
                    UTUH ✓
                  </text>
                </g>
              </svg>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <VoSyncedReveal triggerMs={sceneStartMs + 4200} sceneStartMs={sceneStartMs} direction="left">
                <div style={{ ...tileMint, padding: "16px 20px", display: "flex", alignItems: "center", gap: 12 }}>
                  <TrendingUp size={24} color="#15803D" />
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 900, color: "#0F6C3A" }}>BENTUK #1</div>
                    <div style={{ fontSize: 20, fontWeight: 900, color: "#111815" }}>Bullish Engulfing</div>
                  </div>
                </div>
              </VoSyncedReveal>
              <VoSyncedReveal triggerMs={sceneStartMs + 4800} sceneStartMs={sceneStartMs} direction="right">
                <div style={{ ...tileRose, padding: "16px 20px", display: "flex", alignItems: "center", gap: 12 }}>
                  <TrendingDown size={24} color="#DC2626" />
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 900, color: "#991B1B" }}>BENTUK #2</div>
                    <div style={{ fontSize: 20, fontWeight: 900, color: "#B91C1C" }}>Bearish Engulfing</div>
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

/* ============================================================================
 * SCENE 3 — D23C: BULLISH ENGULFING ASYMMETRIC SPLIT (13333ms - 19733ms)
 * ============================================================================ */
export const D23C: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // VO: 13.4-19.6s -> candles build calmly over frames 4..160 (5.3s); engulf surge at frame 76 (recoil); buyPower climbs 0->78% over frames 95..165
  const powerProg = momentumStep(frame, 88, 162, "whipInOut");
  const powerVal = Math.round(78 * powerProg);
  const recoil = impactRecoil(frame, 82, fps, 0.95);

  return (
    <CameraRig
      keyframes={[
        { ms: 0, zoom: 0.94, y: 14 },
        { ms: 2600, zoom: 1.07, x: -18, y: 4, rotateY: 2, curve: "snapInOut" },
        { ms: 5400, zoom: 1.02, x: 14, y: -4, rotateY: 0, curve: "whipInOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={0.3}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
            <span style={{ fontSize: 20, fontWeight: 900, letterSpacing: "0.06em", color: "#0F6C3A" }}>
              BENTUK #1 • BULLISH ENGULFING
            </span>
            <span style={{ background: "#15803D", color: "#FFFFFF", borderRadius: 999, padding: "7px 16px", fontSize: 15, fontWeight: 900 }}>
              POTENSI NAIK ↑
            </span>
          </div>
        </DepthLayer>

        <DepthLayer depth={0.7}>
          <div style={{ ...crystalShell, padding: 26, transform: `scale(${recoil.scale}) translateY(${recoil.y}px)` }}>
            <div style={{ display: "grid", gridTemplateColumns: "1.38fr 0.82fr", gap: 18, alignItems: "stretch" }}>
              <div style={{ ...crystalWell, padding: "12px 10px", display: "flex", alignItems: "center" }}>
                <OhlcStaggerChart
                  candles={BULL_18.slice(2)}
                  startFrame={4}
                  burstFrames={105}
                  minP={94}
                  maxP={150}
                  w={490}
                  h={340}
                  padR={86}
                  zone={{ top: 105, bottom: 95, fill: "rgba(21,128,61,0.16)" }}
                  levels={[
                    { p: 138, l: "NAIK ↑", c: "#15803D", tc: "#0F6C3A", pill: true },
                    { p: 99, l: "SUPP", c: "#0F6C3A", tc: "#0F6C3A", pill: true },
                  ]}
                  markerDot={{ idx: 12, triggerFrame: 78 }}
                />
              </div>

              <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 16 }}>
                <VoSyncedReveal triggerMs={sceneStartMs + 1800} sceneStartMs={sceneStartMs} direction="right">
                  <div style={{ ...tileMint, padding: "22px 18px" }}>
                    <div style={{ fontSize: 14, fontWeight: 900, color: "#0F6C3A", marginBottom: 6 }}>TAKEOVER BUYER</div>
                    <div style={{ fontSize: 24, fontWeight: 900, color: "#111815", lineHeight: 1.2 }}>
                      Hijau Besar Telan Merah
                    </div>
                    <div style={{ fontSize: 15, fontWeight: 700, color: "#0E5A31", marginTop: 8 }}>
                      Penjual menyerah di area support
                    </div>
                  </div>
                </VoSyncedReveal>

                <div style={{ ...tileNeutral, padding: "22px 18px" }}>
                  <div style={{ fontSize: 14, fontWeight: 900, color: "#5E7266", marginBottom: 4 }}>BUY POWER</div>
                  <div style={{ fontSize: 48, fontWeight: 900, color: "#15803D", fontVariantNumeric: "tabular-nums", lineHeight: 1.05 }}>
                    +{powerVal}%
                  </div>
                  <div style={{ height: 10, borderRadius: 999, background: "rgba(15,108,58,0.12)", marginTop: 10, overflow: "hidden" }}>
                    <div style={{ width: `${powerVal}%`, height: "100%", borderRadius: 999, background: "#15803D" }} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* ============================================================================
 * SCENE 4 — D23D: BEARISH ENGULFING MIRROR SPLIT (19733ms - 26133ms)
 * ============================================================================ */
export const D23D: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const powerProg = momentumStep(frame, 88, 162, "whipInOut");
  const powerVal = Math.round(81 * powerProg);
  const recoil = impactRecoil(frame, 82, fps, 1.0);

  return (
    <CameraRig
      keyframes={[
        { ms: 0, zoom: 0.94, y: 14 },
        { ms: 2600, zoom: 1.07, x: 18, y: 4, rotateY: -2, curve: "snapInOut" },
        { ms: 5400, zoom: 1.02, x: -12, y: -4, rotateY: 0, curve: "whipInOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={0.3}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
            <span style={{ fontSize: 20, fontWeight: 900, letterSpacing: "0.06em", color: "#991B1B" }}>
              BENTUK #2 • BEARISH ENGULFING
            </span>
            <span style={{ background: "#DC2626", color: "#FFFFFF", borderRadius: 999, padding: "7px 16px", fontSize: 15, fontWeight: 900 }}>
              POTENSI TURUN ↓
            </span>
          </div>
        </DepthLayer>

        <DepthLayer depth={0.7}>
          <div style={{ ...crystalShell, padding: 26, transform: `scale(${recoil.scale}) translateY(${recoil.y}px)` }}>
            <div style={{ display: "grid", gridTemplateColumns: "0.82fr 1.38fr", gap: 18, alignItems: "stretch" }}>
              <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 16 }}>
                <VoSyncedReveal triggerMs={sceneStartMs + 1800} sceneStartMs={sceneStartMs} direction="left">
                  <div style={{ ...tileRose, padding: "22px 18px" }}>
                    <div style={{ fontSize: 14, fontWeight: 900, color: "#991B1B", marginBottom: 6 }}>TAKEOVER SELLER</div>
                    <div style={{ fontSize: 24, fontWeight: 900, color: "#111815", lineHeight: 1.2 }}>
                      Merah Besar Telan Hijau
                    </div>
                    <div style={{ fontSize: 15, fontWeight: 700, color: "#B91C1C", marginTop: 8 }}>
                      Pembeli ditolak di atap resistance
                    </div>
                  </div>
                </VoSyncedReveal>

                <div style={{ ...tileNeutral, padding: "22px 18px" }}>
                  <div style={{ fontSize: 14, fontWeight: 900, color: "#5E7266", marginBottom: 4 }}>SELL POWER</div>
                  <div style={{ fontSize: 48, fontWeight: 900, color: "#DC2626", fontVariantNumeric: "tabular-nums", lineHeight: 1.05 }}>
                    -{powerVal}%
                  </div>
                  <div style={{ height: 10, borderRadius: 999, background: "rgba(220,38,38,0.12)", marginTop: 10, overflow: "hidden" }}>
                    <div style={{ width: `${powerVal}%`, height: "100%", borderRadius: 999, background: "#DC2626" }} />
                  </div>
                </div>
              </div>

              <div style={{ ...crystalWell, padding: "12px 10px", display: "flex", alignItems: "center" }}>
                <OhlcStaggerChart
                  candles={BEAR_16}
                  startFrame={4}
                  burstFrames={105}
                  minP={96}
                  maxP={152}
                  w={490}
                  h={340}
                  padR={86}
                  zone={{ top: 150, bottom: 142, fill: "rgba(220,38,38,0.15)" }}
                  levels={[
                    { p: 146, l: "RESIS", c: "#B91C1C", tc: "#991B1B", pill: true },
                    { p: 107, l: "TURUN", c: "#DC2626", tc: "#991B1B", pill: true },
                  ]}
                  markerDot={{ idx: 12, triggerFrame: 78, color: "#DC2626" }}
                />
              </div>
            </div>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* ============================================================================
 * SCENE 5 — D23E: SYARAT #1 VALID VS SINYAL PALSU (26133ms - 35267ms)
 * ============================================================================ */
const SIDEWAYS_14: readonly OhlcTuple[] = [
  [120, 124, 117, 123],
  [123, 125, 118, 119],
  [119, 124, 117, 122],
  [122, 126, 118, 120],
  [120, 123, 115, 116],
  [116, 126, 114, 125], // fake engulfing inside flat noise
  [125, 127, 119, 120],
  [120, 123, 117, 121],
  [121, 124, 116, 117],
  [117, 122, 115, 120],
  [120, 124, 117, 122],
  [122, 125, 118, 119],
  [119, 123, 116, 121],
  [121, 124, 117, 118],
];

export const D23E: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // VO: 26.2-30.7s ("jangan asal masuk... bukan jebakan palsu") -> build both charts calmly across frames 8..160 (5.0s!)
  // 31.0-35.1s ("wajib muncul di area support/resistance setelah tren yang jelas") -> highlight left VALID & dim right PALSU
  const validBadge = springStep(frame, 148, fps, STYLE_THEME.springs.pop);
  const badDim = interpolate(frame, [130, 175], [1, 0.72], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const recoil = impactRecoil(frame, 152, fps, 0.8);

  return (
    <CameraRig
      keyframes={[
        { ms: 0, zoom: 0.94, y: 14 },
        { ms: 3200, zoom: 1.05, x: 18, y: 4, curve: "snapInOut" },
        { ms: 6200, zoom: 1.1, x: -20, y: -4, rotateY: 2, curve: "whipInOut" },
        { ms: 8800, zoom: 1.02, x: 0, y: 0, rotateY: 0, curve: "snapInOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={0.3}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
            <span style={{ fontSize: 20, fontWeight: 900, letterSpacing: "0.06em", color: "#0F6C3A" }}>
              SYARAT #1 • TREN &amp; AREA S/R
            </span>
            <span style={{ background: "#FEE2E2", color: "#B91C1C", borderRadius: 999, padding: "7px 16px", fontSize: 15, fontWeight: 900 }}>
              FILTER SINYAL PALSU
            </span>
          </div>
        </DepthLayer>

        <DepthLayer depth={0.7}>
          <div style={{ ...crystalShell, padding: 26, transform: `scale(${recoil.scale}) translateY(${recoil.y}px)` }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
              {/* LEFT: VALID at Support */}
              <div style={{ ...tileMint, padding: "20px 16px", borderWidth: 2 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <CheckCircle2 size={22} color="#15803D" />
                    <span style={{ fontSize: 20, fontWeight: 900, color: "#0F6C3A" }}>VALID ✓</span>
                  </div>
                  <span
                    style={{
                      background: "#15803D",
                      color: "#FFFFFF",
                      borderRadius: 999,
                      padding: "4px 12px",
                      fontSize: 13,
                      fontWeight: 900,
                      transform: `scale(${0.86 + 0.14 * validBadge})`,
                    }}
                  >
                    DI SUPPORT
                  </span>
                </div>

                <div style={{ ...crystalWell, padding: 8, marginBottom: 12, background: "rgba(255,255,255,0.72)" }}>
                  <OhlcStaggerChart
                    candles={BULL_18.slice(2, 16)}
                    startFrame={8}
                    burstFrames={152}
                    minP={94}
                    maxP={148}
                    w={340}
                    h={230}
                    padR={12}
                    zone={{ top: 106, bottom: 95, fill: "rgba(21,128,61,0.18)" }}
                    markerDot={{ idx: 12, triggerFrame: 145 }}
                  />
                </div>

                <div style={{ fontSize: 18, fontWeight: 900, color: "#111815" }}>Setelah Tren Jelas</div>
                <div style={{ fontSize: 15, fontWeight: 700, color: "#0E5A31", marginTop: 2 }}>
                  Muncul tepat di area Support / Resistance
                </div>
              </div>

              {/* RIGHT: FALSE SIGNAL in Sideways */}
              <div style={{ ...tileRose, padding: "20px 16px", opacity: badDim }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <XCircle size={22} color="#DC2626" />
                    <span style={{ fontSize: 20, fontWeight: 900, color: "#B91C1C" }}>PALSU ✕</span>
                  </div>
                  <span style={{ background: "#FEE2E2", color: "#991B1B", borderRadius: 999, padding: "4px 12px", fontSize: 13, fontWeight: 900 }}>
                    SIDEWAYS
                  </span>
                </div>

                <div style={{ ...crystalWell, padding: 8, marginBottom: 12, background: "rgba(255,255,255,0.72)" }}>
                  <OhlcStaggerChart
                    candles={SIDEWAYS_14}
                    startFrame={14}
                    burstFrames={148}
                    minP={110}
                    maxP={132}
                    w={340}
                    h={230}
                    padR={12}
                  />
                </div>

                <div style={{ fontSize: 18, fontWeight: 900, color: "#B91C1C" }}>Di Tengah Pasar Datar</div>
                <div style={{ fontSize: 15, fontWeight: 700, color: "#991B1B", marginTop: 2 }}>
                  Rawan fake signal tanpa struktur tren
                </div>
              </div>
            </div>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* ============================================================================
 * SCENE 6 — D23F: SYARAT #2 RASIO BODY ≥ 1.5x (35267ms - 38467ms -> 3.57s)
 * ============================================================================ */
export const D23F: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Unhurried 2.4s progression inside 3.57s scene: 3 columns grow calmly from 0 + quality gauge sweeps 0->92%
  const col1 = springStep(frame, 6, fps, STYLE_THEME.springs.snappy);
  const col2 = springStep(frame, 18, fps, STYLE_THEME.springs.snappy);
  const col3 = springStep(frame, 30, fps, STYLE_THEME.springs.pop);
  const barProg = momentumStep(frame, 16, 76, "whipInOut");
  const scorePct = Math.round(92 * barProg);

  return (
    <CameraRig
      keyframes={[
        { ms: 0, zoom: 0.95, y: 12 },
        { ms: 1600, zoom: 1.07, x: 16, y: -4, curve: "snapInOut" },
        { ms: 3200, zoom: 1.02, x: 0, y: 0, curve: "snapInOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={0.3}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
            <span style={{ fontSize: 20, fontWeight: 900, letterSpacing: "0.06em", color: "#0F6C3A" }}>
              SYARAT #2 • UKURAN BODY CANDLE
            </span>
            <span style={{ background: "#DCFCE7", color: "#0F6C3A", borderRadius: 999, padding: "7px 16px", fontSize: 15, fontWeight: 900 }}>
              RASIO IMPULS
            </span>
          </div>
        </DepthLayer>

        <DepthLayer depth={0.7}>
          <div style={{ ...crystalShell, padding: 28 }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 22 }}>
              <div style={{ ...tileRose, padding: "20px 14px", textAlign: "center", opacity: col1, transform: `translateY(${(1 - col1) * 24}px)` }}>
                <div style={{ fontSize: 16, fontWeight: 900, color: "#B91C1C" }}>LEMAH ✕</div>
                <div style={{ height: 150, display: "flex", alignItems: "center", justifyContent: "center", gap: 14 }}>
                  <div style={{ width: 28, height: 76 * barProg, borderRadius: 5, background: "#DC2626" }} />
                  <div style={{ width: 28, height: 50 * barProg, borderRadius: 5, background: "#15803D" }} />
                </div>
                <div style={{ fontSize: 16, fontWeight: 800, color: "#991B1B" }}>Body #2 Kecil</div>
              </div>

              <div style={{ ...tileNeutral, padding: "20px 14px", textAlign: "center", opacity: col2, transform: `translateY(${(1 - col2) * 24}px)` }}>
                <div style={{ fontSize: 16, fontWeight: 900, color: "#5E7266" }}>RAGU ✕</div>
                <div style={{ height: 150, display: "flex", alignItems: "center", justifyContent: "center", gap: 14 }}>
                  <div style={{ width: 28, height: 68 * barProg, borderRadius: 5, background: "#DC2626" }} />
                  <div style={{ width: 28, height: 70 * barProg, borderRadius: 5, background: "#15803D" }} />
                </div>
                <div style={{ fontSize: 16, fontWeight: 800, color: "#5E7266" }}>Hampir Sama</div>
              </div>

              <div
                style={{
                  ...tileMint,
                  padding: "20px 14px",
                  textAlign: "center",
                  border: "2.5px solid #15803D",
                  opacity: col3,
                  transform: `translateY(${(1 - col3) * 24}px) scale(${0.95 + 0.05 * col3})`,
                }}
              >
                <div style={{ fontSize: 16, fontWeight: 900, color: "#0F6C3A" }}>VALID ✓</div>
                <div style={{ height: 150, display: "flex", alignItems: "center", justifyContent: "center", gap: 14 }}>
                  <div style={{ width: 28, height: 48 * barProg, borderRadius: 5, background: "#DC2626" }} />
                  <div style={{ width: 34, height: 128 * barProg, borderRadius: 6, background: "#15803D" }} />
                </div>
                <div style={{ fontSize: 16, fontWeight: 900, color: "#0F6C3A" }}>Body #2 ≥ 1,5×</div>
              </div>
            </div>

            <div style={{ ...tileNeutral, padding: "18px 22px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 10 }}>
                <span style={{ fontSize: 19, fontWeight: 900, color: "#111815" }}>Skor Kekuatan Impuls Candle #2</span>
                <span style={{ fontSize: 28, fontWeight: 900, color: "#15803D", fontVariantNumeric: "tabular-nums" }}>
                  {scorePct}% KUAT
                </span>
              </div>
              <div style={{ height: 12, borderRadius: 999, background: "rgba(17,45,32,0.1)", overflow: "hidden" }}>
                <div style={{ width: `${scorePct}%`, height: "100%", borderRadius: 999, background: "linear-gradient(90deg, #6EE7B7, #15803D)" }} />
              </div>
            </div>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* ============================================================================
 * SCENE 7 — D23G: SYARAT #3 VOLUME SPIKE & KONFIRMASI (38467ms - 41933ms -> 3.93s)
 * ============================================================================ */
export const D23G: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // VO: "didukung volume, lalu tunggu konfirmasi candle berikutnya."
  const cfmRecoil = impactRecoil(frame, 58, fps, 0.9);
  const vols = [0.4, 0.35, 0.45, 0.3, 0.42, 0.38, 0.48, 0.4, 0.36, 0.44, 0.4, 0.5, 0.42, 0.55, 0.98, 0.85, 0.72, 0.68];

  return (
    <CameraRig
      keyframes={[
        { ms: 0, zoom: 0.94, y: 12 },
        { ms: 1800, zoom: 1.09, x: 24, y: 6, rotateY: -2, curve: "whipInOut" },
        { ms: 3400, zoom: 1.02, x: 0, y: 0, rotateY: 0, curve: "snapInOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={0.3}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <span style={{ fontSize: 20, fontWeight: 900, letterSpacing: "0.06em", color: "#0F6C3A" }}>
              SYARAT #3 • VOLUME &amp; KONFIRMASI
            </span>
            <span style={{ background: "#DCFCE7", color: "#0F6C3A", borderRadius: 999, padding: "7px 16px", fontSize: 15, fontWeight: 900 }}>
              2 TAHAP VALID
            </span>
          </div>
        </DepthLayer>

        <DepthLayer depth={0.7}>
          <div style={{ ...crystalShell, padding: 26, transform: `scale(${cfmRecoil.scale}) translateY(${cfmRecoil.y}px)` }}>
            <div style={{ ...crystalWell, padding: "12px 10px", marginBottom: 18 }}>
              <OhlcStaggerChart
                candles={BULL_18}
                startFrame={4}
                burstFrames={58}
                minP={94}
                maxP={158}
                h={330}
                padR={106}
                volume={{ values: vols, spikeIdx: 14, startFrame: 6, burstFrames: 56 }}
                markerDot={{ idx: 15, triggerFrame: 48 }}
                levels={[{ p: 123, l: "CFM ✓", c: "#15803D", tc: "#0F6C3A", pill: true }]}
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <VoSyncedReveal triggerMs={sceneStartMs + 200} sceneStartMs={sceneStartMs} direction="left">
                <div style={{ ...tileMint, padding: "16px 20px" }}>
                  <div style={{ fontSize: 14, fontWeight: 900, color: "#0F6C3A" }}>STEP 1 • VOLUME</div>
                  <div style={{ fontSize: 22, fontWeight: 900, color: "#111815" }}>Lonjakan Minat Buyer</div>
                </div>
              </VoSyncedReveal>
              <VoSyncedReveal triggerMs={sceneStartMs + 1400} sceneStartMs={sceneStartMs} direction="right">
                <div style={{ ...tileMint, padding: "16px 20px", border: "2px solid rgba(21,128,61,0.45)" }}>
                  <div style={{ fontSize: 14, fontWeight: 900, color: "#0F6C3A" }}>STEP 2 • KONFIRMASI</div>
                  <div style={{ fontSize: 22, fontWeight: 900, color: "#0F6C3A" }}>Candle #16 Lanjut Hijau</div>
                </div>
              </VoSyncedReveal>
            </div>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* ============================================================================
 * SCENE 8 — D23H: ENTRY CLOSE VS RETEST (41933ms - 48200ms -> 6.73s)
 * ============================================================================ */
const ENTRY_RETEST_16: readonly OhlcTuple[] = [
  [140, 142, 133, 135],
  [135, 137, 128, 129],
  [129, 132, 124, 126],
  [126, 128, 118, 119],
  [119, 122, 113, 114],
  [114, 116, 106, 107],
  [107, 110, 102, 103],
  [103, 105, 98, 99],   // idx 7: small red
  [99, 117, 97, 116],   // idx 8: Engulfing Close -> ENTRY A
  [116, 118, 107, 108], // idx 9: Retest dip 50% -> ENTRY B
  [108, 116, 106, 115],
  [115, 124, 114, 122],
  [122, 131, 120, 129],
  [129, 138, 127, 136],
  [136, 143, 134, 141],
  [141, 147, 139, 145],
];

export const D23H: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const closeActive = frame >= 66;
  const retestActive = frame >= 132;

  return (
    <CameraRig
      keyframes={[
        { ms: 0, zoom: 0.94, y: 14 },
        { ms: 2200, zoom: 1.07, x: -8, y: 2, curve: "snapInOut" },
        { ms: 4600, zoom: 1.12, x: 16, y: 6, rotateY: -2, curve: "whipInOut" },
        { ms: 6200, zoom: 1.02, x: 0, y: 0, rotateY: 0, curve: "snapInOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={0.3}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <span style={{ fontSize: 20, fontWeight: 900, letterSpacing: "0.06em", color: "#0F6C3A" }}>
              CARA ENTRY YANG BENAR
            </span>
            <span style={{ background: "#DCFCE7", color: "#0F6C3A", borderRadius: 999, padding: "7px 16px", fontSize: 15, fontWeight: 900 }}>
              2 PILIHAN ENTRY
            </span>
          </div>
        </DepthLayer>

        <DepthLayer depth={0.7}>
          <div style={{ ...crystalShell, padding: 26 }}>
            <div style={{ ...crystalWell, padding: "12px 10px", marginBottom: 18 }}>
              <OhlcStaggerChart
                candles={ENTRY_RETEST_16}
                startFrame={4}
                burstFrames={118}
                minP={93}
                maxP={150}
                h={316}
                padR={108}
                markerDot={{ idx: 8, triggerFrame: 56, color: "#0F6C3A" }}
                secondDot={{ idx: 9, triggerFrame: 112, color: "#15803D" }}
                levels={[
                  { p: 116, l: "CLOSE", c: "#0F6C3A", tc: "#0F6C3A", pill: true },
                  { p: 108, l: "RETEST", c: "#15803D", tc: "#0F6C3A", pill: true },
                ]}
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div style={{ ...tileNeutral, padding: "18px 20px", border: closeActive ? "2px solid #0F6C3A" : undefined }}>
                <div style={{ fontSize: 14, fontWeight: 900, color: "#0F6C3A" }}>OPSI A • AGRESIF</div>
                <div style={{ fontSize: 24, fontWeight: 900, color: "#111815", marginTop: 2 }}>Saat Close Engulfing</div>
                <div style={{ fontSize: 15, fontWeight: 700, color: "#5E7266", marginTop: 4 }}>Langsung masuk pas candle tutup</div>
              </div>

              <div style={{ ...tileMint, padding: "18px 20px", border: retestActive ? "2.5px solid #15803D" : undefined }}>
                <div style={{ fontSize: 14, fontWeight: 900, color: "#0F6C3A" }}>OPSI B • RETEST</div>
                <div style={{ fontSize: 24, fontWeight: 900, color: "#111815", marginTop: 2 }}>Tunggu Harga Retest</div>
                <div style={{ fontSize: 15, fontWeight: 700, color: "#0E5A31", marginTop: 4 }}>Stop loss jauh lebih ramping</div>
              </div>
            </div>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* ============================================================================
 * SCENE 9 — D23I: SL & TP 1:2 MATRIX (48200ms - 58367ms -> 10.63s)
 * ============================================================================ */
export const D23I: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // VO: 48.2-53.6s ("stop loss di bawah low / atas high") -> SL floor builds frames 45..135
  // 53.6-58.3s ("target take profit minimal 1:2") -> TP 2R ceiling expands frames 162..268 (3.5s smooth draw!)
  const slRecoil = impactRecoil(frame, 68, fps, 0.85);
  const tpPop = springStep(frame, 200, fps, STYLE_THEME.springs.pop);

  return (
    <CameraRig
      keyframes={[
        { ms: 0, zoom: 0.94, y: 14 },
        { ms: 3200, zoom: 1.07, x: -16, y: 12, rotateY: 2, curve: "snapInOut" },
        { ms: 7000, zoom: 1.11, x: 14, y: -12, rotateY: -2, curve: "whipInOut" },
        { ms: 10000, zoom: 1.02, x: 0, y: 0, rotateY: 0, curve: "snapInOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={0.3}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <span style={{ fontSize: 20, fontWeight: 900, letterSpacing: "0.06em", color: "#0F6C3A" }}>
              KALKULATOR STOP LOSS &amp; TP
            </span>
            <span
              style={{
                background: "#15803D",
                color: "#FFFFFF",
                borderRadius: 999,
                padding: "7px 16px",
                fontSize: 15,
                fontWeight: 900,
                transform: `scale(${0.86 + 0.14 * tpPop})`,
              }}
            >
              R:R MIN. 1:2
            </span>
          </div>
        </DepthLayer>

        <DepthLayer depth={0.7}>
          <div style={{ ...crystalShell, padding: 26, transform: `scale(${slRecoil.scale}) translateY(${slRecoil.y}px)` }}>
            <div style={{ display: "grid", gridTemplateColumns: "1.35fr 0.78fr", gap: 16, alignItems: "stretch" }}>
              <div style={{ ...crystalWell, padding: "12px 10px", display: "flex", alignItems: "center" }}>
                <OhlcStaggerChart
                  candles={BULL_18}
                  startFrame={4}
                  burstFrames={168}
                  minP={90}
                  maxP={150}
                  w={480}
                  h={360}
                  padR={84}
                  rrBox={{ tp: 138, entry: 118, sl: 97, slFrame: 95, tpFrame: 175 }}
                  levels={[
                    { p: 138, l: "TP 1:2", c: "#15803D", tc: "#0F6C3A", pill: true },
                    { p: 118, l: "ENTRY", c: "#0F6C3A", tc: "#0F6C3A", pill: true },
                    { p: 97, l: "SL 1R", c: "#DC2626", tc: "#991B1B", pill: true },
                  ]}
                  markerDot={{ idx: 14, triggerFrame: 105 }}
                />
              </div>

              <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 12 }}>
                <VoSyncedReveal triggerMs={sceneStartMs + 5400} sceneStartMs={sceneStartMs} direction="right">
                  <div style={{ ...tileMint, padding: "16px 14px" }}>
                    <div style={{ fontSize: 13, fontWeight: 900, color: "#0F6C3A" }}>TAKE PROFIT (2R)</div>
                    <div style={{ fontSize: 22, fontWeight: 900, color: "#15803D" }}>Min 1:2 / Resist</div>
                    <div style={{ fontSize: 13.5, fontWeight: 700, color: "#0E5A31", marginTop: 2 }}>2× jarak risiko</div>
                  </div>
                </VoSyncedReveal>

                <VoSyncedReveal triggerMs={sceneStartMs + 2800} sceneStartMs={sceneStartMs} direction="right">
                  <div style={{ ...tileNeutral, padding: "16px 14px" }}>
                    <div style={{ fontSize: 13, fontWeight: 900, color: "#5E7266" }}>ENTRY POIN</div>
                    <div style={{ fontSize: 21, fontWeight: 900, color: "#111815" }}>Close / Retest</div>
                  </div>
                </VoSyncedReveal>

                <VoSyncedReveal triggerMs={sceneStartMs + 400} sceneStartMs={sceneStartMs} direction="right">
                  <div style={{ ...tileRose, padding: "16px 14px" }}>
                    <div style={{ fontSize: 13, fontWeight: 900, color: "#991B1B" }}>STOP LOSS (1R)</div>
                    <div style={{ fontSize: 20, fontWeight: 900, color: "#B91C1C" }}>Bawah Low / Atas High</div>
                  </div>
                </VoSyncedReveal>
              </div>
            </div>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* ============================================================================
 * SCENE 10 — D23J: CASE #1 EMAS H1 SUPPORT TERMINAL (58367ms - 70067ms -> 12.07s)
 * ============================================================================ */
const CASE_SUPPORT_20: readonly OhlcTuple[] = [
  [154, 156, 148, 150],
  [150, 152, 144, 145],
  ...BULL_18.slice(0, 16),
  [123, 132, 121, 130],
  [130, 144, 128, 142], // hits TP 1:2 cleanly!
];

export const D23J: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // VO: 58.4-70.0s (11.6s total) -> 20 candles build calmly across 330 frames (11s!)
  const tpPop = springStep(frame, 295, fps, STYLE_THEME.springs.pop);

  return (
    <CameraRig
      keyframes={[
        { ms: 0, zoom: 0.94, y: 14 },
        { ms: 4200, zoom: 1.06, x: -16, y: 6, curve: "snapInOut" },
        { ms: 8400, zoom: 1.12, x: 22, y: -8, rotateY: -2, curve: "whipInOut" },
        { ms: 11200, zoom: 1.02, x: 0, y: 0, rotateY: 0, curve: "snapInOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={0.7}>
          <div style={{ ...tileEmerald, padding: 26 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 800, color: "#A7F3D0", letterSpacing: "0.06em" }}>
                  STUDI KASUS #1 • EMAS / INDEKS SAHAM
                </div>
                <div style={{ fontSize: 27, fontWeight: 900, color: "#FFFFFF" }}>
                  Rebound Support + Konfirmasi
                </div>
              </div>
              <span
                style={{
                  background: "#FFFFFF",
                  color: "#0E6937",
                  borderRadius: 999,
                  padding: "7px 16px",
                  fontSize: 15,
                  fontWeight: 900,
                  transform: `scale(${0.86 + 0.14 * tpPop})`,
                }}
              >
                TP 1:2 ✓
              </span>
            </div>

            <div style={{ ...tileNeutral, padding: "14px 12px", borderRadius: 24, marginBottom: 18 }}>
              <OhlcStaggerChart
                candles={CASE_SUPPORT_20}
                startFrame={6}
                burstFrames={235}
                minP={94}
                maxP={158}
                h={320}
                padR={112}
                zone={{ top: 105, bottom: 95, fill: "rgba(21,128,61,0.16)" }}
                levels={[
                  { p: 142, l: "TP 1:2 ✓", c: "#15803D", tc: "#0F6C3A", pill: true },
                  { p: 99, l: "SUPPORT", c: "#0F6C3A", tc: "#0F6C3A", pill: true },
                ]}
                markerDot={{ idx: 16, triggerFrame: 175 }}
                secondDot={{ idx: 19, triggerFrame: 225 }}
              />
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 17, fontWeight: 800 }}>
              <span>✓ Engulfing di Support + Lanjutan</span>
              <span style={{ color: "#A7F3D0" }}>Edukasi, bukan jaminan profit</span>
            </div>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* ============================================================================
 * SCENE 11 — D23K: CASE #2 RESISTANCE BEARISH + CHECKLIST (70067ms - 74067ms -> 4.47s)
 * ============================================================================ */
const CASE_RES_20: readonly OhlcTuple[] = [
  ...BEAR_16,
  [107, 110, 100, 102],
  [102, 104, 96, 97],
  [97, 99, 91, 92],
  [92, 94, 87, 88],
];

export const D23K: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const recoil = impactRecoil(frame, 48, fps, 0.9);
  const c1 = springStep(frame, 20, fps, STYLE_THEME.springs.pop);
  const c2 = springStep(frame, 42, fps, STYLE_THEME.springs.pop);

  return (
    <CameraRig
      keyframes={[
        { ms: 0, zoom: 0.94, y: 12 },
        { ms: 2000, zoom: 1.09, x: 18, y: 6, rotateY: -2, curve: "whipInOut" },
        { ms: 3800, zoom: 1.02, x: 0, y: 0, rotateY: 0, curve: "snapInOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={0.3}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <span style={{ fontSize: 20, fontWeight: 900, letterSpacing: "0.06em", color: "#991B1B" }}>
              STUDI KASUS #2 • AREA RESISTANCE
            </span>
            <span style={{ background: "#FEE2E2", color: "#B91C1C", borderRadius: 999, padding: "7px 16px", fontSize: 15, fontWeight: 900 }}>
              BEARISH CASE
            </span>
          </div>
        </DepthLayer>

        <DepthLayer depth={0.7}>
          <div style={{ ...crystalShell, padding: 26, transform: `scale(${recoil.scale}) translateY(${recoil.y}px)` }}>
            <div style={{ ...crystalWell, padding: "12px 10px", marginBottom: 18 }}>
              <OhlcStaggerChart
                candles={CASE_RES_20}
                startFrame={4}
                burstFrames={92}
                minP={85}
                maxP={152}
                h={310}
                padR={112}
                zone={{ top: 150, bottom: 142, fill: "rgba(220,38,38,0.16)" }}
                levels={[
                  { p: 146, l: "RESIST", c: "#B91C1C", tc: "#991B1B", pill: true },
                  { p: 88, l: "TP 1:2 ✓", c: "#15803D", tc: "#0F6C3A", pill: true },
                ]}
                markerDot={{ idx: 12, triggerFrame: 46, color: "#DC2626" }}
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div style={{ ...tileMint, padding: "16px 18px", opacity: c1, transform: `translateY(${(1 - c1) * 18}px)` }}>
                <div style={{ fontSize: 18, fontWeight: 900, color: "#0F6C3A" }}>✓ Tren &amp; Resistance</div>
              </div>
              <div style={{ ...tileMint, padding: "16px 18px", opacity: c2, transform: `translateY(${(1 - c2) * 18}px)` }}>
                <div style={{ fontSize: 18, fontWeight: 900, color: "#0F6C3A" }}>✓ Body Telan &amp; Confirm</div>
              </div>
            </div>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* ============================================================================
 * SCENE 12 — D23L: iPHONE 9:19.5 CTA $200 + INDIKATOR KUSTOM + DISCLAIMER (74067ms - 90500ms)
 * ============================================================================ */
export const D23L: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();

  // Indicator signal preview draws smoothly during 77.9s-81.3s (frame 115..218)
  const indProg = momentumStep(frame, 100, 215, "whipInOut");
  const pulse = (Math.sin(frame * 0.2) + 1) * 0.5;

  // "Langsung klik link di bio atau tombol di bawah" starts 84.18s -> rel 10.11s -> frame 303..342
  const clickStartF = 290;
  const clickTapF = 344;
  const clicked = frame >= clickTapF;
  const pressDip = frame >= clickTapF && frame < clickTapF + 7 ? 0.94 : 1;
  const rippleP = clicked
    ? interpolate(frame - clickTapF, [0, 24], [0, 1], {
        easing: easeCurve("expoOut"),
        extrapolateRight: "clamp",
      })
    : 0;

  // Disclaimer pulse during 86.44s-90.12s (rel ~12.37s -> frame 371)
  const riskGlow = frame >= 371 ? 1 + 0.025 * Math.sin((frame - 371) * 0.25) : 1;

  const indPts = "14,74 52,78 90,82 128,86 166,56 204,48 242,36 280,28 318,22 356,14";
  const tipX = interpolate(indProg, [0, 0.4, 0.75, 1], [14, 128, 280, 356]);
  const tipY = interpolate(indProg, [0, 0.4, 0.75, 1], [74, 86, 28, 14]);

  return (
    <CameraRig
      keyframes={[
        { ms: 0, zoom: 0.94, y: 18 },
        { ms: 3800, zoom: 1.0, y: 0, curve: "snapInOut" },
        { ms: 10800, zoom: 1.08, y: -22, curve: "whipInOut" },
        { ms: 14600, zoom: 1.03, y: -8, curve: "snapInOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div
        style={{
          ...stageCenteredStyle,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <DepthLayer depth={0.78}>
          <div
            style={{
              width: 495,
              aspectRatio: "9 / 19.5",
              position: "relative",
              margin: "0 auto",
            }}
          >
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
              <div style={{ position: "absolute", left: -4, top: 185, width: 4, height: 52, borderRadius: 2, background: "#2A3630" }} />
              <div style={{ position: "absolute", left: -4, top: 255, width: 4, height: 76, borderRadius: 2, background: "#2A3630" }} />
              <div style={{ position: "absolute", right: -4, top: 225, width: 4, height: 92, borderRadius: 2, background: "#2A3630" }} />

              <div
                style={{
                  width: "100%",
                  height: "100%",
                  borderRadius: 43,
                  background: "linear-gradient(175deg, #F4FBF7 0%, #E2F5EC 100%)",
                  padding: "18px 20px 18px",
                  boxSizing: "border-box",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  overflow: "hidden",
                }}
              >
                {/* Status bar + Dynamic Island */}
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 8px" }}>
                  <span style={{ fontSize: 16, fontWeight: 800, color: "#111815" }}>09:15</span>
                  <div style={{ width: 118, height: 30, borderRadius: 999, background: "#0F172A" }} />
                  <span style={{ fontSize: 15, fontWeight: 800, color: "#0F6C3A" }}>5G</span>
                </div>

                {/* Emerald Promo Card: Min. Deposit $200 */}
                <VoSyncedReveal triggerMs={sceneStartMs} sceneStartMs={sceneStartMs} direction="up">
                  <div style={{ ...tileEmerald, borderRadius: 20, padding: "14px 16px", textAlign: "center" }}>
                    <div style={{ fontSize: 13.5, fontWeight: 800, color: "#A7F3D0", letterSpacing: "0.06em" }}>
                      BUKA AKUN SEKARANG
                    </div>
                    <div style={{ fontSize: 34, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.1 }}>
                      Min. Deposit $200
                    </div>
                  </div>
                </VoSyncedReveal>

                {/* Free Custom Indicator Card with live signal preview */}
                <VoSyncedReveal triggerMs={sceneStartMs + 800} sceneStartMs={sceneStartMs} direction="up">
                  <div style={{ ...tileMint, padding: "12px 14px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13.5, fontWeight: 900, color: "#0F6C3A", marginBottom: 4 }}>
                      <span>GRATIS INDIKATOR KUSTOM</span>
                      <span style={{ background: "#15803D", color: "#fff", borderRadius: 999, padding: "2px 9px", fontSize: 11.5 }}>
                        SELAMANYA
                      </span>
                    </div>
                    <div style={{ fontSize: 16, fontWeight: 800, color: "#111815", marginBottom: 8 }}>
                      Auto-Detect Engulfing + S/R
                    </div>
                    <div style={{ ...crystalWell, padding: 6, borderRadius: 14 }}>
                      <svg width={370} height={100} viewBox="0 0 370 100" style={{ width: "100%", height: "auto", display: "block" }}>
                        <defs>
                          <linearGradient id="indFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="rgba(21,128,61,0.28)" />
                            <stop offset="100%" stopColor="rgba(21,128,61,0.02)" />
                          </linearGradient>
                          <clipPath id="indReveal">
                            <rect x={0} y={0} width={370 * indProg} height={100} />
                          </clipPath>
                        </defs>
                        <g clipPath="url(#indReveal)">
                          <polygon points={`${indPts} 356,94 14,94`} fill="url(#indFill)" />
                          <polyline points={indPts} fill="none" stroke="#15803D" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
                        </g>
                        {indProg > 0.05 && (
                          <>
                            <circle cx={tipX} cy={tipY} r={8 + pulse * 4} fill="rgba(21,128,61,0.22)" />
                            <circle cx={tipX} cy={tipY} r={5} fill="#15803D" stroke="#FFFFFF" strokeWidth={2} />
                            {indProg > 0.45 && (
                              <g transform="translate(148, 30)">
                                <rect x={0} y={0} width={66} height={20} rx={10} fill="#15803D" />
                                <text x={33} y={13.5} textAnchor="middle" fontSize={10.5} fontWeight={900} fill="#FFFFFF">BUY ✓</text>
                              </g>
                            )}
                          </>
                        )}
                      </svg>
                    </div>
                  </div>
                </VoSyncedReveal>

                {/* Two Benefit Chips */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  <VoSyncedReveal triggerMs={sceneStartMs + 1600} sceneStartMs={sceneStartMs} direction="left">
                    <div style={{ ...tileNeutral, padding: "10px 8px", textAlign: "center" }}>
                      <div style={{ fontSize: 15, fontWeight: 900, color: "#0F6C3A" }}>✓ Tanpa Bagi Hasil</div>
                    </div>
                  </VoSyncedReveal>
                  <VoSyncedReveal triggerMs={sceneStartMs + 2200} sceneStartMs={sceneStartMs} direction="right">
                    <div style={{ ...tileNeutral, padding: "10px 8px", textAlign: "center" }}>
                      <div style={{ fontSize: 15, fontWeight: 900, color: "#0F6C3A" }}>✓ Tanpa Biaya Member</div>
                    </div>
                  </VoSyncedReveal>
                </div>

                {/* Account Row */}
                <VoSyncedReveal triggerMs={sceneStartMs + 2600} sceneStartMs={sceneStartMs} direction="up">
                  <div style={{ ...tileNeutral, padding: "10px 12px", display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ ...appIconGreen, width: 42, height: 42, fontSize: 18, fontWeight: 900, color: "#FFFFFF" }}>
                      D2
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 17, fontWeight: 900, color: "#111815", display: "flex", alignItems: "center", gap: 5 }}>
                        Dupoin Jakarta 2 <BadgeCheck size={16} color="#15803D" />
                      </div>
                      <div style={{ fontSize: 13.5, fontWeight: 700, color: "#5E7266" }}>@dupoinjkt2</div>
                    </div>
                    <Target size={18} color="#15803D" />
                  </div>
                </VoSyncedReveal>

                {/* CTA Button + Risk Disclaimer + Home Bar */}
                <div style={{ display: "flex", flexDirection: "column", gap: 8, alignItems: "center" }}>
                  <div
                    style={{
                      width: "100%",
                      borderRadius: 16,
                      padding: "14px 18px",
                      background: clicked ? "#0E6937" : "#15803D",
                      color: "#FFFFFF",
                      fontSize: 20,
                      fontWeight: 900,
                      textAlign: "center",
                      position: "relative",
                      overflow: "hidden",
                      transform: `scale(${pressDip})`,
                      boxShadow: "0 10px 24px rgba(14, 105, 55, 0.32)",
                    }}
                  >
                    {clicked && rippleP > 0 && rippleP < 1 && (
                      <div
                        style={{
                          position: "absolute",
                          left: "50%",
                          top: "50%",
                          width: 240 * rippleP,
                          height: 240 * rippleP,
                          transform: "translate(-50%, -50%)",
                          borderRadius: "50%",
                          background: "rgba(255,255,255,0.28)",
                          opacity: 1 - rippleP,
                        }}
                      />
                    )}
                    {clicked ? "Link Bio Terbuka ✓" : "Buka Akun • Link di Bio ↗"}
                  </div>

                  {/* Mandatory Risk Disclaimer Pill */}
                  <div
                    style={{
                      width: "100%",
                      borderRadius: 12,
                      padding: "7px 10px",
                      background: "rgba(220, 38, 38, 0.08)",
                      border: "1px solid rgba(220, 38, 38, 0.22)",
                      fontSize: 12.5,
                      fontWeight: 800,
                      color: "#7F1D1D",
                      textAlign: "center",
                      transform: `scale(${riskGlow})`,
                    }}
                  >
                    Trading berisiko tinggi. Edukasi bukan jaminan profit.
                  </div>

                  <div style={{ width: 138, height: 5, borderRadius: 999, background: "rgba(15, 23, 42, 0.2)" }} />
                </div>
              </div>
            </div>

            {/* VirtualCursor hitting CTA button */}
            <VirtualCursor
              fromX={410}
              fromY={720}
              toX={248}
              toY={946}
              startFrame={clickStartF}
              clickFrame={clickTapF}
            />
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};
