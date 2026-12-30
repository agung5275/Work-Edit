import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import {
  AlertTriangle,
  ArrowDownRight,
  Clock,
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
import { STYLE_THEME } from "../theme";

const crystalShell: React.CSSProperties = {
  background:
    "linear-gradient(148deg, rgba(255, 255, 255, 0.97) 0%, rgba(235, 251, 242, 0.95) 60%, rgba(220, 247, 232, 0.95) 100%)",
  backdropFilter: "blur(24px) saturate(155%)",
  WebkitBackdropFilter: "blur(24px) saturate(155%)",
  borderRadius: 34,
  border: "2px solid rgba(255, 255, 255, 0.98)",
  boxShadow:
    "0 28px 64px rgba(17, 45, 32, 0.10), 0 8px 20px rgba(17, 45, 32, 0.05), inset 0 3px 5px #FFFFFF",
  position: "relative",
  overflow: "hidden",
};

const crystalWell: React.CSSProperties = {
  background: "rgba(229, 243, 235, 0.72)",
  borderRadius: 24,
  border: "1.5px solid rgba(255, 255, 255, 0.92)",
  boxShadow: "inset 0 2px 9px rgba(17, 45, 32, 0.06), 0 2px 0 rgba(255, 255, 255, 0.92)",
  overflow: "hidden",
};

const tileNeutral: React.CSSProperties = {
  background: "linear-gradient(180deg, #FFFFFF 0%, #F7FBF9 100%)",
  borderRadius: 24,
  border: "1.5px solid rgba(17, 45, 32, 0.07)",
  boxShadow: "0 14px 32px rgba(17, 45, 32, 0.07), inset 0 2px 2px #FFFFFF",
};

const tileMint: React.CSSProperties = {
  background: "linear-gradient(180deg, #EEFCF3 0%, #DCFCE7 100%)",
  borderRadius: 24,
  border: "1.5px solid rgba(34, 197, 94, 0.30)",
  boxShadow: "0 16px 34px rgba(15, 108, 58, 0.09), inset 0 2px 2px rgba(255, 255, 255, 0.95)",
};

const tileRose: React.CSSProperties = {
  background: "linear-gradient(180deg, #FFF2F3 0%, #FFE4E6 100%)",
  borderRadius: 24,
  border: "1.5px solid rgba(239, 68, 68, 0.28)",
  boxShadow: "0 16px 34px rgba(220, 38, 38, 0.09), inset 0 2px 2px rgba(255, 255, 255, 0.95)",
};

type Candle = { o: number; h: number; l: number; c: number };

// S1: 16-Candle USD/JPY H4 climbing toward 163.00 ceiling (organic impulses + pullbacks + doji)
const S1_USDJPY_CANDLES: Candle[] = [
  { o: 18, h: 28, l: 14, c: 25 },
  { o: 25, h: 38, l: 22, c: 35 },
  { o: 35, h: 37, l: 26, c: 28 },
  { o: 28, h: 44, l: 25, c: 42 },
  { o: 42, h: 55, l: 39, c: 52 },
  { o: 52, h: 54, l: 43, c: 45 },
  { o: 45, h: 61, l: 42, c: 58 },
  { o: 58, h: 69, l: 55, c: 67 },
  { o: 67, h: 70, l: 59, c: 61 },
  { o: 61, h: 76, l: 58, c: 74 },
  { o: 74, h: 83, l: 70, c: 81 },
  { o: 81, h: 84, l: 73, c: 75 },
  { o: 75, h: 87, l: 72, c: 85 },
  { o: 85, h: 90, l: 78, c: 88 },
  { o: 88, h: 91, l: 81, c: 83 },
  { o: 83, h: 93, l: 80, c: 91 },
];

// S3: 16-Candle Carry Trade Uptrend Channel
const S3_CARRY_CANDLES: Candle[] = [
  { o: 14, h: 22, l: 10, c: 20 },
  { o: 20, h: 29, l: 18, c: 27 },
  { o: 27, h: 30, l: 21, c: 23 },
  { o: 23, h: 35, l: 21, c: 33 },
  { o: 33, h: 41, l: 30, c: 39 },
  { o: 39, h: 42, l: 33, c: 35 },
  { o: 35, h: 48, l: 33, c: 46 },
  { o: 46, h: 54, l: 43, c: 52 },
  { o: 52, h: 55, l: 45, c: 47 },
  { o: 47, h: 61, l: 45, c: 59 },
  { o: 59, h: 68, l: 56, c: 65 },
  { o: 65, h: 69, l: 58, c: 61 },
  { o: 61, h: 75, l: 59, c: 73 },
  { o: 73, h: 82, l: 70, c: 80 },
  { o: 80, h: 85, l: 74, c: 77 },
  { o: 77, h: 90, l: 75, c: 88 },
];

// S4: 16-Candle Flash Intervention Drop (-350 pips from 163.0 to 159.5)
const S4_FLASH_CANDLES: Candle[] = [
  { o: 56, h: 64, l: 53, c: 62 },
  { o: 62, h: 68, l: 59, c: 66 },
  { o: 66, h: 74, l: 63, c: 72 },
  { o: 72, h: 75, l: 67, c: 69 },
  { o: 69, h: 80, l: 67, c: 78 },
  { o: 78, h: 85, l: 75, c: 83 },
  { o: 83, h: 86, l: 78, c: 80 },
  { o: 80, h: 91, l: 79, c: 89 },
  { o: 89, h: 92, l: 18, c: 24 }, // Flash Intervention Marubozu!
  { o: 24, h: 32, l: 11, c: 15 },
  { o: 15, h: 25, l: 13, c: 22 },
  { o: 22, h: 24, l: 12, c: 14 },
  { o: 14, h: 18, l: 7, c: 10 },
  { o: 10, h: 16, l: 8, c: 14 },
  { o: 14, h: 17, l: 6, c: 9 },
  { o: 9, h: 13, l: 4, c: 7 },
];

// S6: 16-Candle S&P 500 2-Day Pullback (7.430 -> 7.393)
const S6_SP500_CANDLES: Candle[] = [
  { o: 84, h: 92, l: 81, c: 90 },
  { o: 90, h: 93, l: 78, c: 80 },
  { o: 80, h: 83, l: 69, c: 71 },
  { o: 71, h: 77, l: 67, c: 75 },
  { o: 75, h: 76, l: 61, c: 63 },
  { o: 63, h: 66, l: 54, c: 56 },
  { o: 56, h: 62, l: 52, c: 60 },
  { o: 60, h: 61, l: 46, c: 48 },
  { o: 48, h: 52, l: 40, c: 42 },
  { o: 42, h: 48, l: 38, c: 46 },
  { o: 46, h: 47, l: 33, c: 35 },
  { o: 35, h: 39, l: 29, c: 31 },
  { o: 31, h: 37, l: 27, c: 35 },
  { o: 35, h: 36, l: 22, c: 24 },
  { o: 24, h: 28, l: 17, c: 20 },
  { o: 20, h: 23, l: 13, c: 16 },
];

function renderCandles(
  candles: Candle[],
  frame: number,
  fps: number,
  startFrame: number,
  durationFrames: number,
  xStart: number,
  xStep: number,
  bodyW: number,
  plotTop: number,
  plotHeight: number,
) {
  const yOf = (val: number) => plotTop + plotHeight * (1 - val / 100);
  return candles.map((c, idx) => {
    const prog = graphStagger(frame, startFrame, durationFrames, idx, candles.length, fps, "snapInOut");
    if (prog <= 0.001) return null;
    const isBull = c.c >= c.o;
    const color = isBull ? "#16A34A" : "#DC2626";
    const fill = isBull ? "#22C55E" : "#EF4444";
    const cx = xStart + idx * xStep;
    const yOpen = yOf(c.o);
    const yClose = yOf(c.c);
    const yHigh = yOf(c.h);
    const yLow = yOf(c.l);
    const bodyTop = Math.min(yOpen, yClose);
    const bodyH = Math.max(4, Math.abs(yClose - yOpen)) * prog;
    const wickTop = yOpen - (yOpen - yHigh) * prog;
    const wickBot = yOpen + (yLow - yOpen) * prog;
    const curBodyTop = isBull ? yOpen - bodyH : yOpen;

    return (
      <g key={idx} opacity={Math.min(1, prog * 1.4)}>
        <line x1={cx} y1={wickTop} x2={cx} y2={wickBot} stroke={color} strokeWidth={3.4} strokeLinecap="round" />
        <rect x={cx - bodyW / 2} y={Math.min(bodyTop, curBodyTop)} width={bodyW} height={bodyH} rx={3.5} fill={fill} />
      </g>
    );
  });
}

// SCENE 1 (0ms - 10167ms, 319f): Dual Ticker + Full-Width 16-Candle USD/JPY H4
export const B2D03A: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const usdjpyCount = interpolate(momentumStep(frame, 4, 48, "whipInOut"), [0, 1], [161.2, 162.75]);
  const spCount = Math.round(interpolate(momentumStep(frame, 110, 165, "snapInOut"), [0, 1], [7430, 7393]));
  const pulse = 1 + 0.08 * Math.sin(frame * 0.16);
  const badgeRecoil = impactRecoil(frame, 95, fps);

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.96, y: 22, curve: "snapInOut" },
        { frame: 120, zoom: 1.03, y: 0, curve: "snapInOut" },
        { frame: 290, zoom: 1.08, y: -10, curve: "whipInOut" },
      ]}
      drift={3.5}
    >
      <CameraParallaxBackdrop />
      <div
        style={{
          position: "absolute",
          left: 84,
          right: 84,
          top: 430,
          bottom: 340,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 22,
        }}
      >
        <DepthLayer depth={0.95} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
          <VoSyncedReveal triggerMs={150} sceneStartMs={sceneStartMs} direction="up" distance={24}>
            <div style={{ ...tileMint, padding: "24px 24px", display: "flex", flexDirection: "column", gap: 8 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 20, fontWeight: 900, color: "#15803D", letterSpacing: "0.06em" }}>USD / JPY</span>
                <span style={{ fontSize: 19, fontWeight: 900, color: "#15803D", display: "flex", alignItems: "center", gap: 4 }}>
                  <TrendingUp size={18} strokeWidth={2.8} /> +0,82%
                </span>
              </div>
              <div style={{ fontSize: 64, fontWeight: 900, color: "#111815", lineHeight: 1.02, letterSpacing: "-0.03em" }}>
                {usdjpyCount.toFixed(2).replace(".", ",")}
              </div>
            </div>
          </VoSyncedReveal>

          <VoSyncedReveal triggerMs={4200} sceneStartMs={sceneStartMs} direction="up" distance={24}>
            <div style={{ ...tileRose, padding: "24px 24px", display: "flex", flexDirection: "column", gap: 8 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 20, fontWeight: 900, color: "#DC2626", letterSpacing: "0.06em" }}>S&P 500</span>
                <span style={{ fontSize: 19, fontWeight: 900, color: "#DC2626", display: "flex", alignItems: "center", gap: 4 }}>
                  <TrendingDown size={18} strokeWidth={2.8} /> -0,34%
                </span>
              </div>
              <div style={{ fontSize: 64, fontWeight: 900, color: "#DC2626", lineHeight: 1.02, letterSpacing: "-0.03em" }}>
                {spCount.toLocaleString("id-ID")}
              </div>
            </div>
          </VoSyncedReveal>
        </DepthLayer>

        <DepthLayer depth={1.0}>
          <VoSyncedReveal triggerMs={600} sceneStartMs={sceneStartMs} direction="up" distance={28}>
            <div style={{ ...crystalShell, padding: 28 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                <span style={{ fontSize: 21, fontWeight: 900, color: "#15803D", letterSpacing: "0.06em" }}>
                  USD/JPY H4 • 16 CANDLE
                </span>
                <span
                  style={{
                    background: "#FEE2E2",
                    color: "#DC2626",
                    padding: "8px 20px",
                    borderRadius: 999,
                    fontSize: 20,
                    fontWeight: 900,
                    transform: `scale(${badgeRecoil.scale}) translateY(${badgeRecoil.y}px)`,
                  }}
                >
                  ATAP 163,00
                </span>
              </div>
              <div style={{ ...crystalWell, padding: "18px 16px" }}>
                <svg viewBox="0 0 820 430" width="100%" height="430" style={{ display: "block" }}>
                  <line x1="0" y1="68" x2="670" y2="68" stroke="#EF4444" strokeDasharray="10 6" strokeWidth="3.5" />
                  <line x1="0" y1="215" x2="670" y2="215" stroke="#CBD5E1" strokeDasharray="6 6" strokeWidth="2" />
                  <line x1="0" y1="362" x2="670" y2="362" stroke="#CBD5E1" strokeDasharray="6 6" strokeWidth="2" />

                  <rect x="682" y="45" width="130" height="46" rx="12" fill="#EF4444" />
                  <text x="700" y="76" fontSize="25" fontWeight="900" fill="#FFFFFF">163,0</text>
                  <text x="692" y="223" fontSize="24" fontWeight="800" fill="#64748B">161,5</text>
                  <text x="692" y="370" fontSize="24" fontWeight="800" fill="#64748B">160,0</text>

                  {renderCandles(S1_USDJPY_CANDLES, frame, fps, 14, 96, 22, 41, 24, 34, 360)}

                  <circle cx={22 + 15 * 41} cy={34 + 360 * (1 - 0.91)} r={14 * pulse} fill="rgba(239,68,68,0.28)" />
                  <circle cx={22 + 15 * 41} cy={34 + 360 * (1 - 0.91)} r={7} fill="#EF4444" />
                </svg>
              </div>
            </div>
          </VoSyncedReveal>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

// SCENE 2 (10167ms - 15800ms, 180f): 3D Tilted Institutional Alert Zone (162,70 - 163,00)
export const B2D03B: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 10167 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tiltY = interpolate(momentumStep(frame, 0, 60, "snapInOut"), [0, 1], [-11, -4]);
  const tiltX = interpolate(momentumStep(frame, 0, 60, "snapInOut"), [0, 1], [9, 3]);
  const meterPct = interpolate(momentumStep(frame, 20, 95, "whipInOut"), [0, 1], [0, 88]);
  const alertRecoil = impactRecoil(frame, 68, fps);

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.96, x: -16, curve: "snapInOut" },
        { frame: 80, zoom: 1.03, x: 0, curve: "snapInOut" },
        { frame: 165, zoom: 1.08, x: 10, curve: "whipInOut" },
      ]}
      drift={3.5}
    >
      <CameraParallaxBackdrop />
      <div
        style={{
          position: "absolute",
          left: 84,
          right: 84,
          top: 430,
          bottom: 340,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          perspective: 1100,
        }}
      >
        <DepthLayer depth={1.0}>
          <VoSyncedReveal triggerMs={10250} sceneStartMs={sceneStartMs} direction="up" distance={26}>
            <div
              style={{
                ...crystalShell,
                padding: 36,
                display: "flex",
                flexDirection: "column",
                gap: 24,
                transform: `rotateY(${tiltY}deg) rotateX(${tiltX}deg)`,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 22, fontWeight: 900, color: "#DC2626", letterSpacing: "0.06em", display: "flex", alignItems: "center", gap: 8 }}>
                  <ShieldAlert size={24} strokeWidth={2.8} /> ZONA INTERVENSI BOJ
                </span>
                <span
                  style={{
                    background: "#FEE2E2",
                    color: "#DC2626",
                    padding: "10px 22px",
                    borderRadius: 999,
                    fontSize: 21,
                    fontWeight: 900,
                    transform: `scale(${alertRecoil.scale}) translateY(${alertRecoil.y}px)`,
                  }}
                >
                  SIAGA PENUH
                </span>
              </div>

              <div style={{ fontSize: 78, fontWeight: 900, color: "#111815", lineHeight: 1.02, letterSpacing: "-0.03em" }}>
                162,70 – 163,00
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
                <VoSyncedReveal triggerMs={12000} sceneStartMs={sceneStartMs} direction="up" distance={18}>
                  <div style={{ ...tileNeutral, padding: "24px 26px" }}>
                    <div style={{ fontSize: 19, fontWeight: 800, color: "#64748B", letterSpacing: "0.05em" }}>STATUS DESK</div>
                    <div style={{ fontSize: 34, fontWeight: 900, color: "#111815", marginTop: 6 }}>Jaga Ketat</div>
                  </div>
                </VoSyncedReveal>
                <VoSyncedReveal triggerMs={12800} sceneStartMs={sceneStartMs} direction="up" distance={18}>
                  <div style={{ ...tileRose, padding: "24px 26px", border: "2px solid rgba(239,68,68,0.42)" }}>
                    <div style={{ fontSize: 19, fontWeight: 800, color: "#DC2626", letterSpacing: "0.05em" }}>AREA RAWAN</div>
                    <div style={{ fontSize: 34, fontWeight: 900, color: "#DC2626", marginTop: 6 }}>163,00+</div>
                  </div>
                </VoSyncedReveal>
              </div>

              <div style={{ ...crystalWell, padding: 24 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 23, fontWeight: 800, marginBottom: 14 }}>
                  <span style={{ color: "#111815" }}>Tekanan Beli vs Risiko BoJ</span>
                  <span style={{ color: "#DC2626", fontWeight: 900 }}>{Math.round(meterPct)}% KRITIS</span>
                </div>
                <div style={{ height: 24, background: "#E2E8F0", borderRadius: 999, overflow: "hidden" }}>
                  <div
                    style={{
                      width: `${meterPct}%`,
                      height: "100%",
                      background: "linear-gradient(90deg, #22C55E 0%, #F59E0B 55%, #EF4444 100%)",
                      borderRadius: 999,
                    }}
                  />
                </div>
              </div>
            </div>
          </VoSyncedReveal>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

