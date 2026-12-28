import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { noise2D } from "@remotion/noise";
import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  Landmark,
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

function easeCurve(name: EasingName) {
  const [x1, y1, x2, y2] = STYLE_THEME.easings[name];
  return Easing.bezier(x1, y1, x2, y2);
}

/* Unified White-Mint Porcelain + Pastel Mint/Rose + Deep Forest Emerald Tokens */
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
  borderRadius: 22,
  border: "1.5px solid rgba(255, 255, 255, 0.32)",
  boxShadow: "0 12px 28px rgba(14, 105, 55, 0.24), inset 0 2px 2px rgba(255, 255, 255, 0.28)",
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
  pill?: boolean;
};

/**
 * Shared Zero-Start Speed-Graph + Per-Candle Spring OHLC Chart Renderer.
 * Every candle & optional volume bar stays at 0 before its staggered onset,
 * then pops with individual Remotion spring physics along a curved S-curve wave.
 */
const OhlcStaggerChart: React.FC<{
  candles: readonly OhlcTuple[];
  vols?: readonly number[];
  startFrame: number;
  burstFrames: number;
  minP: number;
  maxP: number;
  w?: number;
  h?: number;
  padR?: number;
  levels: readonly ChartLevel[];
  zone?: { top: number; bottom: number; fill: string };
  pulseTarget?: { idx: number; price: number; color: string; appearAfterFrac?: number };
}> = ({
  candles,
  vols,
  startFrame,
  burstFrames,
  minP,
  maxP,
  w = 800,
  h = 370,
  padR = 114,
  levels,
  zone,
  pulseTarget,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const padL = 18;
  const padT = 18;
  const padB = vols ? 78 : 22;
  const py = (p: number) => padT + ((maxP - p) / (maxP - minP)) * (h - padT - padB);
  const slotW = (w - padL - padR) / candles.length;
  const bodyW = Math.max(18, slotW * 0.72);
  const cx = (i: number) => padL + slotW * (i + 0.5);
  const livePulse = 0.6 + 0.4 * Math.sin((frame / fps) * Math.PI * 3.8);

  const zoneProgress = zone ? momentumStep(frame, startFrame, startFrame + Math.round(0.45 * fps), "snapInOut") : 0;
  const pulseVal = pulseTarget
    ? graphStagger(frame, startFrame, burstFrames, pulseTarget.idx, candles.length, fps, "snapInOut", STYLE_THEME.springs.pop)
    : 0;

  return (
    <svg width="100%" viewBox={`0 0 ${w} ${h}`} style={{ display: "block" }}>
      {zone && zoneProgress > 0.01 && (
        <rect
          x={padL}
          y={py(zone.top)}
          width={(w - padL - padR) * Math.min(1, zoneProgress)}
          height={Math.max(4, py(zone.bottom) - py(zone.top))}
          rx={8}
          fill={zone.fill}
        />
      )}

      {levels.map((g) => (
        <g key={`${g.p}-${g.l}`}>
          <line x1={padL} y1={py(g.p)} x2={w - padR} y2={py(g.p)} stroke={g.c} strokeWidth={g.pill ? 2.4 : 1.8} strokeDasharray="7 5" />
          {g.pill && <rect x={w - padR + 8} y={py(g.p) - 15} width={96} height={30} rx={8} fill={g.c} />}
          <text
            x={g.pill ? w - padR + 56 : w - padR + 12}
            y={py(g.p) + 6}
            textAnchor={g.pill ? "middle" : "start"}
            fill={g.tc}
            fontSize={17}
            fontWeight={900}
          >
            {g.l}
          </text>
        </g>
      ))}

      {candles.map(([o, hi, lo, c], i) => {
        const sp = graphStagger(frame, startFrame, burstFrames, i, candles.length, fps, "snapInOut", STYLE_THEME.springs.pop);
        if (sp <= 0.005) return null;
        const pClamp = Math.max(0, sp);
        const bull = c >= o;
        const xMid = cx(i);
        const yTop = py(Math.max(o, c));
        const yBot = py(Math.min(o, c));
        const fullH = Math.max(5, yBot - yTop);
        const bodyH = fullH * pClamp;
        const bodyY = bull ? yBot - bodyH : yTop;
        const midY = (py(hi) + py(lo)) / 2;
        const wickTop = midY - (midY - py(hi)) * pClamp;
        const wickBot = midY + (py(lo) - midY) * pClamp;
        const volH = vols ? vols[i] * 56 * pClamp : 0;

        return (
          <g key={i} opacity={Math.min(1, pClamp * 1.6)}>
            <line
              x1={xMid}
              y1={wickTop}
              x2={xMid}
              y2={wickBot}
              stroke={bull ? "#0F6C3A" : "#B91C1C"}
              strokeWidth={2.5}
              strokeLinecap="round"
            />
            <rect
              x={xMid - bodyW / 2}
              y={bodyY}
              width={bodyW}
              height={bodyH}
              rx={4}
              fill={bull ? "#16A34A" : "#DC2626"}
            />
            {vols && (
              <rect
                x={xMid - bodyW / 2}
                y={h - 10 - volH}
                width={bodyW}
                height={volH}
                rx={3}
                fill={bull ? "rgba(22,163,74,0.28)" : "rgba(220,38,38,0.34)"}
              />
            )}
          </g>
        );
      })}

      {pulseTarget && pulseVal > (pulseTarget.appearAfterFrac ?? 0.65) && (
        <g opacity={Math.min(1, pulseVal)}>
          <circle cx={cx(pulseTarget.idx)} cy={py(pulseTarget.price)} r={11 + livePulse * 7} fill="rgba(220,38,38,0.24)" />
          <circle cx={cx(pulseTarget.idx)} cy={py(pulseTarget.price)} r={6} fill={pulseTarget.color} stroke="#FFFFFF" strokeWidth={2.5} />
        </g>
      )}
    </svg>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 1 (0.0–8.9s): HOOK 18-CANDLE SUPPLY ROOF $3,605 REJECTION            */
/* -------------------------------------------------------------------------- */
const S1_CANDLES: readonly OhlcTuple[] = [
  [3584, 3588, 3581, 3587], [3587, 3592, 3585, 3591], [3591, 3598, 3589, 3596],
  [3596, 3604, 3595, 3602], [3602, 3606, 3598, 3600], [3600, 3603, 3595, 3596],
  [3596, 3599, 3593, 3598], [3598, 3605, 3597, 3603], [3603, 3607, 3598, 3599],
  [3599, 3601, 3595, 3597], [3597, 3602, 3596, 3601], [3601, 3605, 3597, 3598],
  [3598, 3600, 3594, 3595], [3595, 3599, 3593, 3597], [3597, 3604, 3595, 3598],
  [3598, 3602, 3594, 3596], [3596, 3600, 3593, 3595], [3595, 3599, 3592, 3594],
];
const S1_VOLS = [0.42, 0.55, 0.85, 0.92, 0.72, 0.65, 0.45, 0.78, 0.88, 0.58, 0.46, 0.62, 0.48, 0.35, 0.5, 0.38, 0.32, 0.36];

export const D18A: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sf = (s: number) => Math.round(s * fps);

  // Beat 1 (0.12s..2.6s): hopeful climb; Beat 2 (4.0s..6.4s): roof rejection + physical recoil
  const phase1 = graphStagger(frame, sf(0.12), sf(2.4), 7, 18, fps);
  const recoil = impactRecoil(frame, sf(4.4), fps, 1.0);

  return (
    <CameraRig
      continuousPush={0.022}
      drift={0.36}
      keyframes={[
        { ms: 0, zoom: 0.94, y: 18 },
        { ms: 2800, zoom: 1.02, y: 0, curve: "snapInOut" },
        { ms: 5400, zoom: 1.10, y: -12, curve: "whipInOut" },
      ]}
    >
      <CameraParallaxBackdrop depth={0.28} />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={0.14}>
          <div style={{ display: "flex", flexDirection: "column", gap: 14, transform: `scale(${recoil.scale}) translateY(${recoil.y}px)` }}>
            <div style={{ ...crystalShell, padding: 24 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                <div>
                  <div style={{ fontSize: 17, fontWeight: 800, color: "#0F6C3A" }}>XAU/USD • M15 REJECTION</div>
                  <div style={{ fontSize: 31, fontWeight: 900, color: "#111815" }}>Mentok Atap $3,605</div>
                </div>
                <div style={{ background: "#DC2626", color: "#FFFFFF", borderRadius: 999, padding: "8px 18px", fontSize: 18, fontWeight: 900 }}>
                  GAGAL NAIK
                </div>
              </div>

              <div style={{ ...crystalWell, padding: 12 }}>
                <OhlcStaggerChart
                  candles={S1_CANDLES}
                  vols={S1_VOLS}
                  startFrame={sf(0.12)}
                  burstFrames={sf(3.6)}
                  minP={3578}
                  maxP={3611}
                  h={395}
                  zone={{ top: 3608, bottom: 3602, fill: "rgba(220,38,38,0.12)" }}
                  levels={[
                    { p: 3605, l: "$3,605", c: "#DC2626", tc: "#FFFFFF", pill: true },
                    { p: 3600, l: "$3,600", c: "rgba(17,45,32,0.28)", tc: "#5E7266", pill: false },
                  ]}
                  pulseTarget={{ idx: 8, price: 3607, color: "#DC2626", appearAfterFrac: 0.7 }}
                />
              </div>
            </div>

            <VoSyncedReveal triggerMs={5200} direction="up" floatAmp={2.4}>
              <div
                style={{
                  ...tileRose,
                  padding: "16px 20px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  opacity: phase1 > 0.05 ? 1 : 0.9,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <ShieldAlert size={28} color="#B91C1C" strokeWidth={2.4} />
                  <div>
                    <div style={{ fontSize: 22, fontWeight: 900, color: "#B91C1C" }}>Banyak Buyer Nyangkut</div>
                    <div style={{ fontSize: 17, fontWeight: 700, color: "#111815" }}>Yakin reli akhir tahun, harga mandek</div>
                  </div>
                </div>
                <div style={{ background: "#DC2626", color: "#FFFFFF", borderRadius: 999, padding: "7px 16px", fontSize: 17, fontWeight: 900 }}>
                  TAHAN
                </div>
              </div>
            </VoSyncedReveal>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 2 (8.9–12.7s): BIG QUESTION — SANTA RALLY VS TEMBOK MAKRO 5,02%      */
/* -------------------------------------------------------------------------- */
export const D18B: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sf = (s: number) => Math.round(s * fps);

  // Speed-Graph bar fill strictly from 0 after 14f incoming transition (~0.42s -> 2.1s)
  const p2 = momentumStep(frame, sf(0.4), sf(2.15), "whipInOut");
  const dragPct = Math.round(p2 * 15);
  const btnKick = springStep(frame, sf(2.2), fps, STYLE_THEME.springs.pop);

  return (
    <CameraRig
      continuousPush={0.02}
      drift={0.34}
      keyframes={[
        { ms: 0, zoom: 0.94, x: -24 },
        { ms: 1600, zoom: 1.03, x: 0, curve: "whipInOut" },
        { ms: 3400, zoom: 1.09, x: 18, curve: "snapInOut" },
      ]}
    >
      <CameraParallaxBackdrop depth={0.26} />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={0.14}>
          <div style={{ ...crystalShell, padding: 24, display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <div style={{ fontSize: 17, fontWeight: 800, color: "#0F6C3A" }}>ANOMALI AKHIR TAHUN</div>
                <div style={{ fontSize: 30, fontWeight: 900, color: "#111815" }}>Harapan vs Tembok Makro</div>
              </div>
              <div style={{ ...tileMint, borderRadius: 999, padding: "8px 16px", fontSize: 17, fontWeight: 900, color: "#0F6C3A" }}>
                CEK DATA
              </div>
            </div>

            <div style={{ ...crystalWell, padding: 18 }}>
              <div style={{ fontSize: 17, fontWeight: 800, color: "#5E7266", marginBottom: 10 }}>RELI NATAL VS TEKANAN 2026</div>
              <svg viewBox="0 0 700 108" width="100%" style={{ display: "block" }}>
                <defs>
                  <clipPath id="d18bMintClip">
                    <rect x={0} y={4} width={455 * p2} height={42} rx={12} />
                  </clipPath>
                  <clipPath id="d18bRoseClip">
                    <rect x={0} y={60} width={575 * p2} height={42} rx={12} />
                  </clipPath>
                </defs>
                {/* Track 1: Bias Reli */}
                <rect x={0} y={4} width={700} height={42} rx={12} fill="rgba(22,163,74,0.14)" />
                <text x={18} y={31} fill="#0F6C3A" fontSize={20} fontWeight={800}>Bias Reli Desember</text>
                <g clipPath="url(#d18bMintClip)">
                  <rect x={0} y={4} width={700} height={42} rx={12} fill="#16A34A" />
                  <text x={18} y={31} fill="#FFFFFF" fontSize={20} fontWeight={800}>Bias Reli Desember</text>
                </g>

                {/* Track 2: Drag Makro */}
                <rect x={0} y={60} width={700} height={42} rx={12} fill="rgba(220,38,38,0.14)" />
                <text x={18} y={87} fill="#991B1B" fontSize={20} fontWeight={900}>Tekanan Yield + DXY</text>
                <g clipPath="url(#d18bRoseClip)">
                  <rect x={0} y={60} width={700} height={42} rx={12} fill="#DC2626" />
                  <text x={18} y={87} fill="#FFFFFF" fontSize={20} fontWeight={900}>Tekanan Yield + DXY</text>
                </g>
                <text x={685} y={87} textAnchor="end" fill="#B91C1C" fontSize={21} fontWeight={900}>-{dragPct}%</text>
              </svg>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <VoSyncedReveal triggerMs={sceneStartMs + 350} sceneStartMs={sceneStartMs} direction="left">
                <div style={{ ...tileMint, padding: "16px 18px" }}>
                  <div style={{ fontSize: 16, fontWeight: 800, color: "#0F6C3A" }}>HARAPAN TRADER</div>
                  <div style={{ fontSize: 27, fontWeight: 900, color: "#111815", display: "flex", alignItems: "center", gap: 6, margin: "4px 0" }}>
                    Reli Natal <TrendingUp size={24} color="#15803D" />
                  </div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: "#5E7266" }}>Bias musiman</div>
                </div>
              </VoSyncedReveal>
              <VoSyncedReveal triggerMs={sceneStartMs + 1050} sceneStartMs={sceneStartMs} direction="right">
                <div style={{ ...tileRose, padding: "16px 18px" }}>
                  <div style={{ fontSize: 16, fontWeight: 800, color: "#991B1B" }}>FAKTA PASAR</div>
                  <div style={{ fontSize: 27, fontWeight: 900, color: "#B91C1C", margin: "4px 0" }}>Tembok 5,02%</div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: "#111815" }}>Beban bunga tinggi</div>
                </div>
              </VoSyncedReveal>
            </div>

            <div
              style={{
                ...tileEmerald,
                padding: "16px 22px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                transform: `scale(${0.92 + 0.08 * btnKick})`,
                opacity: Math.min(1, btnKick * 1.4),
              }}
            >
              <span style={{ fontSize: 22, fontWeight: 900 }}>3 Angka Makro Penahan Emas</span>
              <div style={{ background: "#FFFFFF", color: "#0E6937", borderRadius: 999, padding: "7px 16px", fontSize: 17, fontWeight: 900, display: "flex", alignItems: "center", gap: 6 }}>
                BUKA <ArrowRight size={17} />
              </div>
            </div>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 3 (12.7–18.7s): EKSPEKTASI VS REALITA DATAR ($3,600 STALL)          */
/* -------------------------------------------------------------------------- */
const S3_CANDLES: readonly OhlcTuple[] = [
  [3589, 3594, 3587, 3593], [3593, 3599, 3591, 3597], [3597, 3603, 3595, 3601],
  [3601, 3605, 3598, 3602], [3602, 3604, 3597, 3599], [3599, 3603, 3596, 3601],
  [3601, 3604, 3598, 3600], [3600, 3602, 3596, 3598], [3598, 3601, 3596, 3600],
  [3600, 3603, 3597, 3601], [3601, 3603, 3598, 3599], [3599, 3602, 3597, 3600],
  [3600, 3603, 3598, 3601], [3601, 3603, 3597, 3599], [3599, 3602, 3597, 3600],
  [3600, 3602, 3597, 3599], [3599, 3602, 3597, 3600], [3600, 3602, 3598, 3600],
];
const S3_VOLS = [0.85, 0.92, 0.88, 0.72, 0.64, 0.56, 0.48, 0.42, 0.36, 0.32, 0.28, 0.24, 0.22, 0.2, 0.18, 0.16, 0.16, 0.15];

export const D18C: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sf = (s: number) => Math.round(s * fps);
  const stallRecoil = impactRecoil(frame, sf(4.2), fps, 0.85);

  return (
    <CameraRig
      continuousPush={0.02}
      drift={0.34}
      keyframes={[
        { ms: 0, zoom: 0.94, y: 16 },
        { ms: 2600, zoom: 1.03, y: 0, curve: "whipInOut" },
        { ms: 5300, zoom: 1.09, y: -12, curve: "snapInOut" },
      ]}
    >
      <CameraParallaxBackdrop depth={0.28} />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={0.14}>
          <div style={{ ...crystalShell, padding: 24, transform: `scale(${stallRecoil.scale}) translateY(${stallRecoil.y}px)` }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
              <div>
                <div style={{ fontSize: 17, fontWeight: 800, color: "#0F6C3A" }}>DESEMBER 2026</div>
                <div style={{ fontSize: 30, fontWeight: 900, color: "#111815" }}>Laju Reli Kehabisan Bensin</div>
              </div>
              <div style={{ background: "#A7E7C2", color: "#0E5A31", borderRadius: 999, padding: "8px 16px", fontSize: 17, fontWeight: 900 }}>
                STALL $3,600
              </div>
            </div>

            <div style={{ ...crystalWell, padding: 12, marginBottom: 14 }}>
              <OhlcStaggerChart
                candles={S3_CANDLES}
                vols={S3_VOLS}
                startFrame={sf(0.42)}
                burstFrames={sf(2.7)}
                minP={3582}
                maxP={3610}
                h={375}
                zone={{ top: 3605, bottom: 3595, fill: "rgba(22,163,74,0.08)" }}
                levels={[
                  { p: 3605, l: "$3,605", c: "rgba(17,45,32,0.22)", tc: "#5E7266", pill: false },
                  { p: 3600, l: "$3,600", c: "#0E6937", tc: "#FFFFFF", pill: true },
                ]}
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <VoSyncedReveal triggerMs={sceneStartMs + 2200} sceneStartMs={sceneStartMs} direction="left">
                <div style={{ ...tileNeutral, padding: "14px 18px" }}>
                  <div style={{ fontSize: 16, fontWeight: 800, color: "#5E7266" }}>LOW MINGGUAN</div>
                  <div style={{ fontSize: 28, fontWeight: 900, color: "#111815" }}>$3,568</div>
                </div>
              </VoSyncedReveal>
              <VoSyncedReveal triggerMs={sceneStartMs + 4200} sceneStartMs={sceneStartMs} direction="right">
                <div style={{ ...tileMint, padding: "14px 18px" }}>
                  <div style={{ fontSize: 16, fontWeight: 800, color: "#0F6C3A" }}>STABILISASI</div>
                  <div style={{ fontSize: 26, fontWeight: 900, color: "#0F6C3A" }}>$3,595–$3,605</div>
                </div>
              </VoSyncedReveal>
            </div>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 4 (18.7–26.8s): TWIN MACRO CHARTS — US10Y 5,02% + DXY 106,20         */
/* -------------------------------------------------------------------------- */
const US10Y_CANDLES: readonly OhlcTuple[] = [
  [4.82, 4.85, 4.80, 4.84], [4.84, 4.86, 4.82, 4.85], [4.85, 4.89, 4.83, 4.88],
  [4.88, 4.90, 4.86, 4.87], [4.87, 4.91, 4.85, 4.90], [4.90, 4.93, 4.88, 4.92],
  [4.92, 4.95, 4.90, 4.94], [4.94, 4.95, 4.91, 4.92], [4.92, 4.96, 4.91, 4.95],
  [4.95, 4.98, 4.93, 4.97], [4.97, 5.00, 4.95, 4.99], [4.99, 5.01, 4.97, 4.98],
  [4.98, 5.02, 4.97, 5.01], [5.01, 5.03, 4.99, 5.02], [5.02, 5.04, 5.00, 5.03],
  [5.03, 5.05, 5.01, 5.02],
];

const DXY_CANDLES: readonly OhlcTuple[] = [
  [105.4, 105.6, 105.3, 105.5], [105.5, 105.7, 105.4, 105.6], [105.6, 105.8, 105.5, 105.7],
  [105.7, 105.9, 105.5, 105.6], [105.6, 105.8, 105.5, 105.8], [105.8, 106.0, 105.7, 105.9],
  [105.9, 106.1, 105.8, 106.0], [106.0, 106.1, 105.8, 105.9], [105.9, 106.2, 105.9, 106.1],
  [106.1, 106.3, 106.0, 106.2], [106.2, 106.3, 106.0, 106.1], [106.1, 106.4, 106.1, 106.3],
  [106.3, 106.4, 106.1, 106.2], [106.2, 106.3, 106.1, 106.2], [106.2, 106.4, 106.1, 106.3],
  [106.3, 106.4, 106.1, 106.2],
];

export const D18D: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sf = (s: number) => Math.round(s * fps);

  // Beat A (0.45s..3.2s): US 10Y breaks 5.02%; Beat B (4.5s..7.0s): DXY climbs to 106.20
  const pYield = momentumStep(frame, sf(0.45), sf(3.2), "whipInOut");
  const pDxy = momentumStep(frame, sf(4.5), sf(6.8), "whipInOut");
  const yieldTxt = (4.8 + pYield * 0.22).toFixed(2).replace(".", ",");
  const dxyTxt = (105.4 + pDxy * 0.8).toFixed(2).replace(".", ",");
  const yieldRecoil = impactRecoil(frame, sf(2.9), fps, 0.9);
  const dxyRecoil = impactRecoil(frame, sf(6.4), fps, 0.9);

  return (
    <CameraRig
      continuousPush={0.02}
      drift={0.34}
      keyframes={[
        { ms: 0, zoom: 0.94, y: 18 },
        { ms: 3400, zoom: 1.03, y: -4, curve: "whipInOut" },
        { ms: 6800, zoom: 1.09, y: -14, curve: "snapInOut" },
      ]}
    >
      <CameraParallaxBackdrop depth={0.28} />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={0.14}>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <div style={{ ...tileRose, padding: "14px 18px", transform: `scale(${yieldRecoil.scale})` }}>
                <div style={{ fontSize: 16, fontWeight: 800, color: "#991B1B" }}>US 10Y YIELD</div>
                <div style={{ fontSize: 36, fontWeight: 900, color: "#B91C1C" }}>{yieldTxt}% ↑</div>
              </div>
              <div style={{ ...tileMint, padding: "14px 18px", transform: `scale(${dxyRecoil.scale})` }}>
                <div style={{ fontSize: 16, fontWeight: 800, color: "#0F6C3A" }}>INDEKS DOLAR</div>
                <div style={{ fontSize: 36, fontWeight: 900, color: "#111815" }}>{dxyTxt} ↑</div>
              </div>
            </div>

            <div style={{ ...crystalShell, padding: 18, display: "flex", flexDirection: "column", gap: 12 }}>
              <VoSyncedReveal triggerMs={sceneStartMs + 150} sceneStartMs={sceneStartMs} direction="left">
                <div style={{ ...crystalWell, padding: "12px 14px" }}>
                  <div style={{ fontSize: 16, fontWeight: 800, color: "#B91C1C", marginBottom: 4 }}>OBLIGASI AS 10-TAHUN (16 CANDLE)</div>
                  <OhlcStaggerChart
                    candles={US10Y_CANDLES}
                    startFrame={sf(0.45)}
                    burstFrames={sf(2.5)}
                    minP={4.77}
                    maxP={5.08}
                    h={185}
                    padR={92}
                    levels={[{ p: 5.02, l: "5,02%", c: "#DC2626", tc: "#FFFFFF", pill: true }]}
                    pulseTarget={{ idx: 15, price: 5.02, color: "#DC2626", appearAfterFrac: 0.6 }}
                  />
                </div>
              </VoSyncedReveal>

              <VoSyncedReveal triggerMs={sceneStartMs + 4200} sceneStartMs={sceneStartMs} direction="right">
                <div style={{ ...crystalWell, padding: "12px 14px" }}>
                  <div style={{ fontSize: 16, fontWeight: 800, color: "#0F6C3A", marginBottom: 4 }}>DXY DOLLAR INDEX (16 CANDLE)</div>
                  <OhlcStaggerChart
                    candles={DXY_CANDLES}
                    startFrame={sf(4.5)}
                    burstFrames={sf(2.1)}
                    minP={105.2}
                    maxP={106.55}
                    h={185}
                    padR={92}
                    levels={[{ p: 106.2, l: "106,20", c: "#15803D", tc: "#FFFFFF", pill: true }]}
                    pulseTarget={{ idx: 15, price: 106.2, color: "#15803D", appearAfterFrac: 0.6 }}
                  />
                </div>
              </VoSyncedReveal>
            </div>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 5 (26.8–41.7s): FEDWATCH 84% DONUT + BOND ROTATION (5,02% VS 0%)     */
/* -------------------------------------------------------------------------- */
export const D18E: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sf = (s: number) => Math.round(s * fps);

  // Speed-Graph circular sweep 0 -> 84% synced with spring counter & bond flow recoil
  const p5 = momentumStep(frame, sf(0.55), sf(3.6), "whipInOut");
  const fedPct = Math.round(p5 * 84);
  const lockKick = impactRecoil(frame, sf(3.6), fps, 0.95);
  const r = 104;
  const cx = 145;
  const cy = 145;
  const circ = 2 * Math.PI * r;
  const arcLen = circ * (p5 * 0.84);

  return (
    <CameraRig
      continuousPush={0.022}
      drift={0.34}
      keyframes={[
        { ms: 0, zoom: 0.94, y: 16 },
        { ms: 5800, zoom: 1.03, y: 0, curve: "snapInOut" },
        { ms: 12200, zoom: 1.10, y: -12, curve: "whipInOut" },
      ]}
    >
      <CameraParallaxBackdrop depth={0.28} />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={0.14}>
          <div style={{ ...crystalShell, padding: 24, display: "flex", flexDirection: "column", gap: 16, transform: `scale(${lockKick.scale}) translateY(${lockKick.y}px)` }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <div style={{ fontSize: 17, fontWeight: 800, color: "#0F6C3A" }}>CME FEDWATCH • JANUARI 2027</div>
                <div style={{ fontSize: 30, fontWeight: 900, color: "#111815" }}>Rotasi Dana Institusi</div>
              </div>
              <div style={{ background: "#DC2626", color: "#FFFFFF", borderRadius: 999, padding: "8px 16px", fontSize: 17, fontWeight: 900 }}>
                84% (+25 BPS)
              </div>
            </div>

            <div style={{ ...crystalWell, padding: 16, display: "grid", gridTemplateColumns: "0.95fr 1.05fr", gap: 16 }}>
              <div style={{ ...tileNeutral, padding: 16, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                <svg width="270" height="270" viewBox="0 0 290 290" style={{ display: "block" }}>
                  <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(17,45,32,0.09)" strokeWidth={24} />
                  {arcLen > 0.5 && (
                    <circle
                      cx={cx}
                      cy={cy}
                      r={r}
                      fill="none"
                      stroke="#DC2626"
                      strokeWidth={24}
                      strokeDasharray={`${arcLen} ${circ}`}
                      strokeLinecap="round"
                      transform={`rotate(-90 ${cx} ${cy})`}
                    />
                  )}
                  <text x={cx} y={cy + 8} textAnchor="middle" fill="#B91C1C" fontSize={54} fontWeight={900}>
                    {fedPct}%
                  </text>
                  <text x={cx} y={cy + 40} textAnchor="middle" fill="#5E7266" fontSize={16} fontWeight={800}>
                    FED HIKE +25 BPS
                  </text>
                </svg>
              </div>

              <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 14 }}>
                <VoSyncedReveal triggerMs={sceneStartMs + 8200} sceneStartMs={sceneStartMs} focusEndMs={sceneStartMs + 14800} direction="right">
                  <div style={{ ...tileMint, padding: "18px 20px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                      <Landmark size={18} color="#0F6C3A" />
                      <span style={{ fontSize: 16, fontWeight: 800, color: "#0F6C3A" }}>OBLIGASI AS (YIELD)</span>
                    </div>
                    <div style={{ fontSize: 33, fontWeight: 900, color: "#0F6C3A" }}>5,02% Pasti ✓</div>
                  </div>
                </VoSyncedReveal>

                <VoSyncedReveal triggerMs={sceneStartMs + 11800} sceneStartMs={sceneStartMs} direction="right">
                  <div style={{ ...tileRose, padding: "18px 20px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                      <AlertTriangle size={18} color="#B91C1C" />
                      <span style={{ fontSize: 16, fontWeight: 800, color: "#B91C1C" }}>EMAS (XAU/USD)</span>
                    </div>
                    <div style={{ fontSize: 33, fontWeight: 900, color: "#B91C1C" }}>0,00% Yield</div>
                  </div>
                </VoSyncedReveal>
              </div>
            </div>

            <VoSyncedReveal triggerMs={sceneStartMs + 9000} sceneStartMs={sceneStartMs} direction="up">
              <div style={{ ...tileEmerald, padding: "16px 20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontSize: 21, fontWeight: 900 }}>Modal besar pilih imbal hasil obligasi →</span>
                <div style={{ background: "#FFFFFF", color: "#0E6937", borderRadius: 999, padding: "7px 14px", fontSize: 16, fontWeight: 900 }}>
                  TEKAN EMAS
                </div>
              </div>
            </VoSyncedReveal>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 6 (41.7–50.4s): 18-CANDLE DOWNSIDE MAP ($3,605 -> $3,568)            */
/* -------------------------------------------------------------------------- */
const S6_CANDLES: readonly OhlcTuple[] = [
  [3598, 3602, 3596, 3601], [3601, 3604, 3599, 3602], [3602, 3606, 3598, 3599],
  [3599, 3601, 3595, 3596], [3596, 3598, 3591, 3592], [3592, 3594, 3586, 3588],
  [3588, 3590, 3582, 3583], [3583, 3586, 3578, 3580], [3580, 3584, 3576, 3582],
  [3582, 3585, 3575, 3577], [3577, 3580, 3570, 3572], [3572, 3576, 3568, 3570],
  [3570, 3573, 3566, 3568], [3568, 3572, 3565, 3570], [3570, 3573, 3566, 3568],
  [3568, 3571, 3564, 3567], [3567, 3572, 3565, 3569], [3569, 3573, 3566, 3568],
];
const S6_VOLS = [0.3, 0.35, 0.55, 0.65, 0.78, 0.85, 0.9, 0.7, 0.52, 0.68, 0.82, 0.94, 0.98, 0.68, 0.55, 0.62, 0.48, 0.45];

export const D18F: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sf = (s: number) => Math.round(s * fps);
  const sweepRecoil = impactRecoil(frame, sf(5.4), fps, 1.0);

  return (
    <CameraRig
      continuousPush={0.022}
      drift={0.34}
      keyframes={[
        { ms: 0, zoom: 0.94, y: 18 },
        { ms: 3400, zoom: 1.03, y: 0, curve: "whipInOut" },
        { ms: 7200, zoom: 1.10, y: -12, curve: "snapInOut" },
      ]}
    >
      <CameraParallaxBackdrop depth={0.28} />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={0.14}>
          <div style={{ ...crystalShell, padding: 24, transform: `scale(${sweepRecoil.scale}) translateY(${sweepRecoil.y}px)` }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
              <div>
                <div style={{ fontSize: 17, fontWeight: 800, color: "#0F6C3A" }}>SKENARIO XAU/USD</div>
                <div style={{ fontSize: 29, fontWeight: 900, color: "#111815" }}>Di Bawah $3,605 Masih Berat</div>
              </div>
              <div style={{ background: "#0E6937", color: "#FFFFFF", borderRadius: 999, padding: "8px 16px", fontSize: 17, fontWeight: 900 }}>
                PETA LEVEL
              </div>
            </div>

            <div style={{ ...crystalWell, padding: 12, marginBottom: 14 }}>
              <OhlcStaggerChart
                candles={S6_CANDLES}
                vols={S6_VOLS}
                startFrame={sf(0.4)}
                burstFrames={sf(4.2)}
                minP={3561}
                maxP={3610}
                h={385}
                zone={{ top: 3607, bottom: 3603, fill: "rgba(22,163,74,0.12)" }}
                levels={[
                  { p: 3605, l: "$3,605", c: "#15803D", tc: "#0F6C3A", pill: false },
                  { p: 3600, l: "$3,600", c: "rgba(17,45,32,0.28)", tc: "#5E7266", pill: false },
                  { p: 3568, l: "$3,568", c: "#DC2626", tc: "#FFFFFF", pill: true },
                ]}
                pulseTarget={{ idx: 12, price: 3568, color: "#DC2626", appearAfterFrac: 0.7 }}
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <VoSyncedReveal triggerMs={sceneStartMs + 1600} sceneStartMs={sceneStartMs} direction="left">
                <div style={{ ...tileMint, padding: "14px 18px", fontSize: 20, fontWeight: 900, color: "#0F6C3A" }}>
                  Kuat &gt; $3,605: Reda
                </div>
              </VoSyncedReveal>
              <VoSyncedReveal triggerMs={sceneStartMs + 5200} sceneStartMs={sceneStartMs} direction="right">
                <div style={{ ...tileRose, padding: "14px 18px", fontSize: 20, fontWeight: 900, color: "#B91C1C" }}>
                  Tertahan: Uji $3,568
                </div>
              </VoSyncedReveal>
            </div>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 7 (50.4–55.3s): 9:19.5 LIGHT-PORCELAIN IPHONE PERMANENT CTA          */
/* -------------------------------------------------------------------------- */
const S7_SPARK_PTS: readonly [number, number][] = [
  [16, 28], [94, 42], [176, 36], [248, 66], [318, 58], [380, 78],
];

function renderProgPoly(points: readonly [number, number][], p: number): string {
  const c = Math.max(0, Math.min(1, p));
  if (c <= 0) return "";
  const seg = (points.length - 1) * c;
  const idx = Math.floor(seg);
  const f = seg - idx;
  const out = points.slice(0, idx + 1);
  if (idx < points.length - 1 && f > 0) {
    out.push([points[idx][0] + (points[idx + 1][0] - points[idx][0]) * f, points[idx][1] + (points[idx + 1][1] - points[idx][1]) * f]);
  }
  return out.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
}

export const D18G: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sf = (s: number) => Math.round(s * fps);

  const sparkP = momentumStep(frame, sf(0.4), sf(2.0), "whipInOut");
  const sparkStr = renderProgPoly(S7_SPARK_PTS, sparkP);

  const clickStartF = sf(0.95);
  const clickTapF = sf(1.85);
  const clicked = frame >= clickTapF;
  const pressDip = interpolate(frame, [clickTapF - 2, clickTapF, clickTapF + 6], [1, 0.92, 1], {
    easing: easeCurve("backSoft"),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const rippleP = momentumStep(frame, clickTapF, clickTapF + sf(0.65), "expoOut");
  const jitter = noise2D("d18-phone", frame * 0.02, 0.4) * 1.4;

  return (
    <CameraRig
      continuousPush={0.02}
      drift={0.28}
      keyframes={[
        { ms: 0, zoom: 0.93, y: 18 },
        { ms: 1600, zoom: 1.0, y: 0, curve: "whipInOut" },
        { ms: 4400, zoom: 1.06, y: -8, curve: "snapInOut" },
      ]}
    >
      <CameraParallaxBackdrop depth={0.24} />
      <div style={{ ...stageCenteredStyle, alignItems: "center" }}>
        <DepthLayer depth={0.14}>
          <div style={{ position: "relative", width: 495, aspectRatio: "9 / 19.5", transform: `translateY(${jitter}px)` }}>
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
                  padding: "20px 22px 24px",
                  boxSizing: "border-box",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  overflow: "hidden",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 8px" }}>
                  <span style={{ fontSize: 17, fontWeight: 800, color: "#111815" }}>08:41</span>
                  <div style={{ width: 122, height: 32, borderRadius: 999, background: "#0F172A" }} />
                  <span style={{ fontSize: 16, fontWeight: 800, color: "#0F6C3A" }}>5G</span>
                </div>

                <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 14 }}>
                  <VoSyncedReveal triggerMs={sceneStartMs} sceneStartMs={sceneStartMs} direction="up">
                    <div style={{ ...tileMint, padding: 16 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 15, fontWeight: 800, color: "#0F6C3A", marginBottom: 6 }}>
                        <span>MACRO RADAR LIVE</span>
                        <span>PRESSURE ↓</span>
                      </div>
                      <div style={{ fontSize: 21, fontWeight: 900, color: "#111815", marginBottom: 8 }}>
                        US10Y 5,02% • DXY 106,20
                      </div>
                      <svg width="100%" viewBox="0 0 396 98" style={{ display: "block" }}>
                        <line x1={12} y1={22} x2={384} y2={22} stroke="rgba(17,45,32,0.2)" strokeWidth={2} strokeDasharray="6 4" />
                        <line x1={12} y1={80} x2={384} y2={80} stroke="#DC2626" strokeWidth={2} strokeDasharray="6 4" />
                        {sparkStr && <polyline points={sparkStr} fill="none" stroke="#DC2626" strokeWidth={5} strokeLinecap="round" />}
                      </svg>
                    </div>
                  </VoSyncedReveal>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                    <VoSyncedReveal triggerMs={sceneStartMs + 500} sceneStartMs={sceneStartMs} direction="left">
                      <div style={{ ...tileRose, padding: "12px 14px" }}>
                        <div style={{ fontSize: 14, fontWeight: 800, color: "#991B1B" }}>FED JAN</div>
                        <div style={{ fontSize: 21, fontWeight: 900, color: "#111815" }}>84% +25bps</div>
                      </div>
                    </VoSyncedReveal>
                    <VoSyncedReveal triggerMs={sceneStartMs + 850} sceneStartMs={sceneStartMs} direction="right">
                      <div style={{ ...tileNeutral, padding: "12px 14px" }}>
                        <div style={{ fontSize: 14, fontWeight: 800, color: "#5E7266" }}>LOW EMAS</div>
                        <div style={{ fontSize: 21, fontWeight: 900, color: "#111815" }}>$3,568</div>
                      </div>
                    </VoSyncedReveal>
                  </div>

                  <VoSyncedReveal triggerMs={sceneStartMs + 1150} sceneStartMs={sceneStartMs} direction="up">
                    <div style={{ ...tileNeutral, padding: "14px 16px", display: "flex", alignItems: "center", gap: 12 }}>
                      <div style={{ ...appIconGreen, width: 48, height: 48, fontSize: 20, fontWeight: 900, color: "#FFFFFF" }}>
                        D2
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 19, fontWeight: 900, color: "#111815", display: "flex", alignItems: "center", gap: 5 }}>
                          Dupoin Jakarta 2 <BadgeCheck size={18} color="#15803D" />
                        </div>
                        <div style={{ fontSize: 15, fontWeight: 700, color: "#5E7266" }}>@dupoinjkt2</div>
                      </div>
                    </div>
                  </VoSyncedReveal>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 12, alignItems: "center" }}>
                  <div
                    style={{
                      width: "100%",
                      borderRadius: 18,
                      padding: "16px 20px",
                      background: clicked ? "#0E6937" : "#15803D",
                      color: "#FFFFFF",
                      fontSize: 22,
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
                    {clicked ? "Mengikuti @dupoinjkt2 ✓" : "Follow Sekarang"}
                  </div>
                  <div style={{ width: 138, height: 6, borderRadius: 999, background: "rgba(15, 23, 42, 0.2)" }} />
                </div>
              </div>
            </div>

            <VirtualCursor
              fromX={410}
              fromY={760}
              toX={248}
              toY={976}
              startFrame={clickStartF}
              clickFrame={clickTapF}
            />
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};
