import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { noise2D } from "@remotion/noise";
import {
  BadgeCheck,
  ShieldAlert,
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
  h = 360,
  padR = 114,
  levels,
  zone,
  pulseTarget,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const padL = 16;
  const padT = 18;
  const padB = vols ? 74 : 18;
  const py = (p: number) => padT + ((maxP - p) / (maxP - minP)) * (h - padT - padB);
  const slotW = (w - padL - padR) / candles.length;
  const bodyW = Math.max(12, slotW * 0.74);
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
            x={g.pill ? w - padR + 56 : w - padR + 10}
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
        const fullH = Math.max(4, yBot - yTop);
        const bodyH = fullH * pClamp;
        const bodyY = bull ? yBot - bodyH : yTop;
        const midY = (py(hi) + py(lo)) / 2;
        const wickTop = midY - (midY - py(hi)) * pClamp;
        const wickBot = midY + (py(lo) - midY) * pClamp;
        const volH = vols ? vols[i] * 54 * pClamp : 0;

        return (
          <g key={i} opacity={Math.min(1, pClamp * 1.6)}>
            <line x1={xMid} y1={wickTop} x2={xMid} y2={wickBot} stroke={bull ? "#0F6C3A" : "#B91C1C"} strokeWidth={2.5} strokeLinecap="round" />
            <rect x={xMid - bodyW / 2} y={bodyY} width={bodyW} height={bodyH} rx={4} fill={bull ? "#16A34A" : "#DC2626"} />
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
/* SCENE 1 (0.0–14.3s): GIANT $3,604 BACKDROP + ASYMMETRIC 38/62 BENTO        */
/* -------------------------------------------------------------------------- */
const S1_CANDLES: readonly OhlcTuple[] = [
  [3596, 3599, 3594, 3598], [3598, 3602, 3597, 3601], [3601, 3603, 3598, 3599],
  [3599, 3605, 3598, 3604], [3604, 3611, 3602, 3609], [3609, 3612, 3603, 3604],
  [3604, 3606, 3598, 3599], [3599, 3601, 3593, 3595], [3595, 3600, 3594, 3599],
  [3599, 3605, 3598, 3604], [3604, 3607, 3600, 3602], [3602, 3605, 3599, 3603],
  [3603, 3606, 3601, 3605], [3605, 3606, 3600, 3601], [3601, 3605, 3600, 3604],
  [3604, 3606, 3601, 3603], [3603, 3605, 3601, 3604], [3604, 3605, 3602, 3604],
];
const S1_VOLS = [0.35, 0.4, 0.3, 0.6, 0.92, 0.88, 0.65, 0.78, 0.45, 0.55, 0.4, 0.3, 0.35, 0.28, 0.3, 0.22, 0.2, 0.24];

export const D19A: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sf = (s: number) => Math.round(s * fps);
  const bgScale = 0.9 + 0.1 * momentumStep(frame, 0, sf(1.4), "whipInOut");
  const spotP = momentumStep(frame, sf(0.2), sf(2.6), "whipInOut");
  const spotVal = Math.round(3593 + spotP * 11);
  const recoil = impactRecoil(frame, sf(4.4), fps, 0.95);

  return (
    <CameraRig
      continuousPush={0.022}
      drift={0.35}
      keyframes={[
        { ms: 0, zoom: 0.94, y: 18 },
        { ms: 4600, zoom: 1.03, y: 0, curve: "snapInOut" },
        { ms: 10200, zoom: 1.1, y: -12, curve: "whipInOut" },
      ]}
    >
      <CameraParallaxBackdrop depth={0.28} />
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: 415,
          transform: `translateX(-50%) scale(${bgScale})`,
          fontSize: 190,
          fontWeight: 900,
          letterSpacing: -6,
          color: "rgba(15, 23, 42, 0.065)",
          whiteSpace: "nowrap",
          pointerEvents: "none",
          zIndex: 2,
        }}
      >
        $3,604
      </div>

      <div style={{ ...stageCenteredStyle, zIndex: 12 }}>
        <DepthLayer depth={0.14}>
          <div style={{ display: "flex", flexDirection: "column", gap: 14, transform: `scale(${recoil.scale}) translateY(${recoil.y}px)` }}>
            <div style={{ ...crystalShell, padding: 22 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                <div>
                  <div style={{ fontSize: 17, fontWeight: 800, color: "#0F6C3A" }}>XAU/USD • PAGI INI 24 DES</div>
                  <div style={{ fontSize: 30, fontWeight: 900, color: "#111815" }}>Tertahan Pasca Data AS</div>
                </div>
                <div style={{ background: "#FEE2E2", color: "#B91C1C", borderRadius: 999, padding: "8px 18px", fontSize: 18, fontWeight: 900 }}>
                  TERTAHAN
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "0.38fr 0.62fr", gap: 14 }}>
                <div style={{ ...tileNeutral, padding: 18, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                  <div>
                    <div style={{ fontSize: 16, fontWeight: 800, color: "#5E7266" }}>SPOT NOW</div>
                    <div style={{ fontSize: 42, fontWeight: 900, color: "#111815", letterSpacing: -1 }}>
                      ${spotVal.toLocaleString("en-US")}
                    </div>
                  </div>
                  <div style={{ borderTop: "1.5px solid rgba(17,45,32,0.08)", paddingTop: 12, display: "flex", flexDirection: "column", gap: 6 }}>
                    <div style={{ fontSize: 17, fontWeight: 800, color: "#0F6C3A" }}>HIGH: $3,612</div>
                    <div style={{ fontSize: 17, fontWeight: 800, color: "#B91C1C" }}>LOW: $3,593</div>
                  </div>
                  <div style={{ background: "#DCFCE7", color: "#0F6C3A", borderRadius: 999, padding: "8px 12px", textAlign: "center", fontSize: 16, fontWeight: 900 }}>
                    VOL TIPIS
                  </div>
                </div>

                <div style={{ ...crystalWell, padding: 10 }}>
                  <OhlcStaggerChart
                    candles={S1_CANDLES}
                    vols={S1_VOLS}
                    startFrame={sf(0.15)}
                    burstFrames={sf(4.2)}
                    minP={3590}
                    maxP={3614}
                    w={500}
                    h={395}
                    padR={84}
                    zone={{ top: 3612, bottom: 3609, fill: "rgba(220,38,38,0.14)" }}
                    levels={[
                      { p: 3612, l: "$3,612", c: "#DC2626", tc: "#B91C1C" },
                      { p: 3604, l: "$3,604", c: "#0F6C3A", tc: "#0F6C3A" },
                      { p: 3593, l: "$3,593", c: "rgba(17,45,32,0.25)", tc: "#5E7266" },
                    ]}
                    pulseTarget={{ idx: 5, price: 3612, color: "#DC2626", appearAfterFrac: 0.65 }}
                  />
                </div>
              </div>
            </div>

            <VoSyncedReveal triggerMs={9400} direction="up" floatAmp={2.4}>
              <div style={{ ...tileRose, padding: "16px 20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <ShieldAlert size={28} color="#B91C1C" strokeWidth={2.4} />
                  <div>
                    <div style={{ fontSize: 23, fontWeight: 900, color: "#991B1B" }}>Salah Baca Sinyal Semalam</div>
                    <div style={{ fontSize: 17, fontWeight: 700, color: "#111815" }}>Posisi rentan nyangkut jelang libur Natal</div>
                  </div>
                </div>
                <div style={{ background: "#DC2626", color: "#FFFFFF", borderRadius: 999, padding: "7px 16px", fontSize: 17, fontWeight: 900 }}>
                  AWAS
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
/* SCENE 2 (14.3–19.0s): 3D FLOATING TILTED QUESTION LAYER (?)                */
/* -------------------------------------------------------------------------- */
export const D19B: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sf = (s: number) => Math.round(s * fps);
  const badgePop = springStep(frame, sf(1.1), fps, STYLE_THEME.springs.pop);
  const tilt = 6 - 3 * momentumStep(frame, sf(0.35), sf(1.8), "whipInOut");

  return (
    <CameraRig
      continuousPush={0.02}
      drift={0.34}
      keyframes={[
        { ms: 0, zoom: 0.93, x: -24 },
        { ms: 2000, zoom: 1.03, x: 0, curve: "whipInOut" },
        { ms: 4200, zoom: 1.09, x: 16, curve: "snapInOut" },
      ]}
    >
      <CameraParallaxBackdrop depth={0.26} />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={0.14}>
          <div style={{ perspective: 1100, display: "flex", flexDirection: "column", gap: 0 }}>
            <VoSyncedReveal triggerMs={sceneStartMs + 150} sceneStartMs={sceneStartMs} direction="down">
              <div style={{ ...tileMint, padding: "18px 24px", margin: "0 24px -18px", transform: "rotateX(8deg)", opacity: 0.94 }}>
                <div style={{ fontSize: 17, fontWeight: 800, color: "#0F6C3A" }}>PAKET DATA BEA • 23 DES SEMALAM</div>
                <div style={{ fontSize: 22, fontWeight: 700, color: "#111815" }}>Manufaktur Melemah vs Emas Macet</div>
              </div>
            </VoSyncedReveal>

            <div
              style={{
                ...crystalShell,
                padding: 28,
                overflow: "visible",
                transform: `rotateX(${tilt}deg) rotateY(-2deg)`,
                marginTop: 8,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  right: 24,
                  top: -20,
                  width: 68,
                  height: 68,
                  borderRadius: 20,
                  background: "linear-gradient(145deg, #EF4444 0%, #B91C1C 100%)",
                  color: "#FFFFFF",
                  fontSize: 38,
                  fontWeight: 900,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 14px 28px rgba(185, 28, 28, 0.34)",
                  transform: `scale(${badgePop})`,
                }}
              >
                ?
              </div>
              <div style={{ fontSize: 18, fontWeight: 800, color: "#B91C1C", marginBottom: 8 }}>KONTRADIKSI DATA AS</div>
              <div style={{ fontSize: 34, fontWeight: 900, lineHeight: 1.24, color: "#111815", marginBottom: 20 }}>
                Data Pabrik Anjlok Tajam, Kok Harga Emas Tertahan?
              </div>
              <div style={{ ...crystalWell, padding: 14, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                <VoSyncedReveal triggerMs={sceneStartMs + 1000} sceneStartMs={sceneStartMs} direction="left">
                  <div style={{ ...tileNeutral, padding: "16px 20px" }}>
                    <div style={{ fontSize: 16, fontWeight: 800, color: "#5E7266" }}>PABRIK AS</div>
                    <div style={{ fontSize: 32, fontWeight: 900, color: "#15803D", display: "flex", alignItems: "center", gap: 6 }}>
                      <TrendingDown size={28} /> -1,6%
                    </div>
                  </div>
                </VoSyncedReveal>
                <VoSyncedReveal triggerMs={sceneStartMs + 2500} sceneStartMs={sceneStartMs} direction="right">
                  <div style={{ ...tileRose, padding: "16px 20px" }}>
                    <div style={{ fontSize: 16, fontWeight: 800, color: "#991B1B" }}>REAKSI XAU</div>
                    <div style={{ fontSize: 32, fontWeight: 900, color: "#B91C1C" }}>Flat $3,604</div>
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

/* -------------------------------------------------------------------------- */
/* SCENE 3 (19.0–34.6s): HEAD FAKE A — DURABLE -1,6% BULL TRAP              */
/* -------------------------------------------------------------------------- */
const S3_CANDLES: readonly OhlcTuple[] = [
  [3595, 3597, 3593, 3596], [3596, 3598, 3594, 3595], [3595, 3599, 3594, 3598],
  [3598, 3601, 3597, 3600], [3600, 3601, 3598, 3599], [3599, 3603, 3598, 3602],
  [3602, 3606, 3601, 3605], [3605, 3607, 3602, 3603], [3603, 3609, 3602, 3608],
  [3608, 3611, 3606, 3610], [3610, 3612, 3608, 3611], [3611, 3613, 3609, 3612],
  [3612, 3613, 3607, 3609], [3609, 3612, 3608, 3611], [3611, 3614, 3610, 3612],
  [3612, 3613, 3609, 3610], [3610, 3612, 3608, 3611], [3611, 3614, 3610, 3612],
];
const S3_VOLS = [0.28, 0.25, 0.3, 0.42, 0.3, 0.48, 0.68, 0.45, 0.82, 0.9, 0.75, 0.65, 0.5, 0.6, 0.72, 0.48, 0.45, 0.55];

export const D19C: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sf = (s: number) => Math.round(s * fps);
  const durP = momentumStep(frame, sf(0.5), sf(4.2), "whipInOut");
  const durVal = (durP * 1.6).toFixed(1).replace(".", ",");
  const burstRecoil = impactRecoil(frame, sf(11.6), fps, 0.85);

  return (
    <CameraRig
      continuousPush={0.02}
      drift={0.35}
      keyframes={[
        { ms: 0, zoom: 0.94, y: 18 },
        { ms: 6200, zoom: 1.03, y: 0, curve: "snapInOut" },
        { ms: 13200, zoom: 1.1, y: -12, curve: "whipInOut" },
      ]}
    >
      <CameraParallaxBackdrop depth={0.28} />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={0.14}>
          <div style={{ ...crystalShell, padding: 22, display: "flex", flexDirection: "column", gap: 14, transform: `scale(${burstRecoil.scale}) translateY(${burstRecoil.y}px)` }}>
            <div style={{ display: "grid", gridTemplateColumns: "1.1fr 0.9fr", gap: 14 }}>
              <div style={{ ...tileMint, padding: "16px 20px" }}>
                <div style={{ fontSize: 16, fontWeight: 800, color: "#0F6C3A" }}>DURABLE GOODS (NOV)</div>
                <div style={{ fontSize: 44, fontWeight: 900, color: "#0F6C3A", lineHeight: 1.1 }}>-{durVal}%</div>
                <div style={{ fontSize: 16, fontWeight: 700, color: "#5E7266" }}>Konsensus: -0,7%</div>
              </div>
              <VoSyncedReveal triggerMs={sceneStartMs + 5400} sceneStartMs={sceneStartMs} direction="right">
                <div style={{ ...tileNeutral, padding: "16px 20px", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                  <div style={{ fontSize: 16, fontWeight: 800, color: "#5E7266" }}>PCE BULANAN</div>
                  <div style={{ fontSize: 40, fontWeight: 900, color: "#111815" }}>+0,1%</div>
                  <div style={{ fontSize: 16, fontWeight: 800, color: "#0F6C3A" }}>Terlihat Melandai</div>
                </div>
              </VoSyncedReveal>
            </div>

            <div style={{ ...crystalWell, padding: 14 }}>
              <div style={{ fontSize: 17, fontWeight: 800, color: "#0F6C3A", marginBottom: 6 }}>EKSPEKTASI PASAR (BULL TRAP)</div>
              <OhlcStaggerChart
                candles={S3_CANDLES}
                vols={S3_VOLS}
                startFrame={sf(6.5)}
                burstFrames={sf(5.4)}
                minP={3590}
                maxP={3616}
                h={340}
                zone={{ top: 3615, bottom: 3611, fill: "rgba(22,163,74,0.12)" }}
                levels={[
                  { p: 3612, l: "$3,612", c: "#15803D", tc: "#FFFFFF", pill: true },
                  { p: 3600, l: "$3,600", c: "rgba(17,45,32,0.22)", tc: "#5E7266" },
                ]}
              />
            </div>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 4 (34.6–48.2s): HEAD FAKE B — GDP 4,3% + CORE PCE 3,4% SHOCK         */
/* -------------------------------------------------------------------------- */
export const D19D: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sf = (s: number) => Math.round(s * fps);

  const dimDurable = momentumStep(frame, sf(0.8), sf(2.0), "snapInOut");
  const meterWave1 = momentumStep(frame, sf(4.2), sf(7.6), "whipInOut");
  const meterWave2 = momentumStep(frame, sf(9.8), sf(12.8), "whipInOut");
  const meterPct = Math.round(meterWave1 * 46 + meterWave2 * 38);
  const shockRecoil = impactRecoil(frame, sf(11.8), fps, 1.0);

  return (
    <CameraRig
      continuousPush={0.022}
      drift={0.34}
      keyframes={[
        { ms: 0, zoom: 0.94, y: 18 },
        { ms: 6000, zoom: 1.03, y: 0, curve: "snapInOut" },
        { ms: 12200, zoom: 1.11, y: -12, curve: "whipInOut" },
      ]}
    >
      <CameraParallaxBackdrop depth={0.28} />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={0.14}>
          <div style={{ ...crystalShell, padding: 24, display: "flex", flexDirection: "column", gap: 14, transform: `scale(${shockRecoil.scale}) translateY(${shockRecoil.y}px)` }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <div style={{ fontSize: 17, fontWeight: 800, color: "#B91C1C" }}>LAPORAN BEA YANG SAMA</div>
                <div style={{ fontSize: 30, fontWeight: 900, color: "#111815" }}>2 Penahan Emas Terungkap</div>
              </div>
              <div style={{ background: "#DC2626", color: "#FFFFFF", borderRadius: 999, padding: "8px 18px", fontSize: 17, fontWeight: 900 }}>
                HAWKISH
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 48px", gap: 16, alignItems: "stretch" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <div
                  style={{
                    ...tileNeutral,
                    padding: "14px 18px",
                    opacity: 1 - dimDurable * 0.45,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span style={{ fontSize: 21, fontWeight: 800, textDecoration: dimDurable > 0.4 ? "line-through" : "none" }}>
                    Durable Goods -1,6%
                  </span>
                  <div style={{ background: "#E2E8F0", color: "#475569", borderRadius: 999, padding: "6px 14px", fontSize: 15, fontWeight: 900 }}>
                    TERTUTUP
                  </div>
                </div>

                <VoSyncedReveal triggerMs={sceneStartMs + 3600} sceneStartMs={sceneStartMs} direction="left">
                  <div style={{ ...tileRose, padding: "18px 22px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <div style={{ fontSize: 16, fontWeight: 800, color: "#991B1B" }}>GDP AS Q3 (FINAL)</div>
                      <div style={{ fontSize: 40, fontWeight: 900, color: "#B91C1C" }}>4,3% ↑</div>
                    </div>
                    <div style={{ background: "#DC2626", color: "#FFFFFF", borderRadius: 999, padding: "8px 16px", fontSize: 16, fontWeight: 900 }}>
                      EKONOMI KENCANG
                    </div>
                  </div>
                </VoSyncedReveal>

                <VoSyncedReveal triggerMs={sceneStartMs + 9600} sceneStartMs={sceneStartMs} direction="left">
                  <div style={{ ...tileRose, padding: "18px 22px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <div style={{ fontSize: 16, fontWeight: 800, color: "#991B1B" }}>CORE PCE TAHUNAN</div>
                      <div style={{ fontSize: 40, fontWeight: 900, color: "#B91C1C" }}>3,4% ↑</div>
                    </div>
                    <div style={{ background: "#991B1B", color: "#FFFFFF", borderRadius: 999, padding: "8px 16px", fontSize: 16, fontWeight: 900 }}>
                      NAIK DARI 3,3%
                    </div>
                  </div>
                </VoSyncedReveal>
              </div>

              {/* Zero-start Vertical Hawkish Thermometer */}
              <div style={{ ...crystalWell, padding: 6, borderRadius: 999, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
                <div
                  style={{
                    width: "100%",
                    height: `${meterPct}%`,
                    borderRadius: 999,
                    background: "linear-gradient(180deg, #DC2626 0%, #F97316 100%)",
                  }}
                />
              </div>
            </div>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 5 (48.2–59.9s): PRECISION FEDWATCH DIAL 85% CONTAINED IN WELL        */
/* -------------------------------------------------------------------------- */
export const D19E: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sf = (s: number) => Math.round(s * fps);

  // Synced 0 -> 85% Speed-Graph arc + trigonometric needle + counter!
  const p5 = momentumStep(frame, sf(0.55), sf(6.4), "whipInOut");
  const fedPct = Math.round(p5 * 85);
  const lockRecoil = impactRecoil(frame, sf(6.4), fps, 0.95);

  const cx = 185;
  const cy = 175;
  const r = 122;
  const startDeg = -210;
  const spanDeg = 240;
  const pt = (deg: number, rad: number): [number, number] => [
    cx + rad * Math.cos((deg * Math.PI) / 180),
    cy + rad * Math.sin((deg * Math.PI) / 180),
  ];
  const [sx, sy] = pt(startDeg, r);
  const [ex, ey] = pt(startDeg + spanDeg, r);
  const sweepDeg = spanDeg * (p5 * 0.85);
  const endAngle = startDeg + sweepDeg;
  const [ax, ay] = pt(endAngle, r);
  const [nx, ny] = pt(endAngle, 92);
  const largeArc = sweepDeg > 180 ? 1 : 0;

  return (
    <CameraRig
      continuousPush={0.022}
      drift={0.34}
      keyframes={[
        { ms: 0, zoom: 0.94, y: 16 },
        { ms: 5600, zoom: 1.03, y: 0, curve: "snapInOut" },
        { ms: 10200, zoom: 1.1, y: -12, curve: "whipInOut" },
      ]}
    >
      <CameraParallaxBackdrop depth={0.28} />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={0.14}>
          <div style={{ ...crystalShell, padding: 24, display: "flex", flexDirection: "column", gap: 16, transform: `scale(${lockRecoil.scale}) translateY(${lockRecoil.y}px)` }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <div style={{ fontSize: 17, fontWeight: 800, color: "#0F6C3A" }}>DAMPAK SUKU BUNGA &amp; YIELD</div>
                <div style={{ fontSize: 30, fontWeight: 900, color: "#111815" }}>Fed Rate Hike Terkunci</div>
              </div>
              <div style={{ background: "#FEE2E2", color: "#B91C1C", borderRadius: 999, padding: "8px 18px", fontSize: 17, fontWeight: 900 }}>
                HAWKISH
              </div>
            </div>

            <div style={{ ...crystalWell, padding: 16, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, alignItems: "stretch" }}>
              <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 12 }}>
                <VoSyncedReveal triggerMs={sceneStartMs + 3200} sceneStartMs={sceneStartMs} direction="left">
                  <div style={{ ...tileRose, padding: "16px 20px" }}>
                    <div style={{ fontSize: 15, fontWeight: 800, color: "#991B1B" }}>CME FEDWATCH JAN</div>
                    <div style={{ fontSize: 36, fontWeight: 900, color: "#B91C1C" }}>{fedPct}% HIKE</div>
                  </div>
                </VoSyncedReveal>
                <VoSyncedReveal triggerMs={sceneStartMs + 8200} sceneStartMs={sceneStartMs} direction="left">
                  <div style={{ ...tileNeutral, padding: "16px 20px" }}>
                    <div style={{ fontSize: 15, fontWeight: 800, color: "#5E7266" }}>US 10Y YIELD</div>
                    <div style={{ fontSize: 32, fontWeight: 900, color: "#111815" }}>&gt; 5,00%</div>
                  </div>
                </VoSyncedReveal>
                <VoSyncedReveal triggerMs={sceneStartMs + 9600} sceneStartMs={sceneStartMs} direction="left">
                  <div style={{ ...tileMint, padding: "16px 20px" }}>
                    <div style={{ fontSize: 15, fontWeight: 800, color: "#0F6C3A" }}>INDEKS DOLAR</div>
                    <div style={{ fontSize: 32, fontWeight: 900, color: "#111815" }}>106,20</div>
                  </div>
                </VoSyncedReveal>
              </div>

              <div style={{ ...tileNeutral, padding: 14, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <svg viewBox="0 0 370 330" width="100%" style={{ display: "block" }}>
                  <path d={`M ${sx} ${sy} A ${r} ${r} 0 1 1 ${ex} ${ey}`} fill="none" stroke="rgba(17,45,32,0.10)" strokeWidth={28} strokeLinecap="round" />
                  {p5 > 0.01 && (
                    <path d={`M ${sx} ${sy} A ${r} ${r} 0 ${largeArc} 1 ${ax} ${ay}`} fill="none" stroke="#DC2626" strokeWidth={28} strokeLinecap="round" />
                  )}
                  <line x1={cx} y1={cy} x2={nx} y2={ny} stroke="#111815" strokeWidth={10} strokeLinecap="round" />
                  <circle cx={cx} cy={cy} r={16} fill="#111815" stroke="#FFFFFF" strokeWidth={5} />
                  <text x={cx} y={288} textAnchor="middle" fill="#B91C1C" fontSize={36} fontWeight={900}>
                    {fedPct}% HIKE
                  </text>
                </svg>
              </div>
            </div>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 6 (59.9–74.1s): 19-CANDLE TUG-OF-WAR MAP ($3,612 vs $3,593)          */
/* -------------------------------------------------------------------------- */
const S6_CANDLES: readonly OhlcTuple[] = [
  [3602, 3605, 3600, 3604], [3604, 3609, 3603, 3608], [3608, 3613, 3607, 3609],
  [3609, 3614, 3604, 3605], [3605, 3607, 3600, 3601], [3601, 3604, 3599, 3603],
  [3603, 3604, 3597, 3598], [3598, 3600, 3595, 3596], [3596, 3600, 3595, 3599],
  [3599, 3601, 3596, 3597], [3597, 3599, 3593, 3594], [3594, 3598, 3592, 3596],
  [3596, 3599, 3594, 3598], [3598, 3599, 3593, 3594], [3594, 3596, 3591, 3593],
  [3593, 3597, 3592, 3595], [3595, 3598, 3593, 3594], [3594, 3597, 3592, 3593],
  [3593, 3596, 3591, 3594],
];
const S6_VOLS = [0.35, 0.5, 0.88, 0.95, 0.65, 0.4, 0.68, 0.55, 0.38, 0.48, 0.82, 0.52, 0.38, 0.72, 0.88, 0.55, 0.45, 0.62, 0.5];

export const D19F: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sf = (s: number) => Math.round(s * fps);
  const sweepRecoil = impactRecoil(frame, sf(9.2), fps, 0.95);

  return (
    <CameraRig
      continuousPush={0.022}
      drift={0.34}
      keyframes={[
        { ms: 0, zoom: 0.94, y: 18 },
        { ms: 6200, zoom: 1.03, y: 0, curve: "snapInOut" },
        { ms: 12000, zoom: 1.1, y: -12, curve: "whipInOut" },
      ]}
    >
      <CameraParallaxBackdrop depth={0.28} />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={0.14}>
          <div style={{ ...crystalShell, padding: 24, display: "flex", flexDirection: "column", gap: 14, transform: `scale(${sweepRecoil.scale}) translateY(${sweepRecoil.y}px)` }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <div style={{ fontSize: 17, fontWeight: 800, color: "#0F6C3A" }}>PETA XAU/USD • LIKUIDITAS TIPIS</div>
                <div style={{ fontSize: 30, fontWeight: 900, color: "#111815" }}>Atap $3,612 vs Low $3,593</div>
              </div>
              <div style={{ background: "#0E6937", color: "#FFFFFF", borderRadius: 999, padding: "8px 16px", fontSize: 17, fontWeight: 900 }}>
                24 DES
              </div>
            </div>

            <div style={{ ...crystalWell, padding: 12 }}>
              <OhlcStaggerChart
                candles={S6_CANDLES}
                vols={S6_VOLS}
                startFrame={sf(0.4)}
                burstFrames={sf(7.6)}
                minP={3589}
                maxP={3616}
                h={380}
                zone={{ top: 3615, bottom: 3611, fill: "rgba(22,163,74,0.12)" }}
                levels={[
                  { p: 3612, l: "$3,612", c: "#15803D", tc: "#0F6C3A" },
                  { p: 3604, l: "$3,604", c: "rgba(17,45,32,0.28)", tc: "#5E7266" },
                  { p: 3593, l: "$3,593", c: "#DC2626", tc: "#FFFFFF", pill: true },
                ]}
                pulseTarget={{ idx: 17, price: 3593, color: "#DC2626", appearAfterFrac: 0.7 }}
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <VoSyncedReveal triggerMs={sceneStartMs + 3400} sceneStartMs={sceneStartMs} direction="left">
                <div style={{ ...tileMint, padding: "14px 18px" }}>
                  <div style={{ fontSize: 15, fontWeight: 800, color: "#0F6C3A" }}>TEMBUS ATAS</div>
                  <div style={{ fontSize: 22, fontWeight: 900, color: "#111815" }}>Kuat &gt; $3,612</div>
                </div>
              </VoSyncedReveal>
              <VoSyncedReveal triggerMs={sceneStartMs + 8400} sceneStartMs={sceneStartMs} direction="right">
                <div style={{ ...tileRose, padding: "14px 18px" }}>
                  <div style={{ fontSize: 15, fontWeight: 800, color: "#991B1B" }}>TERTAHAN</div>
                  <div style={{ fontSize: 22, fontWeight: 900, color: "#B91C1C" }}>Uji $3,593</div>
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
/* SCENE 7 (74.1–79.1s): 9:19.5 LIGHT-PORCELAIN IPHONE WITH 10-CANDLE CHART   */
/* -------------------------------------------------------------------------- */
const S7_CANDLES: readonly OhlcTuple[] = [
  [3602, 3606, 3600, 3605], [3605, 3612, 3604, 3610], [3610, 3613, 3606, 3607],
  [3607, 3609, 3601, 3602], [3602, 3605, 3599, 3604], [3604, 3606, 3598, 3599],
  [3599, 3602, 3595, 3596], [3596, 3599, 3593, 3594], [3594, 3598, 3592, 3597],
  [3597, 3601, 3595, 3598],
];

export const D19G: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sf = (s: number) => Math.round(s * fps);

  const clickStartF = sf(0.95);
  const clickTapF = sf(1.85);
  const clicked = frame >= clickTapF;
  const pressDip = interpolate(frame, [clickTapF - 2, clickTapF, clickTapF + 6], [1, 0.92, 1], {
    easing: easeCurve("backSoft"),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const rippleP = momentumStep(frame, clickTapF, clickTapF + sf(0.65), "expoOut");
  const jitter = noise2D("d19-phone", frame * 0.02, 0.4) * 1.4;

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
                  <span style={{ fontSize: 17, fontWeight: 800, color: "#111815" }}>08:00</span>
                  <div style={{ width: 122, height: 32, borderRadius: 999, background: "#0F172A" }} />
                  <span style={{ fontSize: 16, fontWeight: 800, color: "#0F6C3A" }}>5G</span>
                </div>

                <div style={{ ...tileNeutral, padding: "10px 14px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 15, fontWeight: 800, color: "#0F6C3A" }}>LIVE BRIEFING • XAU/USD</span>
                  <span style={{ background: "#FEE2E2", color: "#B91C1C", borderRadius: 999, padding: "4px 10px", fontSize: 13, fontWeight: 900 }}>24 DES</span>
                </div>

                <VoSyncedReveal triggerMs={sceneStartMs} sceneStartMs={sceneStartMs} direction="up">
                  <div style={{ ...tileMint, padding: 14 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, fontWeight: 800, color: "#0F6C3A", marginBottom: 4 }}>
                      <span>US DATA RECAP • 24 DES</span>
                      <span style={{ color: "#B91C1C" }}>XAU M15</span>
                    </div>
                    <div style={{ fontSize: 20, fontWeight: 900, color: "#111815", marginBottom: 8 }}>
                      GDP 4,3% • Core PCE 3,4%
                    </div>
                    <div style={{ ...crystalWell, padding: 8, borderRadius: 16 }}>
                      <OhlcStaggerChart
                        candles={S7_CANDLES}
                        startFrame={sf(0.3)}
                        burstFrames={sf(1.8)}
                        minP={3590}
                        maxP={3615}
                        w={380}
                        h={145}
                        padR={78}
                        zone={{ top: 3614, bottom: 3611, fill: "rgba(22,163,74,0.14)" }}
                        levels={[
                          { p: 3612, l: "$3,612", c: "#15803D", tc: "#0F6C3A" },
                          { p: 3593, l: "$3,593", c: "#DC2626", tc: "#B91C1C" },
                        ]}
                      />
                    </div>
                  </div>
                </VoSyncedReveal>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  <VoSyncedReveal triggerMs={sceneStartMs + 500} sceneStartMs={sceneStartMs} direction="left">
                    <div style={{ ...tileRose, padding: "10px 12px", textAlign: "center" }}>
                      <div style={{ fontSize: 13, fontWeight: 800, color: "#991B1B" }}>FED JAN</div>
                      <div style={{ fontSize: 19, fontWeight: 900, color: "#111815" }}>85% Hike</div>
                    </div>
                  </VoSyncedReveal>
                  <VoSyncedReveal triggerMs={sceneStartMs + 850} sceneStartMs={sceneStartMs} direction="right">
                    <div style={{ ...tileNeutral, padding: "10px 12px", textAlign: "center" }}>
                      <div style={{ fontSize: 13, fontWeight: 800, color: "#5E7266" }}>RANGE XAU</div>
                      <div style={{ fontSize: 18, fontWeight: 900, color: "#111815" }}>$3,593–3,612</div>
                    </div>
                  </VoSyncedReveal>
                </div>

                <VoSyncedReveal triggerMs={sceneStartMs + 1150} sceneStartMs={sceneStartMs} direction="up">
                  <div style={{ ...tileNeutral, padding: "12px 14px", display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{ ...appIconGreen, width: 46, height: 46, fontSize: 19, fontWeight: 900, color: "#FFFFFF" }}>
                      D2
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 18, fontWeight: 900, color: "#111815", display: "flex", alignItems: "center", gap: 5 }}>
                        Dupoin Jakarta 2 <BadgeCheck size={17} color="#15803D" />
                      </div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: "#5E7266" }}>@dupoinjkt2</div>
                    </div>
                  </div>
                </VoSyncedReveal>

                <div style={{ display: "flex", flexDirection: "column", gap: 10, alignItems: "center" }}>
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
