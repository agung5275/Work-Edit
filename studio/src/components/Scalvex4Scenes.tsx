import React from "react";
import { evolvePath } from "@remotion/paths";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Bot,
  CheckCircle2,
  Cpu,
  Lock,
  Radio,
  ShieldCheck,
  Target,
  TrendingDown,
  TrendingUp,
  Zap,
} from "lucide-react";
import {
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { STYLE_THEME } from "../theme";
import { FrostedCard, VirtualCursor, VoSyncedReveal } from "./MotionPrimitives";
import { CameraRig } from "./CameraRig";

const C = STYLE_THEME.colors;

function useMs(sceneStartMs: number) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return sceneStartMs + (frame / fps) * 1000;
}

function prog(
  ms: number,
  startMs: number,
  durMs: number,
  curve: keyof typeof STYLE_THEME.easings = "expoOut",
) {
  return interpolate(ms, [startMs, startMs + durMs], [0, 1], {
    easing: Easing.bezier(...STYLE_THEME.easings[curve]),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
}

const fmt = (n: number) =>
  Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ",");

const DiveShell: React.FC<{
  children: React.ReactNode;
  durationInFrames: number;
  immediateStart?: boolean;
  exit?: "in" | "out";
}> = ({ children, durationInFrames, immediateStart = false, exit = "in" }) => {
  const frame = useCurrentFrame();
  const enterP = immediateStart
    ? 1
    : interpolate(frame, [0, 14], [0, 1], {
        easing: Easing.bezier(...STYLE_THEME.easings.expoOut),
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
  const exitP = interpolate(frame, [durationInFrames - 12, durationInFrames], [0, 1], {
    easing: Easing.bezier(...STYLE_THEME.easings.easeInSmooth),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const scale =
    (0.92 + 0.08 * enterP) * (exit === "in" ? 1 + exitP * 0.14 : 1 - exitP * 0.08);
  const blur = (1 - enterP) * 5 + exitP * 6;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        opacity: Math.min(1, enterP * 1.4) * (1 - exitP),
        transform: `scale(${scale})`,
        filter: blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : "none",
      }}
    >
      {children}
    </div>
  );
};

const STAGE: React.CSSProperties = {
  position: "absolute",
  top: 465,
  bottom: 485,
  left: 0,
  right: 0,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
};

const DISPLAY: React.CSSProperties = {
  fontWeight: 900,
  letterSpacing: -3,
  lineHeight: 0.98,
};

// =============================================================================
// SCENE 1 (0 - 7600ms) BARE WHIPSAW TRACKER
// =============================================================================
const PTS: Array<[number, number]> = [
  [20, 540],
  [120, 450],
  [190, 480],
  [330, 300],
  [420, 340],
  [560, 150],
  [640, 300],
  [700, 450],
  [760, 580],
  [810, 540],
  [860, 330],
];
const PT_T = [1280, 1700, 1900, 2400, 2600, 3000, 3400, 4300, 5400, 6500, 7000];

export const S1BareWhipsaw: React.FC<{ sceneStartMs: number; durationInFrames: number }> = ({
  sceneStartMs,
  durationInFrames,
}) => {
  const ms = useMs(sceneStartMs);
  const xs = PTS.map((p) => p[0]);
  const ys = PTS.map((p) => p[1]);
  const opts = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
  const hx = interpolate(ms, PT_T, xs, opts);
  const hy = interpolate(ms, PT_T, ys, opts);
  const reached = PT_T.filter((t) => t <= ms).length;

  const build = (from: number, to: number, withHead: boolean) => {
    const pts: Array<[number, number]> = PTS.slice(from, Math.min(to, reached));
    if (withHead) pts.push([hx, hy]);
    if (pts.length === 0) return "";
    return "M " + pts.map((p) => `${p[0]} ${p[1]}`).join(" L ");
  };
  const peaked = ms >= 3000;
  const greenD = build(0, 6, !peaked);
  const redD = peaked ? build(5, 11, true) : "";

  const price = 3640 + ((580 - hy) / 430) * 220;
  const falling = ms >= 3400;

  const buyP = prog(ms, 2400, 450, "backSoft");
  const slP = prog(ms, 4000, 500, "expoOut");
  const hit1 = prog(ms, 4560, 800, "expoOut");
  const sellP = prog(ms, 6000, 450, "backSoft");
  const hit2 = prog(ms, 6660, 800, "expoOut");

  return (
    <DiveShell durationInFrames={durationInFrames} immediateStart exit="in">
      <CameraRig
        drift={0.28}
        autoMotionBlur={0.36}
        keyframes={[
          { ms: 0, x: -14, y: 0, zoom: 1.0, rotateY: -2, curve: "expoOut" },
          { ms: 3000, x: 8, y: -24, zoom: 1.04, rotateY: 1.5, curve: "appleFluid" },
          { ms: 5400, x: 16, y: 20, zoom: 1.06, rotateY: -1, curve: "quintOut" },
          { ms: 7200, x: 8, y: 6, zoom: 1.03, rotateY: 0, curve: "appleFluid" },
        ]}
      >
        <div style={STAGE}>
          <div style={{ position: "relative", width: 920, height: 880 }}>
            <div style={{ position: "absolute", top: 0, left: 24 }}>
              <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: 5, color: C.mintAccent }}>
                XAU / USD
              </div>
              <div
                style={{
                  ...DISPLAY,
                  fontSize: 136,
                  fontVariantNumeric: "tabular-nums",
                  color: falling ? C.lossRed : C.mintDeep,
                }}
              >
                ${fmt(price)}
              </div>
            </div>

            <svg
              width={920}
              height={660}
              viewBox="0 0 900 640"
              style={{ position: "absolute", top: 200, left: 0, overflow: "visible" }}
            >
              {[120, 240, 360, 480, 600].map((y) => (
                <line key={y} x1={0} x2={900} y1={y} y2={y} stroke="rgba(15,23,42,0.07)" strokeWidth={2} />
              ))}

              {buyP > 0 && (
                <>
                  <line x1={330} x2={330 + 570 * buyP} y1={300} y2={300} stroke={C.mintBright} strokeWidth={3} strokeDasharray="10 10" />
                  <circle cx={330} cy={300} r={12 * buyP} fill={C.mintBright} />
                  <text x={330} y={262} textAnchor="middle" fontSize={32} fontWeight={900} fill={C.mintDeep} opacity={buyP}>
                    BUY
                  </text>
                </>
              )}

              {slP > 0 && (
                <>
                  <line x1={330} x2={330 + 570 * slP} y1={470} y2={470} stroke={C.lossRed} strokeWidth={3} strokeDasharray="10 10" />
                  <text x={890} y={452} textAnchor="end" fontSize={26} fontWeight={900} fill={C.lossRed} opacity={slP}>
                    STOP LOSS
                  </text>
                </>
              )}
              {hit1 > 0 && hit1 < 1 && (
                <circle cx={709} cy={470} r={10 + 70 * hit1} fill="none" stroke={C.lossRed} strokeWidth={6} opacity={1 - hit1} />
              )}

              {sellP > 0 && (
                <>
                  <line x1={760} x2={760 + 140 * sellP} y1={480} y2={480} stroke="#F59E0B" strokeWidth={3} strokeDasharray="8 8" />
                  <circle cx={760} cy={580} r={12 * sellP} fill="#0F172A" />
                  <text x={760} y={628} textAnchor="middle" fontSize={32} fontWeight={900} fill="#0F172A" opacity={sellP}>
                    SELL
                  </text>
                </>
              )}
              {hit2 > 0 && hit2 < 1 && (
                <circle cx={824} cy={480} r={10 + 70 * hit2} fill="none" stroke="#F59E0B" strokeWidth={6} opacity={1 - hit2} />
              )}

              {greenD && (
                <path d={greenD} fill="none" stroke={C.mintBright} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
              )}
              {redD && (
                <path d={redD} fill="none" stroke={C.lossRed} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
              )}
              <circle cx={hx} cy={hy} r={16} fill={falling ? C.lossRed : C.mintBright} opacity={0.25} />
              <circle cx={hx} cy={hy} r={8} fill={falling ? C.lossRed : C.mintBright} />
            </svg>
          </div>
        </div>
      </CameraRig>
    </DiveShell>
  );
};

