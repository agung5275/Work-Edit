import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { noise2D } from "@remotion/noise";
import {
  AlertTriangle,
  BadgeCheck,
  CalendarX2,
  Clock,
  ShieldAlert,
  ShieldCheck,
  TrendingDown,
} from "lucide-react";
import { CameraParallaxBackdrop, CameraRig, DepthLayer } from "./CameraRig";
import { VirtualCursor, VoSyncedReveal } from "./MotionPrimitives";
import { EasingName, STYLE_THEME } from "../theme";

function easeCurve(name: EasingName) {
  const [x1, y1, x2, y2] = STYLE_THEME.easings[name];
  return Easing.bezier(x1, y1, x2, y2);
}

function easeStep(
  frame: number,
  start: number,
  end: number,
  curve: EasingName = "expoOut",
): number {
  return interpolate(frame, [start, Math.max(start + 1, end)], [0, 1], {
    easing: easeCurve(curve),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
}

function anticipationStrike(
  frame: number,
  triggerFrame: number,
  fps: number,
): number {
  const w = Math.round((5 / 30) * fps);
  const s = Math.round((7 / 30) * fps);
  const st = Math.round((8 / 30) * fps);
  return interpolate(
    frame,
    [triggerFrame - w, triggerFrame, triggerFrame + s, triggerFrame + s + st],
    [0, -0.16, 1.10, 1],
    {
      easing: easeCurve("expoOut"),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );
}

/* Shared Unified White-Mint Porcelain + Pastel Mint/Rose + Deep Forest Emerald Tokens */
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
  boxShadow: "0 16px 34px rgba(14, 105, 55, 0.22), inset 0 2px 3px rgba(255, 255, 255, 0.28)",
  color: "#FFFFFF",
};

const appIconGreen: React.CSSProperties = {
  background: "linear-gradient(160deg, #1B9150 0%, #0E6937 100%)",
  borderRadius: 18,
  boxShadow: "0 8px 18px rgba(14, 105, 55, 0.26), inset 0 2px 3px rgba(255, 255, 255, 0.45)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  flexShrink: 0,
};

const stageCenteredStyle: React.CSSProperties = {
  position: "absolute",
  top: 455,
  bottom: 300,
  left: 88,
  right: 88,
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
  gap: 18,
};

type OhlcTuple = readonly [number, number, number, number];

/* -------------------------------------------------------------------------- */
/* SCENE 1 (0.0–11.7s): HOLIDAY STATUS SPLIT + 18-CANDLE VOLATILITY SPIKE     */
/* -------------------------------------------------------------------------- */
const S1_CANDLES: readonly OhlcTuple[] = [
  [3601, 3604, 3599, 3602], [3602, 3603, 3598, 3600], [3600, 3602, 3597, 3601],
  [3601, 3604, 3599, 3603], [3603, 3604, 3599, 3600], [3600, 3602, 3596, 3598],
  [3598, 3601, 3597, 3600], [3600, 3602, 3598, 3599], [3599, 3603, 3598, 3602],
  [3602, 3608, 3592, 3593], [3593, 3596, 3580, 3582], [3582, 3587, 3574, 3576],
  [3576, 3584, 3573, 3581], [3581, 3585, 3570, 3572], [3572, 3578, 3567, 3569],
  [3569, 3576, 3568, 3574], [3574, 3581, 3572, 3579], [3579, 3582, 3571, 3573],
];
const S1_VOLS = [0.3, 0.25, 0.2, 0.3, 0.25, 0.2, 0.2, 0.2, 0.3, 0.9, 0.85, 0.75, 0.5, 0.7, 0.95, 0.6, 0.45, 0.5];

export const D17A: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sf = (s: number) => Math.round(s * fps);
  const candleEase = easeCurve("backSoft");

  // Strict Zero-Start: begins empty (0 candles / 0 volume bars) and builds in unison to climax!
  // Beat 1 (0.1s..5.8s): C0..C8 quiet illusion ("ngira market global juga ikut sepi dan aman")
  // Beat 2 (7.2s..10.8s): C9..C17 sharp holiday drop ("Padahal di hari pendek kayak gini, posisi paling gampang kena banting")
  const calmP = easeStep(frame, sf(0.1), sf(5.8), "quintOut");
  const slamP = easeStep(frame, sf(7.4), sf(10.6), "expoOut");
  const shown = calmP * 9 + slamP * 9;
  const strike = anticipationStrike(frame, sf(8.8), fps);
  const livePulse = 0.6 + 0.4 * Math.sin((frame / fps) * Math.PI * 3.8);

  const w = 800;
  const h = 385;
  const padL = 18;
  const padR = 114;
  const padT = 18;
  const padB = 78;
  const minP = 3565;
  const maxP = 3611;
  const py = (p: number) => padT + ((maxP - p) / (maxP - minP)) * (h - padT - padB);
  const slotW = (w - padL - padR) / S1_CANDLES.length;
  const bodyW = Math.max(19, slotW * 0.72);
  const cx = (i: number) => padL + slotW * (i + 0.5);

  return (
    <CameraRig
      continuousPush={0.015}
      drift={0.38}
      keyframes={[
        { ms: 0, zoom: 0.99, y: 10 },
        { ms: 5600, zoom: 1.03, y: 0, curve: "appleFluid" },
        { ms: 9600, zoom: 1.07, y: -8, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop depth={0.28} />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={0.14}>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {/* Top Split: IDX Closed vs Global Spike */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <VoSyncedReveal triggerMs={1500} direction="left">
                <div style={{ ...tileNeutral, padding: "14px 18px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                    <CalendarX2 size={20} color="#5E7266" />
                    <span style={{ fontSize: 16, fontWeight: 800, color: "#5E7266" }}>BURSA RI (BEI)</span>
                  </div>
                  <div style={{ fontSize: 27, fontWeight: 900, color: "#111815" }}>LIBUR NATAL</div>
                  <div style={{ fontSize: 17, fontWeight: 700, color: "#0F6C3A" }}>24 – 25 Desember</div>
                </div>
              </VoSyncedReveal>
              <VoSyncedReveal triggerMs={3800} direction="right">
                <div style={{ ...tileRose, padding: "14px 18px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                    <AlertTriangle size={20} color="#991B1B" />
                    <span style={{ fontSize: 16, fontWeight: 800, color: "#991B1B" }}>PASAR GLOBAL</span>
                  </div>
                  <div style={{ fontSize: 27, fontWeight: 900, color: "#B91C1C" }}>RAWAN SPIKE!</div>
                  <div style={{ fontSize: 17, fontWeight: 700, color: "#111815" }}>Hari Pendek AS</div>
                </div>
              </VoSyncedReveal>
            </div>

            {/* 18-Candle Volatility + Synced Volume Bars */}
            <div style={{ ...crystalShell, padding: 22 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                <div>
                  <div style={{ fontSize: 17, fontWeight: 800, color: "#5E7266" }}>XAU/USD • M15 MALAM NATAL</div>
                  <div style={{ fontSize: 29, fontWeight: 900, color: "#111815" }}>Sepi Tapi Tajam</div>
                </div>
                <div style={{ background: "#DC2626", color: "#FFFFFF", borderRadius: 999, padding: "8px 18px", fontSize: 18, fontWeight: 900 }}>
                  HATI-HATI
                </div>
              </div>

              <div style={{ ...crystalWell, padding: 12 }}>
                <svg width="100%" viewBox={`0 0 ${w} ${h}`} style={{ display: "block" }}>
                  {[
                    { p: 3605, l: "$3,605", c: "#15803D", tc: "#0F6C3A" },
                    { p: 3568, l: "$3,568", c: "#DC2626", tc: "#B91C1C" },
                  ].map((g) => (
                    <g key={g.p}>
                      <line x1={padL} y1={py(g.p)} x2={w - padR} y2={py(g.p)} stroke={g.c} strokeWidth={2.2} strokeDasharray="7 5" />
                      <rect x={w - padR + 8} y={py(g.p) - 15} width={96} height={30} rx={8} fill={g.c} />
                      <text x={w - padR + 56} y={py(g.p) + 6} textAnchor="middle" fill="#FFFFFF" fontSize={16} fontWeight={900}>
                        {g.l}
                      </text>
                    </g>
                  ))}

                  {/* Synced Candles + Volume Histogram */}
                  {S1_CANDLES.map(([o, hi, lo, c], i) => {
                    const p = candleEase(Math.max(0, Math.min(1, shown - i)));
                    if (p <= 0.01) return null;
                    const bull = c >= o;
                    const xMid = cx(i);
                    const yTop = py(Math.max(o, c));
                    const yBot = py(Math.min(o, c));
                    const bodyH = Math.max(5, yBot - yTop) * p;
                    const bodyY = bull ? yBot - bodyH : yTop;
                    const volH = S1_VOLS[i] * 58 * p;
                    return (
                      <g key={i} opacity={Math.min(1, p * 1.25)}>
                        <line x1={xMid} y1={py(hi)} x2={xMid} y2={py(lo)} stroke={bull ? "#0F6C3A" : "#B91C1C"} strokeWidth={2.5} strokeLinecap="round" />
                        <rect x={xMid - bodyW / 2} y={bodyY} width={bodyW} height={bodyH} rx={4} fill={bull ? "#16A34A" : "#DC2626"} />
                        <rect
                          x={xMid - bodyW / 2}
                          y={h - 10 - volH}
                          width={bodyW}
                          height={volH}
                          rx={3}
                          fill={bull ? "rgba(22,163,74,0.28)" : "rgba(220,38,38,0.32)"}
                        />
                      </g>
                    );
                  })}

                  {slamP > 0.35 && (
                    <g opacity={slamP}>
                      <circle cx={cx(17)} cy={py(3573)} r={11 + livePulse * 7} fill="rgba(220,38,38,0.24)" />
                      <circle cx={cx(17)} cy={py(3573)} r={6} fill="#DC2626" stroke="#FFFFFF" strokeWidth={2.5} />
                    </g>
                  )}
                </svg>
              </div>
            </div>

            {/* Bottom Emerald Warning Bar */}
            <VoSyncedReveal triggerMs={8200} direction="up">
              <div
                style={{
                  ...tileEmerald,
                  padding: "14px 20px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  transform: `scale(${0.92 + 0.08 * strike})`,
                }}
              >
                <span style={{ fontSize: 23, fontWeight: 900 }}>Jangan anggap sepi berarti aman!</span>
                <div style={{ background: "#FFFFFF", color: "#0E6937", borderRadius: 999, padding: "6px 14px", fontSize: 17, fontWeight: 900 }}>
                  24 DES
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
/* SCENE 2 (11.7–14.5s): SPREAD EXPANSION (0->3.5x) & LIQUIDITY GAUGE         */
/* -------------------------------------------------------------------------- */
export const D17B: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sf = (s: number) => Math.round(s * fps);

  // 1 Shared Master Progress from ZERO after 14f incoming transition (~0.42s -> 2.3s)
  // Drives Spread bar width + 3.5x counter + Gauge arc + Needle together on same curve!
  const p2 = easeStep(frame, sf(0.42), sf(2.35), "backSoft");
  const spreadMult = (1 + p2 * 2.5).toFixed(1);
  const angleDeg = -180 + p2 * 145;
  const rad = (angleDeg * Math.PI) / 180;
  const gCx = 165;
  const gCy = 152;
  const gR = 108;
  const nx = gCx + 86 * Math.cos(rad);
  const ny = gCy + 86 * Math.sin(rad);
  const ax = gCx + gR * Math.cos(rad);
  const ay = gCy + gR * Math.sin(rad);

  return (
    <CameraRig
      continuousPush={0.014}
      drift={0.34}
      keyframes={[
        { ms: 0, zoom: 0.97, x: -8 },
        { ms: 1400, zoom: 1.03, x: 0, curve: "appleFluid" },
        { ms: 2500, zoom: 1.06, x: 8, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop depth={0.26} />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={0.14}>
          <div style={{ ...crystalShell, padding: 24 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
              <div>
                <div style={{ fontSize: 18, fontWeight: 800, color: "#B91C1C" }}>EFEK HARI PENDEK</div>
                <div style={{ fontSize: 31, fontWeight: 900, color: "#111815" }}>Orderbook Menipis</div>
              </div>
              <div style={{ ...tileRose, borderRadius: 999, padding: "8px 16px", fontSize: 18, fontWeight: 900, color: "#B91C1C" }}>
                SPREAD ↑
              </div>
            </div>

            <div style={{ ...crystalWell, padding: 16, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
              <div style={{ ...tileRose, padding: 18, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                <div style={{ fontSize: 18, fontWeight: 800, color: "#991B1B" }}>SPREAD NATAL</div>
                <div style={{ fontSize: 44, fontWeight: 900, color: "#B91C1C", lineHeight: 1.05 }}>{spreadMult}x LEBAR</div>
                <svg viewBox="0 0 240 68" width="100%" style={{ display: "block", margin: "6px 0" }}>
                  <defs>
                    <clipPath id="d17bNormClip">
                      <rect x={0} y={4} width={92 * p2} height={22} rx={6} />
                    </clipPath>
                    <clipPath id="d17bNatalClip">
                      <rect x={0} y={36} width={240 * p2} height={26} rx={6} />
                    </clipPath>
                  </defs>
                  {/* Normal 12p track + zero-start clipped fill */}
                  <rect x={0} y={4} width={240} height={22} rx={6} fill="rgba(22,163,74,0.14)" />
                  <text x={12} y={20} fill="#0F6C3A" fontSize={13} fontWeight={800}>NORMAL 12p</text>
                  <g clipPath="url(#d17bNormClip)">
                    <rect x={0} y={4} width={240} height={22} rx={6} fill="#16A34A" />
                    <text x={12} y={20} fill="#FFFFFF" fontSize={13} fontWeight={800}>NORMAL 12p</text>
                  </g>
                  {/* Natal 42p track + zero-start clipped fill */}
                  <rect x={0} y={36} width={240} height={26} rx={6} fill="rgba(220,38,38,0.14)" />
                  <text x={12} y={54} fill="#991B1B" fontSize={13} fontWeight={900}>NATAL 42p</text>
                  <g clipPath="url(#d17bNatalClip)">
                    <rect x={0} y={36} width={240} height={26} rx={6} fill="#DC2626" />
                    <text x={12} y={54} fill="#FFFFFF" fontSize={13} fontWeight={900}>NATAL 42p</text>
                  </g>
                </svg>
                <div style={{ background: "rgba(255,255,255,0.88)", borderRadius: 12, padding: "8px 12px", fontSize: 17, fontWeight: 800, color: "#111815" }}>
                  Bid–Ask Merenggang
                </div>
              </div>

              <div style={{ ...tileNeutral, padding: 18, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                <svg width="330" height="205" viewBox="0 0 330 205" style={{ display: "block" }}>
                  <path d={`M ${gCx - gR} ${gCy} A ${gR} ${gR} 0 0 1 ${gCx + gR} ${gCy}`} fill="none" stroke="rgba(17,45,32,0.10)" strokeWidth={22} strokeLinecap="round" />
                  {p2 > 0.02 && (
                    <path d={`M ${gCx - gR} ${gCy} A ${gR} ${gR} 0 0 1 ${ax} ${ay}`} fill="none" stroke="#DC2626" strokeWidth={22} strokeLinecap="round" />
                  )}
                  <line x1={gCx} y1={gCy} x2={nx} y2={ny} stroke="#111815" strokeWidth={7} strokeLinecap="round" />
                  <circle cx={gCx} cy={gCy} r={13} fill="#111815" stroke="#FFFFFF" strokeWidth={4} />
                  <text x={gCx} y={190} textAnchor="middle" fill="#B91C1C" fontSize={20} fontWeight={900}>LIKUIDITAS RENDAH</text>
                </svg>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <VoSyncedReveal triggerMs={sceneStartMs + 600} sceneStartMs={sceneStartMs} direction="left">
                <div style={{ ...tileMint, padding: "12px 16px", fontSize: 20, fontWeight: 800, color: "#0F6C3A" }}>Normal: Ketat &amp; Rapat</div>
              </VoSyncedReveal>
              <VoSyncedReveal triggerMs={sceneStartMs + 1200} sceneStartMs={sceneStartMs} direction="right">
                <div style={{ ...tileRose, padding: "12px 16px", fontSize: 20, fontWeight: 800, color: "#B91C1C" }}>Libur: Mudah Loncat</div>
              </VoSyncedReveal>
            </div>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 3 (14.5–21.8s): ILUSI TENANG $3,600 — ZERO-START 18-CANDLE + VOLUME  */
/* -------------------------------------------------------------------------- */
const S3_CANDLES: readonly OhlcTuple[] = [
  [3598, 3601, 3596, 3600], [3600, 3602, 3597, 3599], [3599, 3602, 3598, 3601],
  [3601, 3603, 3598, 3600], [3600, 3602, 3597, 3598], [3598, 3601, 3597, 3600],
  [3600, 3603, 3599, 3602], [3602, 3603, 3598, 3599], [3599, 3601, 3597, 3600],
  [3600, 3602, 3598, 3601], [3601, 3603, 3598, 3600], [3600, 3602, 3597, 3599],
  [3599, 3602, 3598, 3601], [3601, 3602, 3598, 3599], [3599, 3601, 3597, 3600],
  [3600, 3602, 3598, 3601], [3601, 3602, 3598, 3600], [3600, 3602, 3599, 3600],
];
const S3_VOLS = [0.9, 0.8, 0.7, 0.65, 0.55, 0.5, 0.45, 0.4, 0.35, 0.32, 0.28, 0.25, 0.22, 0.2, 0.18, 0.16, 0.15, 0.14];

export const D17C: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sf = (s: number) => Math.round(s * fps);
  const candleEase = easeCurve("backSoft");

  // Shared progression starting purely from zero (0..18 candles + 0..18 shrinking volume bars together)
  const p3 = easeStep(frame, sf(0.42), sf(4.4), "quintOut");
  const shown = p3 * S3_CANDLES.length;

  const w = 800;
  const h = 395;
  const padL = 18;
  const padR = 114;
  const padT = 22;
  const padB = 82;
  const minP = 3588;
  const maxP = 3610;
  const py = (p: number) => padT + ((maxP - p) / (maxP - minP)) * (h - padT - padB);
  const slotW = (w - padL - padR) / S3_CANDLES.length;
  const bodyW = Math.max(19, slotW * 0.72);
  const cx = (i: number) => padL + slotW * (i + 0.5);

  return (
    <CameraRig
      continuousPush={0.014}
      drift={0.36}
      keyframes={[
        { ms: 0, zoom: 0.98, y: 10 },
        { ms: 3400, zoom: 1.03, y: 0, curve: "appleFluid" },
        { ms: 6600, zoom: 1.06, y: -8, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop depth={0.28} />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={0.14}>
          <div style={{ ...crystalShell, padding: 24 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
              <div>
                <div style={{ fontSize: 18, fontWeight: 800, color: "#0F6C3A" }}>KONSOLIDASI DATAR</div>
                <div style={{ fontSize: 31, fontWeight: 900, color: "#111815" }}>Harga Diam di $3,600</div>
              </div>
              <div style={{ background: "#A7E7C2", color: "#0E5A31", borderRadius: 999, padding: "9px 18px", fontSize: 18, fontWeight: 900 }}>
                VOLUME TURUN
              </div>
            </div>

            <div style={{ ...crystalWell, padding: 12, marginBottom: 16 }}>
              <svg width="100%" viewBox={`0 0 ${w} ${h}`} style={{ display: "block" }}>
                <rect x={padL} y={py(3605)} width={w - padL - padR} height={py(3595) - py(3605)} rx={10} fill="rgba(22,163,74,0.09)" />
                {[
                  { p: 3605, l: "$3,605", c: "rgba(17,45,32,0.22)", tc: "#5E7266", pill: false },
                  { p: 3600, l: "$3,600", c: "#0E6937", tc: "#FFFFFF", pill: true },
                  { p: 3595, l: "$3,595", c: "rgba(17,45,32,0.22)", tc: "#5E7266", pill: false },
                ].map((g) => (
                  <g key={g.p}>
                    <line x1={padL} y1={py(g.p)} x2={w - padR} y2={py(g.p)} stroke={g.c} strokeWidth={g.pill ? 2.4 : 1.5} strokeDasharray="7 5" />
                    {g.pill && <rect x={w - padR + 8} y={py(g.p) - 14} width={96} height={28} rx={8} fill="#0E6937" />}
                    <text x={g.pill ? w - padR + 56 : w - padR + 12} y={py(g.p) + 6} textAnchor={g.pill ? "middle" : "start"} fill={g.tc} fontSize={17} fontWeight={900}>
                      {g.l}
                    </text>
                  </g>
                ))}

                {S3_CANDLES.map(([o, hi, lo, c], i) => {
                  const p = candleEase(Math.max(0, Math.min(1, shown - i)));
                  if (p <= 0.01) return null;
                  const bull = c >= o;
                  const xMid = cx(i);
                  const yTop = py(Math.max(o, c));
                  const yBot = py(Math.min(o, c));
                  const bodyH = Math.max(5, yBot - yTop) * p;
                  const bodyY = bull ? yBot - bodyH : yTop;
                  const volH = S3_VOLS[i] * 62 * p;
                  return (
                    <g key={i}>
                      <line x1={xMid} y1={py(hi)} x2={xMid} y2={py(lo)} stroke={bull ? "#0F6C3A" : "#B91C1C"} strokeWidth={2.5} />
                      <rect x={xMid - bodyW / 2} y={bodyY} width={bodyW} height={bodyH} rx={4} fill={bull ? "#16A34A" : "#DC2626"} />
                      <rect x={xMid - bodyW / 2} y={h - 10 - volH} width={bodyW} height={volH} rx={3} fill={bull ? "rgba(22,163,74,0.28)" : "rgba(220,38,38,0.28)"} />
                    </g>
                  );
                })}
              </svg>
            </div>

            <VoSyncedReveal triggerMs={sceneStartMs + 4800} sceneStartMs={sceneStartMs} direction="up">
              <div style={{ ...tileRose, padding: "14px 18px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontSize: 22, fontWeight: 900, color: "#991B1B" }}>Tahan posisi tanpa Stop Loss?</span>
                <div style={{ background: "#DC2626", color: "#FFFFFF", borderRadius: 999, padding: "8px 16px", fontSize: 18, fontWeight: 900 }}>
                  BAHAYA ✗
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
/* SCENE 4 (21.8–34.3s): 3-SLOT CLOCK MATRIX + SYNCED LIQUIDITY DRAIN BAR     */
/* -------------------------------------------------------------------------- */
export const D17D: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sf = (s: number) => Math.round(s * fps);

  // Synced Drain Progress from 0% -> 78% Drain (so 100% -> 22% liquidity left) right as "di tengah likuiditas yang menipis" plays (8.5s..11.8s)
  const drainP = easeStep(frame, sf(7.8), sf(11.6), "appleFluid");
  const liqLeftPct = Math.round(100 - drainP * 78);
  const barFillPct = Math.round(drainP * 78);

  return (
    <CameraRig
      continuousPush={0.015}
      drift={0.34}
      keyframes={[
        { ms: 0, zoom: 0.97, y: 10 },
        { ms: 5500, zoom: 1.02, y: 0, curve: "appleFluid" },
        { ms: 10800, zoom: 1.06, y: -8, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop depth={0.28} />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={0.14}>
          <div style={{ ...crystalShell, padding: 24, display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ ...appIconGreen, width: 48, height: 48 }}>
                  <Clock size={24} color="#FFFFFF" strokeWidth={2.4} />
                </div>
                <div>
                  <div style={{ fontSize: 17, fontWeight: 800, color: "#0F6C3A" }}>JADWAL KAMIS 24 DES 2026</div>
                  <div style={{ fontSize: 30, fontWeight: 900, color: "#111815" }}>3 Jam Paling Rawan</div>
                </div>
              </div>
              <div style={{ ...tileEmerald, borderRadius: 999, padding: "8px 16px", fontSize: 18, fontWeight: 900 }}>
                WIB
              </div>
            </div>

            <VoSyncedReveal triggerMs={sceneStartMs + 200} sceneStartMs={sceneStartMs} focusEndMs={sceneStartMs + 4200} direction="left">
              <div style={{ ...tileNeutral, padding: "16px 20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div>
                  <div style={{ fontSize: 24, fontWeight: 900, color: "#111815" }}>Seharian • BEI RI</div>
                  <div style={{ fontSize: 17, fontWeight: 600, color: "#5E7266" }}>Cuti Bersama Natal</div>
                </div>
                <div style={{ background: "#E2E8F0", color: "#334155", borderRadius: 999, padding: "7px 16px", fontSize: 17, fontWeight: 900 }}>
                  LIBUR
                </div>
              </div>
            </VoSyncedReveal>

            <VoSyncedReveal triggerMs={sceneStartMs + 1600} sceneStartMs={sceneStartMs} focusEndMs={sceneStartMs + 5600} direction="right">
              <div style={{ ...tileMint, padding: "16px 20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div>
                  <div style={{ fontSize: 24, fontWeight: 900, color: "#0F6C3A" }}>01:00 WIB • NYSE/Nasdaq</div>
                  <div style={{ fontSize: 17, fontWeight: 700, color: "#111815" }}>Tutup lebih cepat (13:00 ET)</div>
                </div>
                <div style={{ background: "#15803D", color: "#FFFFFF", borderRadius: 999, padding: "7px 16px", fontSize: 17, fontWeight: 900 }}>
                  EARLY CLOSE
                </div>
              </div>
            </VoSyncedReveal>

            <VoSyncedReveal triggerMs={sceneStartMs + 5400} sceneStartMs={sceneStartMs} direction="left">
              <div style={{ ...tileRose, padding: "18px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", borderWidth: 2 }}>
                <div>
                  <div style={{ fontSize: 26, fontWeight: 900, color: "#B91C1C" }}>20:30 WIB • US Claims</div>
                  <div style={{ fontSize: 18, fontWeight: 700, color: "#111815" }}>Initial Jobless Claims tetap rilis!</div>
                </div>
                <div style={{ background: "#DC2626", color: "#FFFFFF", borderRadius: 999, padding: "8px 18px", fontSize: 18, fontWeight: 900 }}>
                  VOLATIL
                </div>
              </div>
            </VoSyncedReveal>

            {/* Synced Liquidity Drain Bar (bar fill + % drain synced strictly from 0) */}
            <div style={{ ...crystalWell, padding: "14px 18px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 18, fontWeight: 900, color: "#991B1B", marginBottom: 8 }}>
                <span>LIKUIDITAS TERGERUS</span>
                <span>-{barFillPct}% (SISA {liqLeftPct}%)</span>
              </div>
              <div style={{ height: 14, borderRadius: 999, background: "rgba(17,45,32,0.12)", overflow: "hidden" }}>
                <div style={{ width: `${barFillPct}%`, height: "100%", borderRadius: 999, background: "linear-gradient(90deg, #F59E0B, #DC2626)" }} />
              </div>
            </div>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 5 (34.3–42.1s): 18-CANDLE THIN-VOLUME SWEEP TO $3,568                */
/* -------------------------------------------------------------------------- */
const S5_CANDLES: readonly OhlcTuple[] = [
  [3601, 3604, 3599, 3602], [3602, 3603, 3598, 3600], [3600, 3602, 3597, 3599],
  [3599, 3601, 3596, 3600], [3600, 3603, 3597, 3601], [3601, 3603, 3596, 3597],
  [3597, 3599, 3593, 3595], [3595, 3597, 3588, 3589], [3589, 3592, 3582, 3584],
  [3584, 3587, 3577, 3578], [3578, 3582, 3574, 3580], [3580, 3583, 3572, 3573],
  [3573, 3576, 3567, 3568], [3568, 3575, 3566, 3573], [3573, 3577, 3569, 3570],
  [3570, 3573, 3566, 3568], [3568, 3572, 3565, 3569], [3569, 3574, 3567, 3571],
];
const S5_VOLS = [0.2, 0.2, 0.25, 0.2, 0.25, 0.4, 0.6, 0.9, 0.85, 0.8, 0.5, 0.75, 0.98, 0.7, 0.55, 0.7, 0.6, 0.5];

export const D17E: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sf = (s: number) => Math.round(s * fps);
  const candleEase = easeCurve("backSoft");

  // 1 Shared Master Driver from ZERO: builds 0 -> 18 candles + volume + -$37 counter synchronously!
  const p5 = easeStep(frame, sf(0.45), sf(6.0), "expoOut");
  const shown = p5 * S5_CANDLES.length;
  const dropVal = Math.round(p5 * 37);
  const livePulse = 0.6 + 0.4 * Math.sin((frame / fps) * Math.PI * 3.8);

  const w = 800;
  const h = 395;
  const padL = 18;
  const padR = 114;
  const padT = 18;
  const padB = 82;
  const minP = 3563;
  const maxP = 3608;
  const py = (p: number) => padT + ((maxP - p) / (maxP - minP)) * (h - padT - padB);
  const slotW = (w - padL - padR) / S5_CANDLES.length;
  const bodyW = Math.max(19, slotW * 0.72);
  const cx = (i: number) => padL + slotW * (i + 0.5);

  return (
    <CameraRig
      continuousPush={0.015}
      drift={0.38}
      keyframes={[
        { ms: 0, zoom: 0.97, y: 10 },
        { ms: 3800, zoom: 1.03, y: 0, curve: "appleFluid" },
        { ms: 6800, zoom: 1.08, y: -10, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop depth={0.28} />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={0.14}>
          <div style={{ ...crystalShell, padding: 24 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
              <div>
                <div style={{ fontSize: 17, fontWeight: 800, color: "#B91C1C" }}>DATA RILIS + LIKUIDITAS TIPIS</div>
                <div style={{ fontSize: 30, fontWeight: 900, color: "#111815" }}>Spread Melebar → Sapuan</div>
              </div>
              <div style={{ background: "#DC2626", color: "#FFFFFF", borderRadius: 999, padding: "9px 18px", fontSize: 19, fontWeight: 900 }}>
                -${dropVal} DROP
              </div>
            </div>

            <div style={{ ...crystalWell, padding: 12, marginBottom: 16 }}>
              <svg width="100%" viewBox={`0 0 ${w} ${h}`} style={{ display: "block" }}>
                {[
                  { p: 3600, l: "$3,600", c: "rgba(17,45,32,0.28)", pill: false },
                  { p: 3568, l: "$3,568", c: "#DC2626", pill: true },
                ].map((g) => (
                  <g key={g.p}>
                    <line x1={padL} y1={py(g.p)} x2={w - padR} y2={py(g.p)} stroke={g.c} strokeWidth={g.pill ? 2.6 : 1.8} strokeDasharray="7 5" />
                    {g.pill && <rect x={w - padR + 8} y={py(g.p) - 15} width={96} height={30} rx={8} fill="#DC2626" />}
                    <text x={g.pill ? w - padR + 56 : w - padR + 12} y={py(g.p) + 6} textAnchor={g.pill ? "middle" : "start"} fill={g.pill ? "#FFFFFF" : "#5E7266"} fontSize={17} fontWeight={900}>
                      {g.l}
                    </text>
                  </g>
                ))}

                {S5_CANDLES.map(([o, hi, lo, c], i) => {
                  const p = candleEase(Math.max(0, Math.min(1, shown - i)));
                  if (p <= 0.01) return null;
                  const bull = c >= o;
                  const xMid = cx(i);
                  const yTop = py(Math.max(o, c));
                  const yBot = py(Math.min(o, c));
                  const bodyH = Math.max(5, yBot - yTop) * p;
                  const bodyY = bull ? yBot - bodyH : yTop;
                  const volH = S5_VOLS[i] * 62 * p;
                  return (
                    <g key={i}>
                      <line x1={xMid} y1={py(hi)} x2={xMid} y2={py(lo)} stroke={bull ? "#0F6C3A" : "#B91C1C"} strokeWidth={2.5} />
                      <rect x={xMid - bodyW / 2} y={bodyY} width={bodyW} height={bodyH} rx={4} fill={bull ? "#16A34A" : "#DC2626"} />
                      <rect x={xMid - bodyW / 2} y={h - 10 - volH} width={bodyW} height={volH} rx={3} fill={bull ? "rgba(22,163,74,0.28)" : "rgba(220,38,38,0.34)"} />
                    </g>
                  );
                })}

                {shown >= 12.5 && (
                  <g>
                    <circle cx={cx(12)} cy={py(3568)} r={12 + livePulse * 8} fill="rgba(220,38,38,0.26)" />
                    <circle cx={cx(12)} cy={py(3568)} r={6.5} fill="#DC2626" stroke="#FFFFFF" strokeWidth={2.5} />
                  </g>
                )}
              </svg>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <VoSyncedReveal triggerMs={sceneStartMs + 2200} sceneStartMs={sceneStartMs} direction="left">
                <div style={{ ...tileRose, padding: "14px 16px", fontSize: 20, fontWeight: 900, color: "#B91C1C" }}>Spread Bid–Ask Melebar</div>
              </VoSyncedReveal>
              <VoSyncedReveal triggerMs={sceneStartMs + 4800} sceneStartMs={sceneStartMs} direction="right">
                <div style={{ ...tileNeutral, padding: "14px 16px", fontSize: 20, fontWeight: 900, color: "#111815" }}>Target Bawah: $3,568</div>
              </VoSyncedReveal>
            </div>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 6 (42.1–52.4s): LEVEL LADDER & RISK GUARD BEFORE EARLY CLOSE         */
/* -------------------------------------------------------------------------- */
const S6_CANDLES: readonly OhlcTuple[] = [
  [3588, 3595, 3586, 3593], [3593, 3602, 3591, 3600], [3600, 3605, 3596, 3598],
  [3598, 3600, 3590, 3592], [3592, 3596, 3585, 3587], [3587, 3591, 3578, 3580],
  [3580, 3584, 3570, 3572], [3572, 3576, 3567, 3569], [3569, 3578, 3568, 3576],
  [3576, 3584, 3574, 3581],
];

export const D17F: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sf = (s: number) => Math.round(s * fps);
  const candleEase = easeCurve("backSoft");

  const p6 = easeStep(frame, sf(0.45), sf(4.8), "quintOut");
  const shown = p6 * S6_CANDLES.length;

  const w = 440;
  const h = 380;
  const padL = 14;
  const padR = 14;
  const padT = 28;
  const padB = 28;
  const minP = 3564;
  const maxP = 3608;
  const py = (p: number) => padT + ((maxP - p) / (maxP - minP)) * (h - padT - padB);
  const slotW = (w - padL - padR) / S6_CANDLES.length;
  const bodyW = Math.max(24, slotW * 0.68);
  const cx = (i: number) => padL + slotW * (i + 0.5);

  return (
    <CameraRig
      continuousPush={0.015}
      drift={0.34}
      keyframes={[
        { ms: 0, zoom: 0.97, y: 10 },
        { ms: 4600, zoom: 1.03, y: 0, curve: "appleFluid" },
        { ms: 9000, zoom: 1.06, y: -8, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop depth={0.28} />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={0.14}>
          <div style={{ ...crystalShell, padding: 24 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
              <div>
                <div style={{ fontSize: 18, fontWeight: 800, color: "#0F6C3A" }}>PETA LEVEL XAU/USD</div>
                <div style={{ fontSize: 30, fontWeight: 900, color: "#111815" }}>Amankan Sebelum Tutup Cepat</div>
              </div>
              <div style={{ ...tileEmerald, borderRadius: 999, padding: "8px 16px", fontSize: 18, fontWeight: 900 }}>
                3 BATAS
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1.14fr 0.86fr", gap: 16, marginBottom: 16 }}>
              <div style={{ ...crystalWell, padding: 10 }}>
                <svg width="100%" viewBox={`0 0 ${w} ${h}`} style={{ display: "block" }}>
                  {[
                    { p: 3605, c: "#15803D" },
                    { p: 3600, c: "#475569" },
                    { p: 3568, c: "#DC2626" },
                  ].map((g) => (
                    <line key={g.p} x1={padL} y1={py(g.p)} x2={w - padR} y2={py(g.p)} stroke={g.c} strokeWidth={2.6} strokeDasharray="8 5" />
                  ))}

                  {S6_CANDLES.map(([o, hi, lo, c], i) => {
                    const p = candleEase(Math.max(0, Math.min(1, shown - i)));
                    if (p <= 0.01) return null;
                    const bull = c >= o;
                    const xMid = cx(i);
                    const yTop = py(Math.max(o, c));
                    const yBot = py(Math.min(o, c));
                    const bodyH = Math.max(6, yBot - yTop) * p;
                    const bodyY = bull ? yBot - bodyH : yTop;
                    return (
                      <g key={i}>
                        <line x1={xMid} y1={py(hi)} x2={xMid} y2={py(lo)} stroke={bull ? "#0F6C3A" : "#B91C1C"} strokeWidth={3} />
                        <rect x={xMid - bodyW / 2} y={bodyY} width={bodyW} height={bodyH} rx={5} fill={bull ? "#16A34A" : "#DC2626"} />
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Vertically Aligned Level Ladder */}
              <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 12 }}>
                <VoSyncedReveal triggerMs={sceneStartMs + 3700} sceneStartMs={sceneStartMs} direction="right">
                  <div style={{ ...tileMint, padding: "14px 16px" }}>
                    <div style={{ fontSize: 16, fontWeight: 800, color: "#0F6C3A" }}>ATAP PANTAU</div>
                    <div style={{ fontSize: 32, fontWeight: 900, color: "#111815" }}>$3,605</div>
                  </div>
                </VoSyncedReveal>
                <VoSyncedReveal triggerMs={sceneStartMs + 1400} sceneStartMs={sceneStartMs} direction="right">
                  <div style={{ ...tileNeutral, padding: "14px 16px" }}>
                    <div style={{ fontSize: 16, fontWeight: 800, color: "#5E7266" }}>PIVOT TENGAH</div>
                    <div style={{ fontSize: 32, fontWeight: 900, color: "#111815" }}>$3,600</div>
                  </div>
                </VoSyncedReveal>
                <VoSyncedReveal triggerMs={sceneStartMs + 2500} sceneStartMs={sceneStartMs} direction="right">
                  <div style={{ ...tileRose, padding: "14px 16px" }}>
                    <div style={{ fontSize: 16, fontWeight: 800, color: "#B91C1C" }}>BATAS BAWAH</div>
                    <div style={{ fontSize: 32, fontWeight: 900, color: "#B91C1C" }}>$3,568</div>
                  </div>
                </VoSyncedReveal>
              </div>
            </div>

            <VoSyncedReveal triggerMs={sceneStartMs + 6500} sceneStartMs={sceneStartMs} direction="up">
              <div style={{ ...tileEmerald, padding: "15px 18px", textAlign: "center", fontSize: 22, fontWeight: 900 }}>
                Kurangi Lot &amp; Kunci Risiko Sebelum 01:00 WIB ✓
              </div>
            </VoSyncedReveal>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 7 (52.4–57.3s): 9:19.5 LIGHT-PORCELAIN IPHONE PERMANENT CTA          */
/* -------------------------------------------------------------------------- */
const S7_SPARK_PTS: readonly [number, number][] = [
  [16, 46], [90, 32], [168, 52], [244, 84], [320, 72], [380, 56],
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

export const D17G: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sf = (s: number) => Math.round(s * fps);

  const sparkP = easeStep(frame, sf(0.4), sf(2.2), "quintOut");
  const sparkStr = renderProgPoly(S7_SPARK_PTS, sparkP);

  // Follow click aligns right to "Follow Dupoin Jakarta 2 sekarang" (~1.8s into CTA)
  const clickStartF = sf(0.95);
  const clickTapF = sf(1.85);
  const clicked = frame >= clickTapF;
  const pressDip = interpolate(frame, [clickTapF - 2, clickTapF, clickTapF + 5], [1, 0.93, 1], {
    easing: easeCurve("backSoft"),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const rippleP = easeStep(frame, clickTapF, clickTapF + sf(0.65), "expoOut");
  const jitter = noise2D("d17-phone", frame * 0.02, 0.4) * 1.4;

  return (
    <CameraRig
      continuousPush={0.012}
      drift={0.28}
      keyframes={[
        { ms: 0, zoom: 0.97, y: 12 },
        { ms: 1600, zoom: 1.0, y: 0, curve: "appleFluid" },
        { ms: 4400, zoom: 1.04, y: -6, curve: "expoOut" },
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
                  <span style={{ fontSize: 17, fontWeight: 800, color: "#111815" }}>20:30</span>
                  <div style={{ width: 122, height: 32, borderRadius: 999, background: "#0F172A" }} />
                  <span style={{ fontSize: 16, fontWeight: 800, color: "#0F6C3A" }}>5G</span>
                </div>

                <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 14 }}>
                  <VoSyncedReveal triggerMs={sceneStartMs} sceneStartMs={sceneStartMs} direction="up">
                    <div style={{ ...tileMint, padding: 16 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 16, fontWeight: 800, color: "#0F6C3A", marginBottom: 6 }}>
                        <span>WATCHLIST 24 DES</span>
                        <span>LIVE</span>
                      </div>
                      <div style={{ fontSize: 22, fontWeight: 900, color: "#111815", marginBottom: 8 }}>
                        Atap $3,605 | Low $3,568
                      </div>
                      <svg width="100%" viewBox="0 0 396 105" style={{ display: "block" }}>
                        <line x1={12} y1={20} x2={384} y2={20} stroke="#15803D" strokeWidth={2} strokeDasharray="6 4" />
                        <line x1={12} y1={86} x2={384} y2={86} stroke="#DC2626" strokeWidth={2} strokeDasharray="6 4" />
                        {sparkStr && <polyline points={sparkStr} fill="none" stroke="#0E6937" strokeWidth={5} strokeLinecap="round" />}
                      </svg>
                    </div>
                  </VoSyncedReveal>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                    <VoSyncedReveal triggerMs={sceneStartMs + 250} sceneStartMs={sceneStartMs} direction="left">
                      <div style={{ ...tileRose, padding: "12px 14px", textAlign: "center" }}>
                        <div style={{ fontSize: 15, fontWeight: 800, color: "#991B1B" }}>US CLAIMS</div>
                        <div style={{ fontSize: 20, fontWeight: 900, color: "#111815" }}>20:30 WIB</div>
                      </div>
                    </VoSyncedReveal>
                    <VoSyncedReveal triggerMs={sceneStartMs + 450} sceneStartMs={sceneStartMs} direction="right">
                      <div style={{ ...tileNeutral, padding: "12px 14px", textAlign: "center" }}>
                        <div style={{ fontSize: 15, fontWeight: 800, color: "#5E7266" }}>NYSE TUTUP</div>
                        <div style={{ fontSize: 20, fontWeight: 900, color: "#111815" }}>01:00 WIB</div>
                      </div>
                    </VoSyncedReveal>
                  </div>

                  <VoSyncedReveal triggerMs={sceneStartMs + 550} sceneStartMs={sceneStartMs} direction="up">
                    <div style={{ ...tileNeutral, padding: 14, display: "flex", alignItems: "center", gap: 12 }}>
                      <div style={{ ...appIconGreen, width: 52, height: 52, borderRadius: 16, fontSize: 23, fontWeight: 900, color: "#FFFFFF" }}>
                        D2
                      </div>
                      <div>
                        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <span style={{ fontSize: 21, fontWeight: 900, color: "#111815" }}>Dupoin Jakarta 2</span>
                          <BadgeCheck size={20} color="#15803D" strokeWidth={2.5} />
                        </div>
                        <div style={{ fontSize: 17, fontWeight: 700, color: "#4B6356" }}>@dupoinjkt2</div>
                      </div>
                    </div>
                  </VoSyncedReveal>
                </div>

                {/* Button center Y = 976px inside 495x1072.5 wrapper */}
                <div style={{ marginBottom: 16 }}>
                  <div
                    style={{
                      position: "relative",
                      height: 64,
                      borderRadius: 18,
                      background: clicked
                        ? "linear-gradient(135deg, #0F6C3A 0%, #15803D 100%)"
                        : "linear-gradient(135deg, #16A34A 0%, #0E6937 100%)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      boxShadow: "0 10px 24px rgba(14, 105, 55, 0.32)",
                      transform: `scale(${pressDip})`,
                      overflow: "hidden",
                    }}
                  >
                    {clicked && (
                      <div
                        style={{
                          position: "absolute",
                          width: 360 * rippleP,
                          height: 360 * rippleP,
                          borderRadius: "50%",
                          background: `rgba(255,255,255,${0.34 * (1 - rippleP)})`,
                        }}
                      />
                    )}
                    <span style={{ fontSize: 22, fontWeight: 900, color: "#FFFFFF", zIndex: 1 }}>
                      {clicked ? "Mengikuti @dupoinjkt2 ✓" : "Follow Sekarang"}
                    </span>
                  </div>
                </div>

                <div style={{ width: 150, height: 5, borderRadius: 999, background: "rgba(15,23,42,0.30)", alignSelf: "center" }} />
              </div>
            </div>

            <VirtualCursor
              fromX={430}
              fromY={1020}
              toX={248}
              toY={976}
              startFrame={clickStartF}
              clickFrame={clickTapF}
              arcOffset={75}
            />
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};
