import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import {
  AlertTriangle,
  ArrowRight,
  BarChart2,
  Lock,
  ShieldAlert,
  ShieldCheck,
  TrendingDown,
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
  h = 315,
  padR = 138,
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

// 16 organic candles: 2x lot entry -> small pullback -> sharp reversal hitting margin call
const OVERLOT_WAVE_CANDLES: readonly OhlcTuple[] = [
  [100, 103, 98, 101],
  [101, 104, 99, 102],
  [102, 106, 100, 104],
  [104, 107, 101, 103],
  [103, 109, 102, 107],
  [107, 111, 105, 108],
  [108, 112, 106, 110], // Over-lot entry zone
  [110, 113, 104, 105], // Reversal starts
  [105, 107, 98, 99],
  [99, 102, 95, 100], // Mini bounce
  [100, 101, 91, 92],
  [92, 95, 86, 87],
  [87, 90, 83, 88], // Mini bounce
  [88, 89, 78, 79],
  [79, 82, 72, 74],
  [74, 76, 65, 67], // Margin call hit
];

// ==============================================================================
// SCENE 1 (0ms - 11900ms): Risk Paradox Split (1% Ring Pagi vs -100% Malam Ludes)
// ==============================================================================
export const D30A: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const ringProg = interpolate(frame, [20, 78], [0, 1], {
    easing: easeCurve("expoOut"),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const cliffProg = interpolate(frame, [95, 175], [0, 1], {
    easing: easeCurve("expoOut"),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fatalRecoil = impactRecoil(frame, 272, fps, 14); // "reaksi fatal" ~9060ms

  return (
    <CameraRig
      drift={0.14}
      continuousPush={0.014}
      autoMotionBlur={0.35}
      keyframes={[
        { frame: 0, zoom: 1.0, x: 0, y: 0, curve: "expoOut" },
        { frame: 120, zoom: 1.03, x: -6, y: 4, curve: "expoOut" },
        { frame: 260, zoom: 1.055, x: 6, y: -4, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={1}>
          <div style={{ ...crystalShell, padding: 34, display: "flex", flexDirection: "column", gap: 22 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontSize: 18, fontWeight: 900, letterSpacing: 1.2, color: "#0F6C3A" }}>
                  JEBAKAN REAKSI PASCA STOP LOSS
                </div>
                <div style={{ fontSize: 32, fontWeight: 900, color: "#111815", marginTop: 4 }}>
                  Rugi Kecil → Akun Ludes
                </div>
              </div>
              <VoSyncedReveal triggerMs={5240} sceneStartMs={0} durationFrames={14} curve="expoOut" floatAmp={2}>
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
                  LUDES
                </div>
              </VoSyncedReveal>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "0.86fr 1.14fr", gap: 20, alignItems: "stretch" }}>
              <VoSyncedReveal triggerMs={1160} sceneStartMs={0} durationFrames={14} curve="expoOut" floatAmp={2}>
                <div
                  style={{
                    ...tileMint,
                    padding: "26px 18px",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 14,
                  }}
                >
                  <svg width={150} height={150} viewBox="0 0 150 150">
                    <circle cx={75} cy={75} r={58} fill="none" stroke="rgba(21,128,61,0.16)" strokeWidth={14} />
                    <circle
                      cx={75}
                      cy={75}
                      r={58}
                      fill="none"
                      stroke="#15803D"
                      strokeWidth={14}
                      strokeLinecap="round"
                      strokeDasharray={`${364 * ringProg} 364`}
                      transform="rotate(-90 75 75)"
                    />
                    <text x={75} y={84} textAnchor="middle" fontSize={36} fontWeight={900} fill="#0F6C3A">
                      1%
                    </text>
                  </svg>
                  <div style={{ fontSize: 18, fontWeight: 900, color: "#0F6C3A" }}>RISIKO PAGI</div>
                </div>
              </VoSyncedReveal>

              <VoSyncedReveal triggerMs={3240} sceneStartMs={0} durationFrames={14} curve="expoOut" floatAmp={2}>
                <div
                  style={{
                    ...tileRose,
                    padding: "24px 22px",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    gap: 10,
                  }}
                >
                  <div style={{ fontSize: 17, fontWeight: 900, color: "#B91C1C" }}>MALAM HARI</div>
                  <div style={{ fontSize: 54, fontWeight: 900, color: "#DC2626", lineHeight: 1 }}>
                    -{Math.round(100 * cliffProg)}%
                  </div>
                  <div style={{ ...crystalWell, height: 86, padding: 8, display: "flex", alignItems: "center" }}>
                    <svg width={260} height={68} viewBox="0 0 260 68" style={{ width: "100%", height: "auto" }}>
                      <path
                        d="M 10 14 L 85 18 L 145 34 L 248 60"
                        fill="none"
                        stroke="#DC2626"
                        strokeWidth={5.5}
                        strokeLinecap="round"
                        strokeDasharray={280}
                        strokeDashoffset={280 * (1 - cliffProg)}
                      />
                      {cliffProg > 0.9 && <circle cx={248} cy={60} r={7} fill="#DC2626" />}
                    </svg>
                  </div>
                  <div style={{ fontSize: 17, fontWeight: 800, color: "#991B1B" }}>Modal Habis Tak Bersisa</div>
                </div>
              </VoSyncedReveal>
            </div>

            <VoSyncedReveal triggerMs={9060} sceneStartMs={0} durationFrames={14} curve="expoOut" floatAmp={2}>
              <div
                style={{
                  ...tileEmerald,
                  padding: "20px 26px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  transform: `scale(${fatalRecoil.scale})`,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 21, fontWeight: 900 }}>
                  <ShieldAlert size={24} /> 1 Reaksi Emosi Setelah Kena Stop Loss!
                </div>
                <div style={{ padding: "8px 18px", borderRadius: 999, background: "rgba(255,255,255,0.22)", fontSize: 18, fontWeight: 900 }}>
                  FATAL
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
// SCENE 2 (11900ms - 15867ms): 3-Step Margin Drain (Eskalasi Dalam 12 Jam)
// ==============================================================================
export const D30B: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 11900 }) => {
  const steps = [
    { time: "08:00 PAGI", val: "-1%", desc: "Kena SL", tile: tileNeutral, col: "#111815", trigger: 12360 },
    { time: "13:00 SIANG", val: "-25%", desc: "Naik Lot", tile: tileRose, col: "#B91C1C", trigger: 13520 },
    { time: "21:00 MALAM", val: "-100%", desc: "MC Ludes", tile: tileRose, col: "#DC2626", trigger: 14260 },
  ];

  return (
    <CameraRig
      drift={0.14}
      continuousPush={0.014}
      keyframes={[
        { frame: 0, zoom: 1.0, x: 0, y: 0, curve: "expoOut" },
        { frame: 80, zoom: 1.035, x: 6, y: -4, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <div style={{ ...crystalShell, padding: 34, display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 18, fontWeight: 900, letterSpacing: 1.2, color: "#0F6C3A" }}>
            ESKALASI DALAM 12 JAM
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16 }}>
            {steps.map((s, idx) => (
              <VoSyncedReveal key={idx} triggerMs={s.trigger} sceneStartMs={sceneStartMs} durationFrames={12} curve="expoOut" floatAmp={2}>
                <div
                  style={{
                    ...s.tile,
                    padding: "28px 14px",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 12,
                    textAlign: "center",
                  }}
                >
                  <div style={{ fontSize: 15, fontWeight: 900, color: "#5E7266" }}>{s.time}</div>
                  <div style={{ fontSize: 46, fontWeight: 900, color: s.col, lineHeight: 1 }}>{s.val}</div>
                  <div style={{ fontSize: 18, fontWeight: 800, color: s.col }}>{s.desc}</div>
                </div>
              </VoSyncedReveal>
            ))}
          </div>

          <VoSyncedReveal triggerMs={14800} sceneStartMs={sceneStartMs} durationFrames={12} curve="expoOut" floatAmp={2}>
            <div style={{ ...tileNeutral, padding: "20px 24px", textAlign: "center", fontSize: 21, fontWeight: 900, color: "#111815" }}>
              Kenapa satu kekalahan kecil bisa meruntuhkan akun?
            </div>
          </VoSyncedReveal>
        </div>
      </div>
    </CameraRig>
  );
};

// ==============================================================================
// SCENE 3 (15867ms - 23733ms): 60-Box Endurance Matrix (Ketahanan Risiko 1%)
// ==============================================================================
export const D30C: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 15867 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const totalBoxes = 60;

  return (
    <CameraRig
      drift={0.12}
      continuousPush={0.015}
      keyframes={[
        { frame: 0, zoom: 1.0, x: 0, y: 0, curve: "expoOut" },
        { frame: 150, zoom: 1.035, x: -6, y: 4, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <div style={{ ...crystalShell, padding: 34, display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontSize: 18, fontWeight: 900, letterSpacing: 1.2, color: "#0F6C3A" }}>
              KETAHANAN RISIKO 1% / POSISI
            </div>
            <VoSyncedReveal triggerMs={18560} sceneStartMs={sceneStartMs} durationFrames={12} curve="expoOut">
              <div style={{ padding: "8px 18px", borderRadius: 999, background: "#DCFCE7", color: "#0F6C3A", fontSize: 18, fontWeight: 900 }}>
                60+ NAPAS
              </div>
            </VoSyncedReveal>
          </div>

          <div
            style={{
              ...crystalWell,
              padding: 20,
              display: "grid",
              gridTemplateColumns: "repeat(10, 1fr)",
              gap: 10,
            }}
          >
            {Array.from({ length: totalBoxes }).map((_, idx) => {
              const g = graphStagger(frame, 18, 120, idx, totalBoxes, fps, "expoOut", STYLE_THEME.springs.pop);
              return (
                <div
                  key={idx}
                  style={{
                    height: 30,
                    borderRadius: 8,
                    background: idx < 50 ? "#15803D" : "#34D399",
                    transform: `scale(${g})`,
                    opacity: g,
                  }}
                />
              );
            })}
          </div>

          <VoSyncedReveal triggerMs={20980} sceneStartMs={sceneStartMs} durationFrames={14} curve="expoOut" floatAmp={2}>
            <div style={{ ...tileMint, padding: "20px 24px", textAlign: "center", fontSize: 21, fontWeight: 900, color: "#0F6C3A" }}>
              Butuh puluhan kali kalah beruntun untuk menghabiskan akun!
            </div>
          </VoSyncedReveal>
        </div>
      </div>
    </CameraRig>
  );
};

// ==============================================================================
// SCENE 4 (23733ms - 32467ms): 2x Lot Exploder (Jebakan Emosi Balas Dendam)
// ==============================================================================
export const D30D: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 23733 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const exploderRecoil = impactRecoil(frame, 232, fps, 14); // "2x lipat" ~31420ms

  return (
    <CameraRig
      drift={0.14}
      continuousPush={0.015}
      keyframes={[
        { frame: 0, zoom: 1.0, x: 0, y: 0, curve: "expoOut" },
        { frame: 160, zoom: 1.04, x: 6, y: -4, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <div style={{ ...crystalShell, padding: 34, display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontSize: 18, fontWeight: 900, letterSpacing: 1.2, color: "#B91C1C" }}>
              JEBAKAN EMOSI BALAS DENDAM
            </div>
            <AlertTriangle size={24} color="#DC2626" />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", gap: 14, alignItems: "center" }}>
            <VoSyncedReveal triggerMs={24600} sceneStartMs={sceneStartMs} durationFrames={14} direction="left" curve="expoOut">
              <div style={{ ...tileNeutral, padding: "28px 18px", textAlign: "center" }}>
                <div style={{ fontSize: 15, fontWeight: 800, color: "#5E7266" }}>LOT NORMAL</div>
                <div style={{ fontSize: 42, fontWeight: 900, color: "#111815", marginTop: 6 }}>1× LOT</div>
              </div>
            </VoSyncedReveal>

            <ArrowRight size={32} color="#DC2626" />

            <VoSyncedReveal triggerMs={30140} sceneStartMs={sceneStartMs} durationFrames={14} direction="right" curve="expoOut">
              <div style={{ ...tileRose, padding: "28px 18px", textAlign: "center", transform: `scale(${exploderRecoil.scale})` }}>
                <div style={{ fontSize: 15, fontWeight: 800, color: "#B91C1C" }}>TANPA SETUP JELAS</div>
                <div style={{ fontSize: 42, fontWeight: 900, color: "#DC2626", marginTop: 6 }}>2× LOT!</div>
              </div>
            </VoSyncedReveal>
          </div>

          <VoSyncedReveal triggerMs={31420} sceneStartMs={sceneStartMs} durationFrames={14} curve="expoOut" floatAmp={2}>
            <div style={{ ...tileRose, padding: "22px 24px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 22, fontWeight: 900, color: "#111815" }}>Akibatnya Saldo Tergerus:</span>
              <span style={{ fontSize: 32, fontWeight: 900, color: "#DC2626" }}>-4× LIPAT!</span>
            </div>
          </VoSyncedReveal>
        </div>
      </div>
    </CameraRig>
  );
};

// ==============================================================================
// SCENE 5 (32467ms - 39467ms): 16-Candle Wave Margin Call (-4x Lipat)
// ==============================================================================
export const D30E: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 32467 }) => {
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
              <BarChart2 size={24} color="#B91C1C" />
              <span style={{ fontSize: 18, fontWeight: 900, color: "#B91C1C", letterSpacing: 1 }}>
                HARGA BERBALIK SEDIKIT SAJA
              </span>
            </div>
            <VoSyncedReveal triggerMs={35860} sceneStartMs={sceneStartMs} durationFrames={12} curve="expoOut">
              <div style={{ padding: "7px 16px", borderRadius: 999, background: "#FEE2E2", color: "#DC2626", fontSize: 17, fontWeight: 900 }}>
                MARGIN CALL
              </div>
            </VoSyncedReveal>
          </div>

          <div style={{ ...crystalWell, padding: "12px 10px" }}>
            <OhlcStaggerChart
              candles={OVERLOT_WAVE_CANDLES}
              startFrame={6}
              burstFrames={135}
              minP={60}
              maxP={118}
              h={315}
              zone={{ top: 78, bottom: 64, fill: "rgba(220,38,38,0.12)" }}
              levels={[
                { p: 108, l: "2× LOT", c: "#B45309", tc: "#B45309", bg: "#FEF3C7", pill: true },
                { p: 72, l: "MC! -4×", c: "#DC2626", tc: "#DC2626", bg: "#FEE2E2", pill: true },
              ]}
              markerDot={{ idx: 14, triggerFrame: 112, color: "#DC2626" }}
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <div style={{ ...tileNeutral, padding: "16px 18px", textAlign: "center" }}>
              <div style={{ fontSize: 19, fontWeight: 900, color: "#111815" }}>Entry 2× Lot Tanpa Setup</div>
            </div>
            <div style={{ ...tileRose, padding: "16px 18px", textAlign: "center" }}>
              <div style={{ fontSize: 19, fontWeight: 900, color: "#B91C1C" }}>Saldo Tergerus -4×!</div>
            </div>
          </div>
        </div>
      </div>
    </CameraRig>
  );
};

// ==============================================================================
// SCENE 6 (39467ms - 50200ms): Circuit Breaker (2x Rugi Berturut = STOP)
// ==============================================================================
export const D30F: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 39467 }) => {
  const frame = useCurrentFrame();
  const lockActive = frame >= 82; // "berhenti sejenak setelah 2x rugi beruntun"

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
              ATURAN TRADER KONSISTEN
            </div>
            <div style={{ padding: "8px 18px", borderRadius: 999, background: "#DCFCE7", color: "#0F6C3A", fontSize: 17, fontWeight: 900 }}>
              DISIPLIN
            </div>
          </div>

          <VoSyncedReveal triggerMs={42180} sceneStartMs={sceneStartMs} durationFrames={16} direction="scale" curve="expoOut" floatAmp={2}>
            <div
              style={{
                ...tileEmerald,
                padding: "40px 26px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 16,
                textAlign: "center",
                transform: lockActive ? "scale(1.02)" : "scale(1)",
              }}
            >
              <Lock size={54} color="#FDE047" />
              <div style={{ fontSize: 34, fontWeight: 900, lineHeight: 1.15 }}>
                2× RUGI BERTURUT = STOP
              </div>
              <div style={{ fontSize: 20, fontWeight: 700, opacity: 0.9 }}>
                Tutup Platform • Istirahat Sejenak
              </div>
            </div>
          </VoSyncedReveal>

          <VoSyncedReveal triggerMs={45240} sceneStartMs={sceneStartMs} durationFrames={14} curve="expoOut" floatAmp={2}>
            <div style={{ ...tileNeutral, padding: "20px 24px", textAlign: "center", fontSize: 21, fontWeight: 900, color: "#111815" }}>
              Pasar selalu buka lagi besok, modal hancur tak kembali sendiri!
            </div>
          </VoSyncedReveal>
        </div>
      </div>
    </CameraRig>
  );
};

// ==============================================================================
// SCENE 7 (50200ms - 55767ms): CTA Permanen iPhone 9:19.5 (@dupoinjkt2)
// ==============================================================================
export const D30G: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 50200 }) => {
  const frame = useCurrentFrame();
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
        <VoSyncedReveal triggerMs={50200} sceneStartMs={sceneStartMs} durationFrames={16} direction="scale" curve="expoOut" floatAmp={2}>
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
                  <div style={{ fontSize: 25, fontWeight: 900, marginTop: 2 }}>Kalkulator Risiko</div>
                </div>
                <div style={{ padding: "7px 14px", borderRadius: 999, background: "rgba(255,255,255,0.22)", fontSize: 16, fontWeight: 900 }}>
                  1% RULE
                </div>
              </div>

              <div style={{ ...tileMint, padding: "20px 22px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 800, color: "#0F6C3A" }}>BATAS MAKSIMAL</div>
                  <div style={{ fontSize: 23, fontWeight: 900, color: "#111815" }}>1% Risiko / Trade</div>
                </div>
                <div style={{ padding: "7px 14px", borderRadius: 999, background: "#DCFCE7", color: "#0F6C3A", fontSize: 15, fontWeight: 900 }}>
                  AMAN ✓
                </div>
              </div>

              <div style={{ ...tileRose, padding: "20px 22px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 800, color: "#B91C1C" }}>REM DARURAT</div>
                  <div style={{ fontSize: 23, fontWeight: 900, color: "#111815" }}>Stop Setelah 2× Rugi</div>
                </div>
                <div style={{ padding: "7px 14px", borderRadius: 999, background: "#FEE2E2", color: "#B91C1C", fontSize: 14, fontWeight: 900 }}>
                  NO REVENGE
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