// SCENE 3 (15800ms - 22667ms, 220f): Carry Trade Spread + Full-Width 16-Candle Uptrend Channel
export const B2D03C: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 15800 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const bandProg = momentumStep(frame, 10, 75, "snapInOut");
  const pulse = 1 + 0.08 * Math.sin(frame * 0.16);

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.96, y: 18, curve: "snapInOut" },
        { frame: 100, zoom: 1.03, y: 0, curve: "snapInOut" },
        { frame: 200, zoom: 1.07, y: -8, curve: "whipInOut" },
      ]}
      drift={3.5}
    >
      <CameraParallaxBackdrop />
      <div
        style={{
          position: "absolute",
          left: 84,
          right: 84,
          top: 430,
          bottom: 340,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}
      >
        <DepthLayer depth={1.0}>
          <VoSyncedReveal triggerMs={15900} sceneStartMs={sceneStartMs} direction="up" distance={26}>
            <div style={{ ...crystalShell, padding: 32, display: "flex", flexDirection: "column", gap: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 21, fontWeight: 900, color: "#15803D", letterSpacing: "0.06em" }}>
                  CARRY TRADE SPREAD
                </span>
                <span style={{ background: "#DCFCE7", color: "#15803D", padding: "8px 20px", borderRadius: 999, fontSize: 21, fontWeight: 900 }}>
                  +3,75% GAP
                </span>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
                <VoSyncedReveal triggerMs={18800} sceneStartMs={sceneStartMs} direction="up" distance={18}>
                  <div style={{ ...tileMint, padding: "22px 24px" }}>
                    <div style={{ fontSize: 19, fontWeight: 800, color: "#15803D" }}>THE FED (AS)</div>
                    <div style={{ fontSize: 54, fontWeight: 900, color: "#15803D", lineHeight: 1.08, marginTop: 4 }}>4,25%</div>
                  </div>
                </VoSyncedReveal>
                <VoSyncedReveal triggerMs={19500} sceneStartMs={sceneStartMs} direction="up" distance={18}>
                  <div style={{ ...tileNeutral, padding: "22px 24px" }}>
                    <div style={{ fontSize: 19, fontWeight: 800, color: "#64748B" }}>BOJ (JEPANG)</div>
                    <div style={{ fontSize: 54, fontWeight: 900, color: "#64748B", lineHeight: 1.08, marginTop: 4 }}>0,50%</div>
                  </div>
                </VoSyncedReveal>
              </div>

              <div style={{ ...crystalWell, padding: "18px 16px" }}>
                <svg viewBox="0 0 820 340" width="100%" height="340" style={{ display: "block" }}>
                  <polygon
                    points={`18,280 ${18 + 650 * bandProg},${280 - 210 * bandProg} ${18 + 650 * bandProg},${320 - 210 * bandProg} 18,324`}
                    fill="rgba(22, 163, 74, 0.14)"
                  />
                  <line
                    x1="18"
                    y1="280"
                    x2={18 + 650 * bandProg}
                    y2={280 - 210 * bandProg}
                    stroke="#16A34A"
                    strokeDasharray="8 6"
                    strokeWidth="2.5"
                    opacity={0.55}
                  />
                  <text x="692" y="76" fontSize="24" fontWeight="900" fill="#15803D">162,75</text>
                  <text x="692" y="290" fontSize="24" fontWeight="800" fill="#64748B">158,20</text>

                  {renderCandles(S3_CARRY_CANDLES, frame, fps, 10, 90, 22, 41, 24, 24, 290)}

                  <circle cx={22 + 15 * 41} cy={24 + 290 * (1 - 0.88)} r={14 * pulse} fill="rgba(22,163,74,0.28)" />
                  <circle cx={22 + 15 * 41} cy={24 + 290 * (1 - 0.88)} r={7} fill="#16A34A" />
                </svg>
              </div>
            </div>
          </VoSyncedReveal>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

// SCENE 4 (22667ms - 30700ms, 255f): Full-Width 16-Candle Flash Intervention Drop (-350 PIPS)
export const B2D03D: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 22667 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const flashRecoil = impactRecoil(frame, 88, fps);
  const pulse = 1 + 0.08 * Math.sin(frame * 0.18);

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.96, y: 18, curve: "snapInOut" },
        { frame: 90, zoom: 1.04, y: 0, curve: "snapInOut" },
        { frame: 230, zoom: 1.10, y: -10, curve: "whipInOut" },
      ]}
      drift={4}
    >
      <CameraParallaxBackdrop />
      <div
        style={{
          position: "absolute",
          left: 84,
          right: 84,
          top: 430,
          bottom: 340,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}
      >
        <DepthLayer depth={1.0}>
          <VoSyncedReveal triggerMs={22750} sceneStartMs={sceneStartMs} direction="up" distance={26}>
            <div
              style={{
                ...crystalShell,
                padding: 30,
                border: "2.5px solid rgba(239,68,68,0.40)",
                display: "flex",
                flexDirection: "column",
                gap: 20,
                transform: `scale(${flashRecoil.scale}) translateY(${flashRecoil.y}px)`,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: 21, fontWeight: 900, color: "#DC2626", letterSpacing: "0.06em" }}>
                    HEAD FAKE • FLASH DROP
                  </div>
                  <div style={{ fontSize: 34, fontWeight: 900, color: "#111815", marginTop: 4 }}>
                    Balik Arah Hitungan Menit
                  </div>
                </div>
                <span style={{ background: "#EF4444", color: "#FFF", padding: "10px 22px", borderRadius: 999, fontSize: 22, fontWeight: 900 }}>
                  -350 PIPS
                </span>
              </div>

              <div style={{ ...crystalWell, background: "rgba(255, 241, 242, 0.72)", padding: "18px 16px" }}>
                <svg viewBox="0 0 820 430" width="100%" height="430" style={{ display: "block" }}>
                  <line x1="0" y1="62" x2="670" y2="62" stroke="#DC2626" strokeDasharray="10 6" strokeWidth="3" />
                  <line x1="0" y1="362" x2="670" y2="362" stroke="#94A3B8" strokeDasharray="6 6" strokeWidth="2" />

                  <rect x="682" y="38" width="130" height="46" rx="12" fill="#DC2626" />
                  <text x="700" y="69" fontSize="25" fontWeight="900" fill="#FFFFFF">163,0</text>
                  <text x="692" y="370" fontSize="24" fontWeight="800" fill="#64748B">159,5</text>

                  {renderCandles(S4_FLASH_CANDLES, frame, fps, 10, 128, 22, 41, 24, 28, 370)}

                  <circle cx={22 + 15 * 41} cy={28 + 370 * (1 - 0.07)} r={14 * pulse} fill="rgba(220,38,38,0.28)" />
                  <circle cx={22 + 15 * 41} cy={28 + 370 * (1 - 0.07)} r={7} fill="#DC2626" />
                </svg>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <div style={{ background: "#FEE2E2", color: "#DC2626", padding: "16px", borderRadius: 18, textAlign: "center", fontSize: 22, fontWeight: 900 }}>
                  SPEED: &lt; 5 MENIT
                </div>
                <div style={{ background: "#FEE2E2", color: "#DC2626", padding: "16px", borderRadius: 18, textAlign: "center", fontSize: 22, fontWeight: 900 }}>
                  TARGET: 159,50
                </div>
              </div>
            </div>
          </VoSyncedReveal>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

// SCENE 5 (30700ms - 34600ms, 128f): Depth & Spread Terminal (1,2 vs 8,5 pip + 28% orderbook)
export const B2D03E: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 30700 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const depthBars = [
    { h: 92, c: "#22C55E" },
    { h: 78, c: "#4ADE80" },
    { h: 58, c: "#86EFAC" },
    { h: 40, c: "#FCA5A5" },
    { h: 25, c: "#F87171" },
    { h: 14, c: "#EF4444" },
  ];
  const spreadRecoil = impactRecoil(frame, 42, fps);

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.96, y: 18, curve: "snapInOut" },
        { frame: 55, zoom: 1.03, y: 0, curve: "snapInOut" },
        { frame: 115, zoom: 1.07, y: -8, curve: "whipInOut" },
      ]}
      drift={3.5}
    >
      <CameraParallaxBackdrop />
      <div
        style={{
          position: "absolute",
          left: 84,
          right: 84,
          top: 430,
          bottom: 340,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}
      >
        <DepthLayer depth={1.0}>
          <VoSyncedReveal triggerMs={30780} sceneStartMs={sceneStartMs} direction="up" distance={26}>
            <div style={{ ...crystalShell, padding: 34, display: "flex", flexDirection: "column", gap: 22 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 21, fontWeight: 900, color: "#15803D", letterSpacing: "0.06em" }}>
                  DEPTH & SPREAD TERMINAL
                </span>
                <span style={{ background: "#FEE2E2", color: "#DC2626", padding: "9px 20px", borderRadius: 999, fontSize: 20, fontWeight: 900 }}>
                  28% TERSISA
                </span>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
                <div style={{ ...tileNeutral, padding: "24px 24px" }}>
                  <div style={{ fontSize: 19, fontWeight: 800, color: "#64748B" }}>SPREAD NORMAL</div>
                  <div style={{ fontSize: 48, fontWeight: 900, color: "#15803D", marginTop: 6 }}>1,2 pip</div>
                </div>
                <div
                  style={{
                    ...tileRose,
                    padding: "24px 24px",
                    border: "2px solid rgba(239,68,68,0.40)",
                    transform: `scale(${spreadRecoil.scale}) translateY(${spreadRecoil.y}px)`,
                  }}
                >
                  <div style={{ fontSize: 19, fontWeight: 800, color: "#DC2626" }}>SPREAD LIBUR</div>
                  <div style={{ fontSize: 48, fontWeight: 900, color: "#DC2626", marginTop: 6 }}>8,5 pip</div>
                </div>
              </div>

              <div style={{ ...crystalWell, padding: "24px 22px", height: 220, display: "flex", alignItems: "flex-end", gap: 16 }}>
                {depthBars.map((b, i) => {
                  const p = graphStagger(frame, 14, 52, i, depthBars.length, fps, "snapInOut");
                  return (
                    <div key={i} style={{ flex: 1, height: `${b.h * p}%`, background: b.c, borderRadius: 12 }} />
                  );
                })}
              </div>

              <div style={{ ...tileNeutral, padding: "20px 26px", display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 24, fontWeight: 800 }}>
                <span style={{ color: "#111815" }}>Risiko Slippage Saat Spike</span>
                <span style={{ color: "#DC2626", fontWeight: 900 }}>TINGGI</span>
              </div>
            </div>
          </VoSyncedReveal>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

// SCENE 6 (34600ms - 38333ms, 126f): Full-Width 16-Candle S&P 500 Pullback + US 10Y Yield 5,07%
export const B2D03F: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 34600 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pulse = 1 + 0.08 * Math.sin(frame * 0.18);
  const yieldRecoil = impactRecoil(frame, 66, fps);

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.97, x: -14, curve: "snapInOut" },
        { frame: 55, zoom: 1.03, x: 0, curve: "snapInOut" },
        { frame: 115, zoom: 1.08, x: 8, curve: "whipInOut" },
      ]}
      drift={3.5}
    >
      <CameraParallaxBackdrop />
      <div
        style={{
          position: "absolute",
          left: 84,
          right: 84,
          top: 430,
          bottom: 340,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}
      >
        <DepthLayer depth={1.0}>
          <VoSyncedReveal triggerMs={34680} sceneStartMs={sceneStartMs} direction="up" distance={26}>
            <div style={{ ...crystalShell, padding: 30, display: "flex", flexDirection: "column", gap: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 21, fontWeight: 900, color: "#15803D", letterSpacing: "0.06em" }}>
                  S&P 500 • KOREKSI 2 HARI
                </span>
                <span style={{ background: "#FEE2E2", color: "#DC2626", padding: "8px 20px", borderRadius: 999, fontSize: 20, fontWeight: 900 }}>
                  7.393 (-0,34%)
                </span>
              </div>

              <div style={{ ...crystalWell, padding: "18px 16px" }}>
                <svg viewBox="0 0 820 400" width="100%" height="400" style={{ display: "block" }}>
                  <line x1="0" y1="62" x2="670" y2="62" stroke="#94A3B8" strokeDasharray="6 6" strokeWidth="2" />
                  <line x1="0" y1="336" x2="670" y2="336" stroke="#DC2626" strokeDasharray="10 6" strokeWidth="3" />

                  <text x="692" y="70" fontSize="24" fontWeight="800" fill="#64748B">7.430</text>
                  <rect x="682" y="313" width="130" height="46" rx="12" fill="#DC2626" />
                  <text x="698" y="344" fontSize="25" fontWeight="900" fill="#FFFFFF">7.393</text>

                  {renderCandles(S6_SP500_CANDLES, frame, fps, 8, 56, 22, 41, 24, 24, 345)}

                  <circle cx={22 + 15 * 41} cy={24 + 345 * (1 - 0.16)} r={14 * pulse} fill="rgba(220,38,38,0.28)" />
                  <circle cx={22 + 15 * 41} cy={24 + 345 * (1 - 0.16)} r={7} fill="#DC2626" />
                </svg>
              </div>

              <div
                style={{
                  ...tileNeutral,
                  padding: "20px 26px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  fontSize: 24,
                  fontWeight: 800,
                  transform: `scale(${yieldRecoil.scale}) translateY(${yieldRecoil.y}px)`,
                }}
              >
                <span style={{ color: "#111815" }}>Tekanan US 10Y Yield</span>
                <span style={{ color: "#DC2626", fontWeight: 900, fontSize: 28 }}>5,07%</span>
              </div>
            </div>
          </VoSyncedReveal>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

// SCENE 7 (38333ms - 44033ms, 185f): FOMC Domino Matrix (02:00 WIB)
export const B2D03G: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 38333 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const row1Recoil = impactRecoil(frame, 48, fps);
  const row2Recoil = impactRecoil(frame, 95, fps);

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.97, y: 16, curve: "snapInOut" },
        { frame: 90, zoom: 1.03, y: 0, curve: "snapInOut" },
        { frame: 175, zoom: 1.08, y: -8, curve: "whipInOut" },
      ]}
      drift={3.5}
    >
      <CameraParallaxBackdrop />
      <div
        style={{
          position: "absolute",
          left: 84,
          right: 84,
          top: 430,
          bottom: 340,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}
      >
        <DepthLayer depth={1.0}>
          <VoSyncedReveal triggerMs={38400} sceneStartMs={sceneStartMs} direction="up" distance={26}>
            <div style={{ ...crystalShell, padding: 34, display: "flex", flexDirection: "column", gap: 22 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 21, fontWeight: 900, color: "#15803D", letterSpacing: "0.06em", display: "flex", alignItems: "center", gap: 8 }}>
                  <Clock size={22} strokeWidth={2.6} /> SKENARIO • 02:00 WIB
                </span>
                <span style={{ background: "#DCFCE7", color: "#15803D", padding: "9px 20px", borderRadius: 999, fontSize: 20, fontWeight: 900 }}>
                  FOMC HAWKISH
                </span>
              </div>

              <VoSyncedReveal triggerMs={39800} sceneStartMs={sceneStartMs} direction="right" distance={24}>
                <div
                  style={{
                    ...tileNeutral,
                    padding: "26px 28px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    transform: `scale(${row1Recoil.scale}) translateY(${row1Recoil.y}px)`,
                  }}
                >
                  <div>
                    <div style={{ fontSize: 20, fontWeight: 800, color: "#64748B" }}>USD / JPY</div>
                    <div style={{ fontSize: 38, fontWeight: 900, color: "#111815", marginTop: 4 }}>Tembus 163+</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 22, fontWeight: 900, color: "#DC2626", display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 6 }}>
                      <AlertTriangle size={20} strokeWidth={2.8} /> RAWAN INTERVENSI
                    </div>
                    <div style={{ fontSize: 20, fontWeight: 700, color: "#64748B", marginTop: 4 }}>Target Sapu: 159,50</div>
                  </div>
                </div>
              </VoSyncedReveal>

              <VoSyncedReveal triggerMs={41400} sceneStartMs={sceneStartMs} direction="right" distance={24}>
                <div
                  style={{
                    ...tileNeutral,
                    padding: "26px 28px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    transform: `scale(${row2Recoil.scale}) translateY(${row2Recoil.y}px)`,
                  }}
                >
                  <div>
                    <div style={{ fontSize: 20, fontWeight: 800, color: "#64748B" }}>S&P 500</div>
                    <div style={{ fontSize: 38, fontWeight: 900, color: "#111815", marginTop: 4 }}>Area 7.393</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 22, fontWeight: 900, color: "#DC2626", display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 6 }}>
                      <ArrowDownRight size={22} strokeWidth={2.8} /> TEKANAN LANJUT
                    </div>
                    <div style={{ fontSize: 20, fontWeight: 700, color: "#64748B", marginTop: 4 }}>Support: 7.340</div>
                  </div>
                </div>
              </VoSyncedReveal>

              <div style={{ ...crystalWell, padding: "22px 26px", display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 23, fontWeight: 800 }}>
                <span style={{ color: "#111815" }}>Likuiditas Akhir Tahun</span>
                <span style={{ color: "#DC2626", fontWeight: 900 }}>POTENSI SPIKE</span>
              </div>
            </div>
          </VoSyncedReveal>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