// =============================================================================
// SCENE 2 (7600 - 15600ms) LIQUIDITY SWEEP ZONE (Apple Liquid Glass Terminal)
// =============================================================================
export const S2SweepScanner: React.FC<{ sceneStartMs: number; durationInFrames: number }> = ({
  sceneStartMs,
  durationInFrames,
}) => {
  const ms = useMs(sceneStartMs);
  const sweepTop = prog(ms, 9200, 900, "expoOut");
  const sweepBot = prog(ms, 10000, 900, "expoOut");
  const dimInd = ms >= 12500;
  const dimPat = ms >= 14020;

  const sweepPath = "M 30 165 L 120 140 L 185 52 L 245 148 L 360 132 L 445 245 L 520 135 L 690 110";
  const evo = evolvePath(prog(ms, 8200, 2600, "expoOut"), sweepPath);

  return (
    <DiveShell durationInFrames={durationInFrames} exit="out">
      <CameraRig
        drift={0.24}
        autoMotionBlur={0.32}
        keyframes={[
          { ms: 0, x: 0, y: 0, zoom: 1.0, rotateY: 2, curve: "expoOut" },
          { ms: 3400, x: -8, y: 10, zoom: 1.04, rotateY: -1, curve: "appleFluid" },
          { ms: 7200, x: 6, y: -6, zoom: 1.06, rotateY: 0, curve: "quintOut" },
        ]}
      >
        <div style={STAGE}>
          <div style={{ width: 840, display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
            <VoSyncedReveal triggerMs={7800} sceneStartMs={sceneStartMs} direction="up" durationFrames={12}>
              <FrostedCard variant="white" accentTop="mint" width={840} padding="28px 34px" borderRadius={30}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
                  <div>
                    <div style={{ fontSize: 28, fontWeight: 900, color: C.primaryText, letterSpacing: -0.5 }}>
                      Peta Sapuan Atas & Bawah
                    </div>
                    <div style={{ fontSize: 16, fontWeight: 600, color: C.secondaryText, marginTop: 2 }}>
                      Trader manual tersapu di dua sisi likuiditas
                    </div>
                  </div>
                  <div
                    style={{
                      padding: "8px 16px",
                      borderRadius: 999,
                      backgroundColor: "rgba(220, 38, 38, 0.12)",
                      color: C.lossRed,
                      fontSize: 15,
                      fontWeight: 800,
                    }}
                  >
                    2x STOP-OUT
                  </div>
                </div>

                {/* Clean Liquidity Sweep Chart */}
                <div
                  style={{
                    position: "relative",
                    height: 310,
                    borderRadius: 22,
                    backgroundColor: "rgba(255,255,255,0.72)",
                    border: "1px solid rgba(15,23,42,0.08)",
                    padding: "16px 20px",
                    overflow: "hidden",
                  }}
                >
                  {/* Upper & Lower Liquidity Bands */}
                  <div
                    style={{
                      position: "absolute",
                      left: 16,
                      right: 16,
                      top: 20,
                      height: 44,
                      borderRadius: 10,
                      backgroundColor: "rgba(220, 38, 38, 0.10)",
                      border: "1px dashed rgba(220, 38, 38, 0.35)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "0 14px",
                      opacity: sweepTop,
                    }}
                  >
                    <span style={{ fontSize: 14, fontWeight: 800, color: C.lossRed }}>SAPUAN ATAS (SL BUY)</span>
                    <ArrowUpRight size={18} color={C.lossRed} />
                  </div>

                  <div
                    style={{
                      position: "absolute",
                      left: 16,
                      right: 16,
                      bottom: 20,
                      height: 44,
                      borderRadius: 10,
                      backgroundColor: "rgba(220, 38, 38, 0.10)",
                      border: "1px dashed rgba(220, 38, 38, 0.35)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "0 14px",
                      opacity: sweepBot,
                    }}
                  >
                    <span style={{ fontSize: 14, fontWeight: 800, color: C.lossRed }}>SAPUAN BAWAH (SL SELL)</span>
                    <ArrowDownRight size={18} color={C.lossRed} />
                  </div>

                  <svg width="100%" height="100%" viewBox="0 0 720 278" style={{ position: "relative", zIndex: 2 }}>
                    <path
                      d={sweepPath}
                      fill="none"
                      stroke={C.mintDeep}
                      strokeWidth={6}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray={evo.strokeDasharray}
                      strokeDashoffset={evo.strokeDashoffset}
                    />
                    {sweepTop > 0.6 && <circle cx={185} cy={52} r={10} fill={C.lossRed} />}
                    {sweepBot > 0.6 && <circle cx={445} cy={245} r={10} fill={C.lossRed} />}
                  </svg>
                </div>
              </FrostedCard>
            </VoSyncedReveal>

            {/* Bottom Muted Myths Row */}
            <div style={{ width: 840, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
              <VoSyncedReveal triggerMs={12500} sceneStartMs={sceneStartMs} direction="left" durationFrames={11}>
                <FrostedCard variant="white" width="100%" padding="18px 24px" borderRadius={22} style={{ opacity: dimInd ? 0.65 : 1 }}>
                  <div style={{ fontSize: 18, fontWeight: 800, color: C.secondaryText, textDecoration: dimInd ? "line-through" : "none" }}>
                    Bukan Salah Indikator
                  </div>
                </FrostedCard>
              </VoSyncedReveal>
              <VoSyncedReveal triggerMs={14020} sceneStartMs={sceneStartMs} direction="right" durationFrames={11}>
                <FrostedCard variant="white" width="100%" padding="18px 24px" borderRadius={22} style={{ opacity: dimPat ? 0.65 : 1 }}>
                  <div style={{ fontSize: 18, fontWeight: 800, color: C.secondaryText, textDecoration: dimPat ? "line-through" : "none" }}>
                    Bukan Kurang Sabar
                  </div>
                </FrostedCard>
              </VoSyncedReveal>
            </div>
          </div>
        </div>
      </CameraRig>
    </DiveShell>
  );
};

// =============================================================================
// SCENE 3 (15600 - 24600ms) MANUSIA vs ALGORITMA (Consistent White-Mint Liquid Glass)
// =============================================================================
export const S3HumanVsAlgo: React.FC<{ sceneStartMs: number; durationInFrames: number }> = ({
  sceneStartMs,
  durationInFrames,
}) => {
  const ms = useMs(sceneStartMs);
  const humanMs = Math.round(prog(ms, 22440, 1700, "quintOut") * 250);
  const algoDone = ms >= 24040;
  const btcFall = prog(ms, 19860, 2300, "appleFluid");
  const btc = 50000 - btcFall * 3600;

  return (
    <DiveShell durationInFrames={durationInFrames} exit="in">
      <CameraRig
        drift={0.22}
        autoMotionBlur={0.34}
        keyframes={[
          { ms: 0, x: 0, y: 0, zoom: 1.05, rotateY: -2, curve: "expoOut" },
          { ms: 600, x: 0, y: 0, zoom: 1.0, rotateY: 0, curve: "backSoft" },
          { ms: 8400, x: 0, y: 8, zoom: 1.04, rotateY: 0, curve: "appleFluid" },
        ]}
      >
        <div style={STAGE}>
          <div style={{ width: 840, display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
            {/* Top Market Context Strip */}
            <VoSyncedReveal triggerMs={17500} sceneStartMs={sceneStartMs} direction="down" durationFrames={12}>
              <FrostedCard variant="white" accentTop="danger" width={840} padding="22px 30px" borderRadius={28}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <Activity size={26} color={C.lossRed} />
                    <div>
                      <div style={{ fontSize: 22, fontWeight: 900, color: C.primaryText }}>
                        Volatilitas Ekstrem Emas & Kripto
                      </div>
                      <div style={{ fontSize: 15, fontWeight: 600, color: C.secondaryText }}>
                        Bitcoin gagal tembus $50,000 dan berbalik cepat
                      </div>
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 28, fontWeight: 900, color: C.lossRed, fontVariantNumeric: "tabular-nums" }}>
                      ${fmt(btc)}
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: C.secondaryText }}>BTC / USD</div>
                  </div>
                </div>
              </FrostedCard>
            </VoSyncedReveal>

            {/* Dual Reaction Comparison in White-Mint Liquid Glass */}
            <div style={{ width: 840, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
              <VoSyncedReveal triggerMs={22000} sceneStartMs={sceneStartMs} direction="left" durationFrames={12}>
                <FrostedCard variant="danger" width="100%" padding="30px 26px" borderRadius={30}>
                  <div style={{ fontSize: 16, fontWeight: 800, color: "#991B1B" }}>REAKSI MANUSIA</div>
                  <div style={{ fontSize: 72, fontWeight: 900, color: C.lossRed, lineHeight: 1.05, marginTop: 10, fontVariantNumeric: "tabular-nums" }}>
                    {humanMs}
                    <span style={{ fontSize: 28, marginLeft: 6 }}>ms</span>
                  </div>
                  <div style={{ marginTop: 14, height: 10, borderRadius: 99, backgroundColor: "rgba(220,38,38,0.16)", overflow: "hidden" }}>
                    <div style={{ width: `${Math.min(100, (humanMs / 250) * 100)}%`, height: "100%", backgroundColor: C.lossRed, borderRadius: 99 }} />
                  </div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: "#7F1D1D", marginTop: 12 }}>
                    Baru kedip, harga sudah berbalik
                  </div>
                </FrostedCard>
              </VoSyncedReveal>

              <VoSyncedReveal triggerMs={23500} sceneStartMs={sceneStartMs} direction="right" durationFrames={12}>
                <FrostedCard variant="mint" width="100%" padding="30px 26px" borderRadius={30}>
                  <div style={{ fontSize: 16, fontWeight: 800, color: C.mintAccent }}>ALGORITMA AI</div>
                  <div style={{ fontSize: 72, fontWeight: 900, color: C.mintDeep, lineHeight: 1.05, marginTop: 10, fontVariantNumeric: "tabular-nums" }}>
                    {algoDone ? 3 : 1}
                    <span style={{ fontSize: 28, marginLeft: 6 }}>ms</span>
                  </div>
                  <div style={{ marginTop: 14, height: 10, borderRadius: 99, backgroundColor: "rgba(21,128,61,0.16)", overflow: "hidden" }}>
                    <div style={{ width: algoDone ? "100%" : "25%", height: "100%", backgroundColor: C.mintBright, borderRadius: 99 }} />
                  </div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: C.mintDeep, marginTop: 12 }}>
                    Eksekusi otomatis tanpa jeda emosi
                  </div>
                </FrostedCard>
              </VoSyncedReveal>
            </div>
          </div>
        </div>
      </CameraRig>
    </DiveShell>
  );
};

// =============================================================================
// SCENE 4 (24600 - 35200ms) PELUANG DUA ARAH -> WHITE-MINT LIQUID GLASS WORKSPACE
// =============================================================================
export const S4IslandMorph: React.FC<{ sceneStartMs: number; durationInFrames: number }> = ({
  sceneStartMs,
  durationInFrames,
}) => {
  const ms = useMs(sceneStartMs);
  const frame = useCurrentFrame();
  const isStuck = ms >= 31540;

  const buyPath = "M 14 118 L 62 104 L 96 112 L 154 68 L 204 78 L 266 24";
  const sellPath = "M 14 26 L 68 48 L 108 36 L 166 86 L 214 74 L 266 122";
  const drawP = prog(ms, 28280, 1400, "expoOut");
  const buyEvo = evolvePath(drawP, buyPath);
  const sellEvo = evolvePath(drawP, sellPath);

  const robotX = interpolate(ms, [32400, 33600], [0, 520], {
    easing: Easing.bezier(...STYLE_THEME.easings.quintOut),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const shake = ms >= 33600 && ms < 34660 ? Math.sin(frame * 2.0) * 5 : 0;

  return (
    <DiveShell durationInFrames={durationInFrames} exit="out">
      <CameraRig
        drift={0.22}
        autoMotionBlur={0.32}
        keyframes={[
          { ms: 0, x: 0, y: -10, zoom: 1.0, curve: "expoOut" },
          { ms: 4000, x: 0, y: 6, zoom: 1.03, curve: "appleFluid" },
          { ms: 9600, x: 0, y: 0, zoom: 1.05, curve: "quintOut" },
        ]}
      >
        <div style={STAGE}>
          <div style={{ width: 840, display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
            {!isStuck ? (
              <VoSyncedReveal triggerMs={26660} sceneStartMs={sceneStartMs} direction="up" durationFrames={13}>
                <FrostedCard variant="mint" width={840} padding="30px 34px" borderRadius={32}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                    <div>
                      <div style={{ fontSize: 30, fontWeight: 900, color: C.mintDeep, letterSpacing: -0.5 }}>
                        Peluang Dua Arah
                      </div>
                      <div style={{ fontSize: 16, fontWeight: 700, color: C.mintAccent }}>
                        Adaptif mengikuti pergerakan naik & turun
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 10 }}>
                      <span style={{ padding: "8px 16px", borderRadius: 999, backgroundColor: "#15803D", color: "#FFFFFF", fontSize: 14, fontWeight: 800 }}>
                        Tanpa Panik
                      </span>
                      <span style={{ padding: "8px 16px", borderRadius: 999, backgroundColor: "rgba(255,255,255,0.8)", color: C.mintDeep, fontSize: 14, fontWeight: 800 }}>
                        Tanpa Biaya Member
                      </span>
                    </div>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
                    <div style={{ padding: "20px 22px", borderRadius: 24, backgroundColor: "rgba(255,255,255,0.72)", border: "1.5px solid rgba(22,163,74,0.22)" }}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
                        <span style={{ fontSize: 22, fontWeight: 900, color: C.mintDeep }}>BUY</span>
                        <TrendingUp size={24} color={C.mintBright} />
                      </div>
                      <svg width="100%" height="145" viewBox="0 0 280 145">
                        <path d={buyPath} fill="none" stroke={C.mintBright} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={buyEvo.strokeDasharray} strokeDashoffset={buyEvo.strokeDashoffset} />
                      </svg>
                    </div>

                    <div style={{ padding: "20px 22px", borderRadius: 24, backgroundColor: "rgba(255,255,255,0.72)", border: "1.5px solid rgba(220,38,38,0.20)" }}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
                        <span style={{ fontSize: 22, fontWeight: 900, color: C.lossRed }}>SELL</span>
                        <TrendingDown size={24} color={C.lossRed} />
                      </div>
                      <svg width="100%" height="145" viewBox="0 0 280 145">
                        <path d={sellPath} fill="none" stroke={C.lossRed} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={sellEvo.strokeDasharray} strokeDashoffset={sellEvo.strokeDashoffset} />
                      </svg>
                    </div>
                  </div>
                </FrostedCard>
              </VoSyncedReveal>
            ) : (
              <VoSyncedReveal triggerMs={31540} sceneStartMs={sceneStartMs} direction="scale" durationFrames={12} curve="backSoft">
                <FrostedCard variant="danger" width={840} padding="32px 36px" borderRadius={32}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div>
                      <div style={{ fontSize: 30, fontWeight: 900, color: "#7F1D1D" }}>
                        Kelemahan Robot Kaku
                      </div>
                      <div style={{ fontSize: 17, fontWeight: 700, color: "#991B1B", marginTop: 4 }}>
                        Gampang nyangkut saat market berbalik tajam
                      </div>
                    </div>
                    <div style={{ padding: "8px 18px", borderRadius: 999, backgroundColor: C.lossRed, color: "#FFFFFF", fontSize: 15, fontWeight: 800 }}>
                      NYANGKUT
                    </div>
                  </div>

                  <div style={{ position: "relative", marginTop: 28, height: 150, borderRadius: 22, backgroundColor: "rgba(255,255,255,0.68)", border: "1px solid rgba(220,38,38,0.2)", padding: 20 }}>
                    <div style={{ position: "absolute", left: 30, right: 80, top: 72, height: 6, borderRadius: 99, backgroundColor: "rgba(220,38,38,0.18)" }} />
                    <div style={{ position: "absolute", right: 44, top: 24, bottom: 24, width: 10, borderRadius: 8, backgroundColor: C.lossRed }} />
                    <div
                      style={{
                        position: "absolute",
                        left: 34 + robotX + shake,
                        top: 32,
                        width: 84,
                        height: 84,
                        borderRadius: 24,
                        backgroundColor: "#FFFFFF",
                        boxShadow: STYLE_THEME.shadows.floatingPill,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Bot size={44} color={C.lossRed} />
                    </div>
                    <Lock size={26} color={C.lossRed} style={{ position: "absolute", right: 64, top: 18 }} />
                  </div>
                </FrostedCard>
              </VoSyncedReveal>
            )}
          </div>
        </div>
      </CameraRig>
    </DiveShell>
  );
};

// =============================================================================
// SCENE 5 (35200 - 47700ms) EA SCALVEX AI CORE ORBIT
// =============================================================================
const NODES: Array<{ label: string; ms: number; color: string; Icon: React.ComponentType<{ size?: number; color?: string }> }> = [
  { label: "ANTI-MC", ms: 38140, color: "#16A34A", Icon: ShieldCheck },
  { label: "SENTIMEN REAL-TIME", ms: 39120, color: "#0EA5E9", Icon: Radio },
  { label: "BUY", ms: 40700, color: "#16A34A", Icon: TrendingUp },
  { label: "SELL", ms: 41420, color: "#0F172A", Icon: TrendingDown },
  { label: "STOP LOSS", ms: 41920, color: "#F59E0B", Icon: ShieldCheck },
  { label: "TARGET PROFIT", ms: 43000, color: "#10B981", Icon: Target },
];

export const S5AiCoreOrbit: React.FC<{ sceneStartMs: number; durationInFrames: number }> = ({
  sceneStartMs,
  durationInFrames,
}) => {
  const ms = useMs(sceneStartMs);
  const frame = useCurrentFrame();
  const ringP = prog(ms, 40220, 4400, "quintOut");
  const sec = 3 - 3 * ringP;
  const R = 64;
  const circ = 2 * Math.PI * R;
  const coreLabel = ms >= 44960 ? "24/7" : ms >= 44540 ? "3 DET" : `${sec.toFixed(1)}s`;
  const adapt = prog(ms, 45060, 500, "expoOut");
  const noFee = prog(ms, 46960, 500, "expoOut");
  const brandP = prog(ms, 35420, 600, "expoOut");

  return (
    <DiveShell durationInFrames={durationInFrames} exit="in">
      <CameraRig
        drift={0.22}
        autoMotionBlur={0.34}
        keyframes={[
          { ms: 0, x: 0, y: -12, zoom: 1.06, rotateX: 6, curve: "expoOut" },
          { ms: 2800, x: 0, y: 0, zoom: 1.0, rotateX: 0, curve: "appleFluid" },
          { ms: 11000, x: 0, y: 8, zoom: 1.04, rotateX: 0, curve: "quintOut" },
        ]}
      >
        <div style={STAGE}>
          <div style={{ position: "relative", width: 1000, height: 900 }}>
            <div style={{ position: "absolute", top: 10, left: 0, right: 0, textAlign: "center", opacity: brandP, transform: `translateY(${(1 - brandP) * 24}px)` }}>
              <div style={{ ...DISPLAY, fontSize: 130, color: C.mintDeep }}>EA SCALVEX</div>
              <div style={{ width: 580 * brandP, height: 7, margin: "8px auto 0", borderRadius: 4, background: `linear-gradient(90deg, ${C.mintBright}, #10B981)` }} />
            </div>

            <div style={{ position: "absolute", left: 0, right: 0, top: 270, height: 510 }}>
              <div style={{ position: "absolute", left: 170, top: 105, width: 660, height: 300, borderRadius: "50%", border: "3px dashed rgba(21,128,61,0.25)" }} />
              {NODES.map((n, i) => {
                const appear = prog(ms, n.ms, 450, "backSoft");
                if (appear <= 0) return null;
                const ang = (i / NODES.length) * Math.PI * 2 + frame * 0.014;
                const cx = 500 + Math.cos(ang) * 320;
                const cy = 255 + Math.sin(ang) * 145;
                const depth = (Math.sin(ang) + 1) / 2;
                const s = (0.78 + 0.32 * depth) * appear;
                return (
                  <div
                    key={n.label}
                    style={{
                      position: "absolute",
                      left: cx,
                      top: cy,
                      transform: `translate(-50%, -50%) scale(${s})`,
                      zIndex: Math.round(depth * 10),
                      padding: "12px 22px",
                      borderRadius: 999,
                      background: "linear-gradient(155deg, #F8FAFC 0%, #DCEBE4 100%)",
                      border: `2.5px solid ${n.color}`,
                      boxShadow: STYLE_THEME.shadows.floatingPill,
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      fontSize: 24,
                      fontWeight: 900,
                      color: C.primaryText,
                      whiteSpace: "nowrap",
                      opacity: 0.6 + 0.4 * depth,
                    }}
                  >
                    <n.Icon size={24} color={n.color} />
                    {n.label}
                  </div>
                );
              })}

              <div style={{ position: "absolute", left: 500, top: 255, transform: "translate(-50%, -50%)", zIndex: 6 }}>
                <svg width="200" height="200" viewBox="0 0 156 156">
                  <circle cx="78" cy="78" r={R} fill="rgba(255,255,255,0.75)" stroke="rgba(21,128,61,0.18)" strokeWidth="12" />
                  <circle
                    cx="78"
                    cy="78"
                    r={R}
                    fill="none"
                    stroke={C.mintBright}
                    strokeWidth="12"
                    strokeLinecap="round"
                    strokeDasharray={circ}
                    strokeDashoffset={ms >= 44960 ? 0 : circ * (1 - ringP)}
                    transform="rotate(-90 78 78)"
                  />
                  <text x="78" y="88" textAnchor="middle" fontSize={ms >= 44960 ? 38 : 34} fontWeight={900} fill="#14532D">
                    {ms < 38000 ? "AI" : coreLabel}
                  </text>
                </svg>
              </div>
            </div>

            <div style={{ position: "absolute", left: 0, right: 0, bottom: 16, textAlign: "center" }}>
              <div style={{ ...DISPLAY, fontSize: 64, letterSpacing: -2, opacity: adapt, transform: `translateY(${(1 - adapt) * 18}px)`, color: C.mintDeep }}>
                ADAPTIF 24 JAM
              </div>
              <div style={{ ...DISPLAY, fontSize: 64, letterSpacing: -2, opacity: noFee, transform: `translateY(${(1 - noFee) * 18}px)`, color: C.primaryText }}>
                TANPA BAGI HASIL
              </div>
            </div>
          </div>
        </div>
      </CameraRig>
    </DiveShell>
  );
};

// =============================================================================
// SCENE 6 (47700 - 51800ms) CTA: APPLE LIQUID GLASS 5-DAY MILESTONE TRACKER
// =============================================================================
export const S6Cta: React.FC<{ sceneStartMs: number; durationInFrames: number }> = ({
  sceneStartMs,
  durationInFrames,
}) => {
  const ms = useMs(sceneStartMs);
  const { fps } = useVideoConfig();
  const trackP = prog(ms, 49380, 1800, "expoOut");
  const activeDays = Math.min(5, Math.max(1, Math.round(trackP * 5)));
  const pressed = ms >= 50700 && ms < 50920;

  const curveD = "M 16 110 C 90 104, 150 76, 230 68 C 310 60, 390 36, 470 28 C 560 20, 640 12, 710 8";
  const curveEvo = evolvePath(trackP, curveD);

  return (
    <DiveShell durationInFrames={durationInFrames} exit="in">
      <CameraRig
        drift={0.2}
        autoMotionBlur={0.3}
        keyframes={[
          { ms: 0, x: 0, y: -6, zoom: 1.0, curve: "expoOut" },
          { ms: 2400, x: 0, y: 8, zoom: 1.04, curve: "appleFluid" },
        ]}
      >
        <div style={STAGE}>
          <div style={{ position: "relative", width: 840 }}>
            <VoSyncedReveal triggerMs={47800} sceneStartMs={sceneStartMs} direction="up" durationFrames={12}>
              <FrostedCard variant="mint" width={840} padding="34px 38px" borderRadius={34}>
                {/* Header */}
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <div
                      style={{
                        width: 52,
                        height: 52,
                        borderRadius: 16,
                        backgroundColor: "rgba(21,128,61,0.14)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Cpu size={28} color={C.mintDeep} />
                    </div>
                    <div>
                      <div style={{ fontSize: 28, fontWeight: 900, color: C.mintDeep, letterSpacing: -0.5 }}>
                        EA Scalvex
                      </div>
                      <div style={{ fontSize: 15, fontWeight: 700, color: C.mintAccent }}>
                        Anti-MC • Adaptif 24/7
                      </div>
                    </div>
                  </div>
                  <div
                    style={{
                      padding: "8px 18px",
                      borderRadius: 999,
                      backgroundColor: "rgba(255,255,255,0.75)",
                      color: C.mintDeep,
                      fontSize: 15,
                      fontWeight: 800,
                    }}
                  >
                    Uji 5 Hari
                  </div>
                </div>

                {/* Live 5-Day Performance Curve */}
                <div
                  style={{
                    marginTop: 24,
                    height: 145,
                    borderRadius: 22,
                    backgroundColor: "rgba(255,255,255,0.68)",
                    border: "1px solid rgba(21,128,61,0.16)",
                    padding: "14px 18px",
                  }}
                >
                  <svg width="100%" height="100%" viewBox="0 0 726 120">
                    <path
                      d={curveD}
                      fill="none"
                      stroke={C.mintBright}
                      strokeWidth={6}
                      strokeLinecap="round"
                      strokeDasharray={curveEvo.strokeDasharray}
                      strokeDashoffset={curveEvo.strokeDashoffset}
                    />
                  </svg>
                </div>

                {/* 5-Day Segmented Milestone Strip */}
                <div style={{ marginTop: 18, display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 10 }}>
                  {["Hari 1", "Hari 2", "Hari 3", "Hari 4", "Hari 5"].map((d, i) => {
                    const active = i + 1 <= activeDays;
                    return (
                      <div
                        key={d}
                        style={{
                          padding: "12px 8px",
                          borderRadius: 16,
                          textAlign: "center",
                          backgroundColor: active ? "#15803D" : "rgba(255,255,255,0.65)",
                          color: active ? "#FFFFFF" : C.secondaryText,
                          fontSize: 16,
                          fontWeight: 800,
                          border: "1px solid rgba(21,128,61,0.18)",
                        }}
                      >
                        {d}
                      </div>
                    );
                  })}
                </div>

                {/* Refined Glass Footer Action */}
                <div
                  style={{
                    marginTop: 24,
                    padding: "18px 26px",
                    borderRadius: 24,
                    backgroundColor: "rgba(255,255,255,0.85)",
                    border: "1.5px solid rgba(21,128,61,0.24)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    transform: `scale(${pressed ? 0.97 : 1})`,
                  }}
                >
                  <div>
                    <div style={{ fontSize: 24, fontWeight: 900, color: C.mintDeep }}>
                      Mulai Sekarang
                    </div>
                    <div style={{ fontSize: 15, fontWeight: 600, color: C.secondaryText }}>
                      Buktikan performanya dalam 5 hari
                    </div>
                  </div>
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: "50%",
                      backgroundColor: C.mintBright,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <CheckCircle2 size={26} color="#FFFFFF" />
                  </div>
                </div>
              </FrostedCard>
            </VoSyncedReveal>

            <VirtualCursor
              fromX={690}
              fromY={560}
              toX={730}
              toY={455}
              startFrame={Math.round(((49800 - sceneStartMs) / 1000) * fps)}
              clickFrame={Math.round(((50700 - sceneStartMs) / 1000) * fps)}
            />
          </div>
        </div>
      </CameraRig>
    </DiveShell>
  );
};