// SCENE 8 (44033ms - 48633ms, 154f): iPhone 9:19.5 Mockup with Volatility Bars + CTA
export const B2D03H: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 44033 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const phoneSpring = springStep(frame, 0, fps, STYLE_THEME.springs.snappy);
  const isClicked = frame >= 64;
  const btnScale = frame >= 62 && frame <= 72 ? 0.94 : 1;
  const volBars = [
    { h: 40, c: "#86EFAC" },
    { h: 65, c: "#4ADE80" },
    { h: 95, c: "#EF4444" },
    { h: 75, c: "#FCA5A5" },
    { h: 55, c: "#22C55E" },
  ];

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.96, y: 20, curve: "snapInOut" },
        { frame: 65, zoom: 1.03, y: 0, curve: "snapInOut" },
        { frame: 140, zoom: 1.06, y: -6, curve: "whipInOut" },
      ]}
      drift={3}
    >
      <CameraParallaxBackdrop />
      <div style={{ position: "absolute", left: 84, right: 84, top: 410, bottom: 320, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <VoSyncedReveal triggerMs={44100} sceneStartMs={sceneStartMs} direction="up" distance={36}>
          <div
            style={{
              width: 515,
              aspectRatio: "9 / 19.5",
              background: "#111815",
              borderRadius: 68,
              padding: 18,
              boxShadow: "0 36px 80px rgba(17, 45, 32, 0.25)",
              display: "flex",
              transform: `scale(${0.92 + 0.08 * phoneSpring})`,
              position: "relative",
            }}
          >
            <div
              style={{
                flex: 1,
                background: "linear-gradient(160deg, #FFFFFF 0%, #ECFDF5 100%)",
                borderRadius: 52,
                padding: "28px 24px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                {/* Status Bar */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 19, fontWeight: 800, color: "#111815" }}>
                  <span>09:00</span>
                  <div style={{ width: 108, height: 26, background: "#111815", borderRadius: 99 }} />
                  <span>5G</span>
                </div>

                {/* Account Header */}
                <div style={{ ...tileNeutral, padding: "18px 20px", display: "flex", alignItems: "center", gap: 16 }}>
                  <div style={{ width: 62, height: 62, borderRadius: 18, background: "linear-gradient(135deg, #15803D, #22C55E)", color: "#FFF", fontSize: 30, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    D
                  </div>
                  <div>
                    <div style={{ fontSize: 25, fontWeight: 900, color: "#111815" }}>@dupoinjkt2</div>
                    <div style={{ fontSize: 19, fontWeight: 700, color: "#15803D" }}>Update Level Harian</div>
                  </div>
                </div>

                {/* Volatility Bars Card */}
                <div style={{ ...tileNeutral, padding: 22, border: "1.5px solid rgba(22,163,74,0.20)", display: "flex", flexDirection: "column", gap: 16 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 18, fontWeight: 800, color: "#15803D" }}>
                    <span>VOLATILITAS MALAM INI</span>
                    <span>02:00 WIB</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "flex-end", gap: 10, height: 92, paddingTop: 6 }}>
                    {volBars.map((b, i) => {
                      const p = graphStagger(frame, 12, 42, i, volBars.length, fps, "snapInOut");
                      return (
                        <div key={i} style={{ flex: 1, height: `${b.h * p}%`, background: b.c, borderRadius: 8 }} />
                      );
                    })}
                  </div>
                  <div style={{ background: "#FFF1F2", padding: "12px 16px", borderRadius: 14, display: "flex", justifyContent: "space-between", fontSize: 21, fontWeight: 800, color: "#DC2626" }}>
                    <span>USD/JPY</span><span>162,75</span>
                  </div>
                  <div style={{ background: "#F8FAFC", padding: "12px 16px", borderRadius: 14, display: "flex", justifyContent: "space-between", fontSize: 21, fontWeight: 800, color: "#111815" }}>
                    <span>S&P 500</span><span>7.393</span>
                  </div>
                </div>

                {/* Follow Button */}
                <div
                  style={{
                    background: isClicked ? "#111815" : "linear-gradient(135deg, #15803D, #22C55E)",
                    color: "#FFFFFF",
                    textAlign: "center",
                    padding: "22px",
                    borderRadius: 22,
                    fontSize: 26,
                    fontWeight: 900,
                    boxShadow: "0 14px 28px rgba(21,128,61,0.28)",
                    transform: `scale(${btnScale})`,
                  }}
                >
                  {isClicked ? "Following ✓" : "Follow Sekarang"}
                </div>
              </div>

              {/* Bottom Tab Bar */}
              <div style={{ display: "flex", justifyContent: "space-around", paddingTop: 14, borderTop: "1px solid rgba(17,45,32,0.08)", fontSize: 17, fontWeight: 800, color: "#64748B" }}>
                <span>Home</span>
                <span style={{ color: "#15803D" }}>Market</span>
                <span>Alert</span>
                <span>Profil</span>
              </div>
            </div>

            <VirtualCursor
              fromX={430}
              fromY={980}
              toX={258}
              toY={825}
              startFrame={25}
              clickFrame={62}
            />
          </div>
        </VoSyncedReveal>
      </div>
    </CameraRig>
  );
};
