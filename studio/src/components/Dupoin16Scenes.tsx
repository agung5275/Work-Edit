import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { noise2D } from "@remotion/noise";
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  BadgeCheck,
  CheckCircle2,
  Compass,
  Layers,
  ShieldCheck,
  Sparkles,
  TrendingDown,
  TrendingUp,
  XCircle,
} from "lucide-react";
import { CameraParallaxBackdrop, CameraRig, DepthLayer, ExplodeSatellite } from "./CameraRig";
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

/* Shared Tactile White-Mint Porcelain + Pastel Mint/Rose + Deep Forest Emerald Tokens */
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

function renderProgressivePolyline(points: readonly [number, number][], progress: number): string {
  const clamped = Math.max(0, Math.min(1, progress));
  if (clamped <= 0 || points.length === 0) return "";
  const segTotal = (points.length - 1) * clamped;
  const fullIdx = Math.floor(segTotal);
  const frac = segTotal - fullIdx;
  const pts: [number, number][] = points.slice(0, fullIdx + 1);
  if (fullIdx < points.length - 1 && frac > 0) {
    const [x1, y1] = points[fullIdx];
    const [x2, y2] = points[fullIdx + 1];
    pts.push([x1 + (x2 - x1) * frac, y1 + (y2 - y1) * frac]);
  }
  return pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
}

function samplePolylinePoint(points: readonly [number, number][], progress: number): [number, number] {
  const clamped = Math.max(0, Math.min(1, progress));
  const segTotal = (points.length - 1) * clamped;
  const idx = Math.min(points.length - 2, Math.floor(segTotal));
  const frac = segTotal - idx;
  const [x1, y1] = points[idx];
  const [x2, y2] = points[idx + 1];
  return [x1 + (x2 - x1) * frac, y1 + (y2 - y1) * frac];
}

/* -------------------------------------------------------------------------- */
/* SCENE 1 (0.0–6.0s): HOOK RSI 85 — ZERO-START 16-CANDLE + SYNCED RSI 0->85  */
/* -------------------------------------------------------------------------- */
const S1_CANDLES: readonly OhlcTuple[] = [
  [9820, 9870, 9790, 9860], [9860, 9940, 9840, 9920], [9920, 10010, 9900, 9990], [9990, 10020, 9890, 9910],
  [9910, 9930, 9830, 9850], [9850, 9900, 9820, 9885], [9885, 10030, 9870, 10010], [10010, 10120, 9990, 10100],
  [10100, 10130, 10020, 10040], [10040, 10070, 9980, 10005], [10005, 10140, 9995, 10120], [10120, 10250, 10100, 10230],
  [10230, 10260, 10160, 10185], [10185, 10310, 10175, 10295], [10295, 10400, 10280, 10380], [10380, 10465, 10360, 10450],
];
const S1_RSI = [42, 49, 56, 48, 41, 44, 54, 62, 56, 52, 64, 71, 67, 75, 81, 85];

export const D16A: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sf = (s: number) => Math.round(s * fps);
  const candleEase = easeCurve("backSoft");

  // Shared 1 Master Progress from pure ZERO (empty plot -> full climax at 3.2s right on "85 merah")
  const masterP = easeStep(frame, sf(0.05), sf(3.25), "quintOut");
  const shown = masterP * S1_CANDLES.length;
  const rsiNum = Math.round(masterP * 85);
  const livePulse = 0.6 + 0.4 * Math.sin((frame / fps) * Math.PI * 3.8);

  const tiltX = interpolate(frame, [0, sf(3.2), sf(5.8)], [2.8, 1.4, 0.4], {
    easing: easeCurve("appleFluid"),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const tiltY = interpolate(frame, [0, sf(3.2), sf(5.8)], [-2.2, 0.6, 1.4], {
    easing: easeCurve("appleFluid"),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const w = 800;
  const h = 445;
  const padL = 18;
  const padR = 112;
  const padT = 22;
  const padB = 158;
  const minP = 9760;
  const maxP = 10510;
  const py = (p: number) => padT + ((maxP - p) / (maxP - minP)) * (h - padT - padB);
  const slotW = (w - padL - padR) / S1_CANDLES.length;
  const bodyW = Math.max(20, slotW * 0.70);
  const cx = (i: number) => padL + slotW * (i + 0.5);

  const rsiTop = 304;
  const rsiH = 126;
  const rsiPy = (v: number) => rsiTop + rsiH - 12 - ((v - 30) / 62) * (rsiH - 22);
  const rsiPts: [number, number][] = S1_RSI.map((v, i) => [cx(i), rsiPy(v)]);
  const rsiLine = renderProgressivePolyline(rsiPts, masterP);
  const [dotX, dotY] = samplePolylinePoint(rsiPts, masterP);

  return (
    <CameraRig
      continuousPush={0.015}
      drift={0.38}
      keyframes={[
        { ms: 0, zoom: 0.99, y: 10 },
        { ms: 3200, zoom: 1.04, y: 0, rotateX: 1.0, curve: "appleFluid" },
        { ms: 5600, zoom: 1.07, y: -8, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop depth={0.28} />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={0.14}>
          <div style={{ perspective: 1400 }}>
            <div style={{ ...crystalShell, padding: 24, transform: `rotateX(${tiltX}deg) rotateY(${tiltY}deg)` }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <div style={{ ...appIconGreen, width: 52, height: 52 }}>
                    <TrendingUp size={26} color="#FFFFFF" strokeWidth={2.5} />
                  </div>
                  <div>
                    <div style={{ fontSize: 19, fontWeight: 800, color: "#5E7266" }}>BBCA • H4 MOMENTUM</div>
                    <div style={{ fontSize: 31, fontWeight: 900, color: "#111815", letterSpacing: -0.5 }}>Reli Tajam +6,8%</div>
                  </div>
                </div>
                <div style={{ ...tileRose, borderRadius: 999, padding: "10px 18px", fontSize: 21, fontWeight: 900, color: "#B91C1C" }}>
                  RSI {rsiNum} MERAH
                </div>
              </div>

              {/* Plot Container starting from pure zero */}
              <div style={{ ...crystalWell, padding: "12px 12px", marginBottom: 16 }}>
                <svg width="100%" viewBox={`0 0 ${w} ${h}`} style={{ display: "block" }}>
                  {[10450, 10150, 9850].map((p) => (
                    <g key={p}>
                      <line x1={padL} y1={py(p)} x2={w - padR} y2={py(p)} stroke="rgba(17,45,32,0.09)" strokeDasharray="5 6" />
                      <text x={w - padR + 10} y={py(p) + 6} fill="#5E7266" fontSize={18} fontWeight={800}>
                        {p.toLocaleString("id-ID")}
                      </text>
                    </g>
                  ))}

                  {S1_CANDLES.map(([o, hi, lo, c], i) => {
                    const p = candleEase(Math.max(0, Math.min(1, shown - i)));
                    if (p <= 0.01) return null;
                    const bull = c >= o;
                    const xMid = cx(i);
                    const yTop = py(Math.max(o, c));
                    const yBot = py(Math.min(o, c));
                    const bodyH = Math.max(5, yBot - yTop) * p;
                    const bodyY = bull ? yBot - bodyH : yTop;
                    const fill = bull ? "#16A34A" : "#DC2626";
                    const stroke = bull ? "#0F6C3A" : "#B91C1C";
                    return (
                      <g key={i} opacity={Math.min(1, p * 1.25)}>
                        <line x1={xMid} y1={py(hi)} x2={xMid} y2={py(lo)} stroke={stroke} strokeWidth={2.6} strokeLinecap="round" />
                        <rect x={xMid - bodyW / 2} y={bodyY} width={bodyW} height={bodyH} rx={4} fill={fill} />
                      </g>
                    );
                  })}

                  {/* Integrated RSI(14) Sub-panel cleanly bounded inside SVG */}
                  <rect x={padL} y={rsiTop} width={w - padL - padR} height={rsiH} rx={12} fill="rgba(255,255,255,0.75)" />
                  <rect x={padL} y={rsiTop} width={w - padL - padR} height={Math.max(0, rsiPy(70) - rsiTop)} rx={10} fill="rgba(220,38,38,0.14)" />
                  <line x1={padL} y1={rsiPy(70)} x2={w - padR} y2={rsiPy(70)} stroke="#DC2626" strokeWidth={2.2} strokeDasharray="7 5" />
                  <rect x={w - padR + 8} y={rsiPy(70) - 14} width={90} height={28} rx={8} fill="#DC2626" />
                  <text x={w - padR + 53} y={rsiPy(70) + 6} textAnchor="middle" fill="#FFFFFF" fontSize={16} fontWeight={900}>70 OB</text>

                  {rsiLine && (
                    <polyline points={rsiLine} fill="none" stroke="#DC2626" strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />
                  )}
                  {masterP > 0.03 && (
                    <g>
                      <circle cx={dotX} cy={dotY} r={10 + livePulse * 7} fill="rgba(220,38,38,0.24)" />
                      <circle cx={dotX} cy={dotY} r={6.5} fill="#DC2626" stroke="#FFFFFF" strokeWidth={2.5} />
                    </g>
                  )}
                </svg>
              </div>

              {/* Dual Risk Cards synced to "Salah pencet, akun pemula gampang nyangkut" */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                <VoSyncedReveal triggerMs={3600} direction="up">
                  <div style={{ ...tileNeutral, padding: "14px 16px" }}>
                    <div style={{ fontSize: 17, fontWeight: 800, color: "#B91C1C" }}>OPSI #1</div>
                    <div style={{ fontSize: 25, fontWeight: 900, color: "#111815" }}>Beli di Pucuk</div>
                    <div style={{ fontSize: 17, fontWeight: 600, color: "#5E7266" }}>Rawan nyangkut koreksi</div>
                  </div>
                </VoSyncedReveal>
                <VoSyncedReveal triggerMs={4500} direction="up">
                  <div style={{ ...tileRose, padding: "14px 16px" }}>
                    <div style={{ fontSize: 17, fontWeight: 800, color: "#991B1B" }}>OPSI #2</div>
                    <div style={{ fontSize: 25, fontWeight: 900, color: "#B91C1C" }}>Nekat Sell</div>
                    <div style={{ fontSize: 17, fontWeight: 700, color: "#111815" }}>Sering keseret naik!</div>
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
/* SCENE 2 (6.0–13.1s): INTRO RSI — ZERO-START 0->100 SHARED DIAL DRIVER      */
/* -------------------------------------------------------------------------- */
export const D16B: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sf = (s: number) => Math.round(s * fps);

  // Start cleanly after 14f incoming transition so viewer sees gauge + counter rise from ZERO together!
  const dialP = easeStep(frame, sf(0.55), sf(5.2), "appleFluid");
  const scaleNum = Math.round(dialP * 100);
  const angleDeg = -180 + dialP * 136; // 0 -> momentum needle locked cleanly
  const rad = (angleDeg * Math.PI) / 180;
  const gCx = 165;
  const gCy = 154;
  const gR = 110;
  const nx = gCx + 88 * Math.cos(rad);
  const ny = gCy + 88 * Math.sin(rad);
  const ax = gCx + gR * Math.cos(rad);
  const ay = gCy + gR * Math.sin(rad);

  return (
    <CameraRig
      continuousPush={0.015}
      drift={0.35}
      keyframes={[
        { ms: 0, zoom: 0.97, x: -10 },
        { ms: 2600, zoom: 1.02, x: 0, curve: "appleFluid" },
        { ms: 6200, zoom: 1.06, x: 8, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop depth={0.26} />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={0.14}>
          <div style={{ ...crystalShell, padding: 24 }}>
            <VoSyncedReveal triggerMs={sceneStartMs + 400} sceneStartMs={sceneStartMs} focusEndMs={sceneStartMs + 3200} direction="up">
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ ...appIconGreen, width: 50, height: 50 }}>
                    <Compass size={26} color="#FFFFFF" strokeWidth={2.4} />
                  </div>
                  <div>
                    <div style={{ fontSize: 18, fontWeight: 800, color: "#0F6C3A" }}>RELATIVE STRENGTH INDEX</div>
                    <div style={{ fontSize: 30, fontWeight: 900, color: "#111815" }}>Ukur Tenaga Harga</div>
                  </div>
                </div>
                <div style={{ background: "#A7E7C2", borderRadius: 999, padding: "8px 16px", fontSize: 18, fontWeight: 900, color: "#0E5A31" }}>
                  J. Welles Wilder
                </div>
              </div>
            </VoSyncedReveal>

            <div style={{ ...crystalWell, padding: 16, display: "grid", gridTemplateColumns: "0.95fr 1.05fr", gap: 16, marginBottom: 16 }}>
              <div style={{ ...tileMint, padding: 18, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                <div>
                  <div style={{ fontSize: 18, fontWeight: 800, color: "#0E5A31" }}>SKALA BAKU</div>
                  <div style={{ fontSize: 48, fontWeight: 900, color: "#0F6C3A", lineHeight: 1.05, margin: "6px 0" }}>
                    0 – {scaleNum}
                  </div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <VoSyncedReveal triggerMs={sceneStartMs + 2800} sceneStartMs={sceneStartMs} direction="left">
                    <div style={{ background: "rgba(255,255,255,0.92)", borderRadius: 14, padding: "10px 14px", fontSize: 20, fontWeight: 800, color: "#111815" }}>
                      ✓ Tenaga Harga
                    </div>
                  </VoSyncedReveal>
                  <VoSyncedReveal triggerMs={sceneStartMs + 4200} sceneStartMs={sceneStartMs} direction="left">
                    <div style={{ background: "rgba(255,255,255,0.92)", borderRadius: 14, padding: "10px 14px", fontSize: 20, fontWeight: 800, color: "#111815" }}>
                      ✓ Kecepatan Tren
                    </div>
                  </VoSyncedReveal>
                </div>
              </div>

              <div style={{ ...tileNeutral, padding: 18, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between" }}>
                <svg width="330" height="200" viewBox="0 0 330 200" style={{ display: "block" }}>
                  <defs>
                    <linearGradient id="d16Gauge" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#16A34A" />
                      <stop offset="50%" stopColor="#F59E0B" />
                      <stop offset="100%" stopColor="#DC2626" />
                    </linearGradient>
                  </defs>
                  <path
                    d={`M ${gCx - gR} ${gCy} A ${gR} ${gR} 0 0 1 ${gCx + gR} ${gCy}`}
                    fill="none"
                    stroke="rgba(17,45,32,0.10)"
                    strokeWidth={22}
                    strokeLinecap="round"
                  />
                  {dialP > 0.02 && (
                    <path
                      d={`M ${gCx - gR} ${gCy} A ${gR} ${gR} 0 0 1 ${ax} ${ay}`}
                      fill="none"
                      stroke="url(#d16Gauge)"
                      strokeWidth={22}
                      strokeLinecap="round"
                    />
                  )}
                  <line x1={gCx} y1={gCy} x2={nx} y2={ny} stroke="#0E6937" strokeWidth={7} strokeLinecap="round" />
                  <circle cx={gCx} cy={gCy} r={13} fill="#0E6937" stroke="#FFFFFF" strokeWidth={4} />
                  <text x={42} y={184} fontSize={19} fontWeight={900} fill="#15803D">0</text>
                  <text x={gCx} y={24} textAnchor="middle" fontSize={19} fontWeight={900} fill="#475569">50</text>
                  <text x={290} y={184} textAnchor="end" fontSize={19} fontWeight={900} fill="#DC2626">100</text>
                </svg>
                <div style={{ ...tileEmerald, borderRadius: 14, padding: "10px 16px", width: "100%", textAlign: "center", fontSize: 19, fontWeight: 900 }}>
                  RSI (14) AKTIF
                </div>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
              {[
                { k: "PERIODE", v: "14 Candle", mint: false, ms: sceneStartMs + 2200 },
                { k: "TIPE", v: "Osilator", mint: false, ms: sceneStartMs + 3100 },
                { k: "FUNGSI", v: "Momentum", mint: true, ms: sceneStartMs + 4000 },
              ].map((s) => (
                <VoSyncedReveal key={s.k} triggerMs={s.ms} sceneStartMs={sceneStartMs} direction="up">
                  <div style={{ ...(s.mint ? tileMint : tileNeutral), padding: "12px 14px", textAlign: "center" }}>
                    <div style={{ fontSize: 15, fontWeight: 800, color: s.mint ? "#0E5A31" : "#5E7266" }}>{s.k}</div>
                    <div style={{ fontSize: 22, fontWeight: 900, color: s.mint ? "#0F6C3A" : "#111815" }}>{s.v}</div>
                  </div>
                </VoSyncedReveal>
              ))}
            </div>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 3 (13.1–20.0s): ZONA >70 OVERBOUGHT — RALLY CANDLES + RSI BAND        */
/* -------------------------------------------------------------------------- */
const S3_CANDLES: readonly OhlcTuple[] = [
  [98, 102, 97, 101], [101, 105, 100, 104], [104, 106, 101, 102], [102, 107, 101, 106],
  [106, 112, 105, 111], [111, 115, 109, 113], [113, 116, 110, 111], [111, 114, 108, 112],
];
const S3_RSI_PTS: readonly [number, number][] = [
  [54, 344], [140, 326], [225, 294], [310, 260], [395, 232], [480, 240], [565, 256], [650, 248],
];

export const D16C: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sf = (s: number) => Math.round(s * fps);
  const candleEase = easeCurve("backSoft");

  // Shared progression from zero after transition reveals (0.45s -> 3.0s right during "Di atas 70 disebut overbought")
  const p3 = easeStep(frame, sf(0.45), sf(3.1), "quintOut");
  const shown = p3 * S3_CANDLES.length;
  const line = renderProgressivePolyline(S3_RSI_PTS, p3);
  const [dotX, dotY] = samplePolylinePoint(S3_RSI_PTS, p3);
  const liveVal = Math.round(p3 * 79);

  const w = 800;
  const h = 380;
  const padL = 24;
  const padR = 114;
  const minP = 95;
  const maxP = 118;
  const py = (p: number) => 16 + ((maxP - p) / (maxP - minP)) * 162;
  const slotW = (w - padL - padR) / S3_CANDLES.length;
  const bodyW = 46;
  const cx = (i: number) => padL + slotW * (i + 0.5);

  return (
    <CameraRig
      continuousPush={0.014}
      drift={0.36}
      keyframes={[
        { ms: 0, zoom: 0.98, y: 10 },
        { ms: 3000, zoom: 1.03, y: 0, curve: "appleFluid" },
        { ms: 6000, zoom: 1.06, y: -8, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop depth={0.26} />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={0.14}>
          <div style={{ ...crystalShell, padding: 24 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
              <div>
                <div style={{ fontSize: 18, fontWeight: 800, color: "#B91C1C" }}>ZONA #1 • ATAS 70</div>
                <div style={{ fontSize: 31, fontWeight: 900, color: "#111815" }}>OVERBOUGHT ({liveVal})</div>
              </div>
              <div style={{ background: "#DC2626", color: "#FFFFFF", borderRadius: 999, padding: "10px 18px", fontSize: 19, fontWeight: 900 }}>
                LAMPU KUNING
              </div>
            </div>

            <div style={{ ...crystalWell, padding: 12, marginBottom: 16 }}>
              <svg width="100%" viewBox={`0 0 ${w} ${h}`} style={{ display: "block" }}>
                {S3_CANDLES.map(([o, hi, lo, c], i) => {
                  const p = candleEase(Math.max(0, Math.min(1, shown - i)));
                  if (p <= 0.01) return null;
                  const bull = c >= o;
                  const xMid = cx(i);
                  const yTop = py(Math.max(o, c));
                  const yBot = py(Math.min(o, c));
                  const bodyH = Math.max(6, yBot - yTop) * p;
                  const bodyY = bull ? yBot - bodyH : yTop;
                  return (
                    <g key={i} opacity={Math.min(1, p * 1.2)}>
                      <line x1={xMid} y1={py(hi)} x2={xMid} y2={py(lo)} stroke={bull ? "#0F6C3A" : "#B91C1C"} strokeWidth={3} strokeLinecap="round" />
                      <rect x={xMid - bodyW / 2} y={bodyY} width={bodyW} height={bodyH} rx={6} fill={bull ? "#16A34A" : "#DC2626"} />
                    </g>
                  );
                })}

                <rect x={padL} y={196} width={w - padL - padR} height={172} rx={14} fill="rgba(255,255,255,0.75)" />
                <rect x={padL} y={196} width={w - padL - padR} height={82} rx={12} fill="rgba(220,38,38,0.16)" />
                <line x1={padL} y1={278} x2={w - padR} y2={278} stroke="#DC2626" strokeWidth={2.6} strokeDasharray="8 5" />
                <rect x={w - padR + 8} y={262} width={96} height={32} rx={9} fill="#DC2626" />
                <text x={w - padR + 56} y={284} textAnchor="middle" fill="#FFFFFF" fontSize={18} fontWeight={900}>70 OB</text>

                {line && <polyline points={line} fill="none" stroke="#DC2626" strokeWidth={5.5} strokeLinecap="round" strokeLinejoin="round" />}
                {p3 > 0.03 && <circle cx={dotX} cy={dotY} r={8} fill="#DC2626" stroke="#FFFFFF" strokeWidth={3} />}
              </svg>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <VoSyncedReveal triggerMs={sceneStartMs + 3400} sceneStartMs={sceneStartMs} focusEndMs={sceneStartMs + 5000} direction="up">
                <div style={{ ...tileMint, padding: "14px 16px" }}>
                  <div style={{ fontSize: 17, fontWeight: 800, color: "#0F6C3A" }}>ARTINYA</div>
                  <div style={{ fontSize: 24, fontWeight: 900, color: "#111815" }}>Tenaga Mulai Lelah</div>
                </div>
              </VoSyncedReveal>
              <VoSyncedReveal triggerMs={sceneStartMs + 5000} sceneStartMs={sceneStartMs} direction="up">
                <div style={{ ...tileRose, padding: "14px 16px" }}>
                  <div style={{ fontSize: 17, fontWeight: 800, color: "#991B1B" }}>BUKAN</div>
                  <div style={{ fontSize: 24, fontWeight: 900, color: "#B91C1C" }}>Sinyal Auto Jual ✗</div>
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
/* SCENE 4 (20.0–27.3s): ZONA <30 OVERSOLD — DIP CANDLES + MINT REBOUND       */
/* -------------------------------------------------------------------------- */
const S4_CANDLES: readonly OhlcTuple[] = [
  [114, 116, 109, 110], [110, 111, 105, 106], [106, 108, 103, 105], [105, 106, 99, 100],
  [100, 101, 95, 96], [96, 100, 94, 99], [99, 104, 98, 103], [103, 107, 101, 106],
];
const S4_RSI_PTS: readonly [number, number][] = [
  [54, 224], [140, 248], [225, 290], [310, 326], [395, 344], [480, 322], [565, 294], [650, 266],
];

export const D16D: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sf = (s: number) => Math.round(s * fps);
  const candleEase = easeCurve("backSoft");

  const p4 = easeStep(frame, sf(0.45), sf(3.5), "quintOut");
  const shown = p4 * S4_CANDLES.length;
  const line = renderProgressivePolyline(S4_RSI_PTS, p4);
  const [dotX, dotY] = samplePolylinePoint(S4_RSI_PTS, p4);

  const w = 800;
  const h = 380;
  const padL = 24;
  const padR = 114;
  const minP = 92;
  const maxP = 118;
  const py = (p: number) => 16 + ((maxP - p) / (maxP - minP)) * 162;
  const slotW = (w - padL - padR) / S4_CANDLES.length;
  const bodyW = 46;
  const cx = (i: number) => padL + slotW * (i + 0.5);

  return (
    <CameraRig
      continuousPush={0.014}
      drift={0.36}
      keyframes={[
        { ms: 0, zoom: 0.98, y: 10 },
        { ms: 3200, zoom: 1.03, y: 0, curve: "appleFluid" },
        { ms: 6400, zoom: 1.06, y: -8, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop depth={0.26} />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={0.14}>
          <div style={{ ...crystalShell, padding: 24 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
              <div>
                <div style={{ fontSize: 18, fontWeight: 800, color: "#0F6C3A" }}>ZONA #2 • BAWAH 30</div>
                <div style={{ fontSize: 31, fontWeight: 900, color: "#111815" }}>OVERSOLD (0–30)</div>
              </div>
              <div style={{ background: "#15803D", color: "#FFFFFF", borderRadius: 999, padding: "10px 18px", fontSize: 19, fontWeight: 900 }}>
                AREA PANTULAN
              </div>
            </div>

            <div style={{ ...crystalWell, padding: 12, marginBottom: 16 }}>
              <svg width="100%" viewBox={`0 0 ${w} ${h}`} style={{ display: "block" }}>
                {S4_CANDLES.map(([o, hi, lo, c], i) => {
                  const p = candleEase(Math.max(0, Math.min(1, shown - i)));
                  if (p <= 0.01) return null;
                  const bull = c >= o;
                  const xMid = cx(i);
                  const yTop = py(Math.max(o, c));
                  const yBot = py(Math.min(o, c));
                  const bodyH = Math.max(6, yBot - yTop) * p;
                  const bodyY = bull ? yBot - bodyH : yTop;
                  return (
                    <g key={i} opacity={Math.min(1, p * 1.2)}>
                      <line x1={xMid} y1={py(hi)} x2={xMid} y2={py(lo)} stroke={bull ? "#0F6C3A" : "#B91C1C"} strokeWidth={3} strokeLinecap="round" />
                      <rect x={xMid - bodyW / 2} y={bodyY} width={bodyW} height={bodyH} rx={6} fill={bull ? "#16A34A" : "#DC2626"} />
                    </g>
                  );
                })}

                <rect x={padL} y={196} width={w - padL - padR} height={172} rx={14} fill="rgba(255,255,255,0.75)" />
                <rect x={padL} y={286} width={w - padL - padR} height={82} rx={12} fill="rgba(22,163,74,0.16)" />
                <line x1={padL} y1={286} x2={w - padR} y2={286} stroke="#15803D" strokeWidth={2.6} strokeDasharray="8 5" />
                <rect x={w - padR + 8} y={270} width={96} height={32} rx={9} fill="#15803D" />
                <text x={w - padR + 56} y={292} textAnchor="middle" fill="#FFFFFF" fontSize={18} fontWeight={900}>30 OS</text>

                {line && <polyline points={line} fill="none" stroke="#15803D" strokeWidth={5.5} strokeLinecap="round" strokeLinejoin="round" />}
                {p4 > 0.03 && <circle cx={dotX} cy={dotY} r={8} fill="#16A34A" stroke="#FFFFFF" strokeWidth={3} />}
              </svg>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <VoSyncedReveal triggerMs={sceneStartMs + 3500} sceneStartMs={sceneStartMs} focusEndMs={sceneStartMs + 5200} direction="up">
                <div style={{ ...tileNeutral, padding: "14px 16px" }}>
                  <div style={{ fontSize: 17, fontWeight: 800, color: "#0F6C3A" }}>POTENSI</div>
                  <div style={{ fontSize: 24, fontWeight: 900, color: "#111815" }}>Tekanan Jual Jenuh</div>
                </div>
              </VoSyncedReveal>
              <VoSyncedReveal triggerMs={sceneStartMs + 5200} sceneStartMs={sceneStartMs} direction="up">
                <div style={{ ...tileMint, padding: "14px 16px" }}>
                  <div style={{ fontSize: 17, fontWeight: 800, color: "#0E5A31" }}>SYARAT</div>
                  <div style={{ fontSize: 24, fontWeight: 900, color: "#0F6C3A" }}>Tunggu Konfirmasi ✓</div>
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
/* SCENE 5 (27.3–33.1s): POROS 50 — INTERACTIVE WAVE ACROSS MIDLINE 50        */
/* -------------------------------------------------------------------------- */
const S5_WAVE_PTS: readonly [number, number][] = [
  [36, 260], [115, 290], [195, 240], [275, 175], [355, 112], [445, 76], [535, 95], [625, 48],
];

export const D16E: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sf = (s: number) => Math.round(s * fps);

  const p5 = easeStep(frame, sf(0.45), sf(3.1), "appleFluid");
  const waveLine = renderProgressivePolyline(S5_WAVE_PTS, p5);
  const [dotX, dotY] = samplePolylinePoint(S5_WAVE_PTS, p5);

  const w = 800;
  const h = 340;
  const padL = 24;
  const padR = 104;

  return (
    <CameraRig
      continuousPush={0.014}
      drift={0.34}
      keyframes={[
        { ms: 0, zoom: 0.97, y: 10 },
        { ms: 2600, zoom: 1.03, y: 0, curve: "appleFluid" },
        { ms: 5200, zoom: 1.06, y: -8, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop depth={0.26} />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={0.14}>
          <div style={{ ...crystalShell, padding: 24 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
              <div>
                <div style={{ fontSize: 18, fontWeight: 800, color: "#0F6C3A" }}>ZONA #3 • GARIS TENGAH</div>
                <div style={{ fontSize: 31, fontWeight: 900, color: "#111815" }}>Poros Momentum 50</div>
              </div>
              <div style={{ ...tileEmerald, borderRadius: 999, padding: "10px 18px", fontSize: 18, fontWeight: 900 }}>
                BALANCE LINE
              </div>
            </div>

            <div style={{ ...crystalWell, padding: 12, marginBottom: 16 }}>
              <svg width="100%" viewBox={`0 0 ${w} ${h}`} style={{ display: "block" }}>
                <rect x={padL} y={16} width={w - padL - padR} height={154} rx={12} fill="rgba(22,163,74,0.12)" />
                <rect x={padL} y={170} width={w - padL - padR} height={154} rx={12} fill="rgba(220,38,38,0.10)" />
                <line x1={padL} y1={170} x2={w - padR} y2={170} stroke="#0E6937" strokeWidth={3.5} strokeDasharray="10 6" />
                <rect x={w - padR + 8} y={150} width={88} height={40} rx={10} fill="#0E6937" />
                <text x={w - padR + 52} y={177} textAnchor="middle" fill="#FFFFFF" fontSize={21} fontWeight={900}>50</text>

                <text x={padL + 18} y={48} fill="#0F6C3A" fontSize={19} fontWeight={900}>AREA BULLISH (&gt;50) ↑</text>
                <text x={w - padR - 18} y={306} textAnchor="end" fill="#B91C1C" fontSize={19} fontWeight={900}>AREA BEARISH (&lt;50) ↓</text>

                {waveLine && <polyline points={waveLine} fill="none" stroke="#15803D" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />}
                {p5 > 0.03 && <circle cx={dotX} cy={dotY} r={9} fill={dotY <= 170 ? "#16A34A" : "#DC2626"} stroke="#FFFFFF" strokeWidth={3} />}
              </svg>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <VoSyncedReveal triggerMs={sceneStartMs + 2500} sceneStartMs={sceneStartMs} focusEndMs={sceneStartMs + 4000} direction="up">
                <div style={{ ...tileMint, padding: "14px 16px" }}>
                  <div style={{ fontSize: 23, fontWeight: 900, color: "#0F6C3A" }}>&gt; 50 • BULLISH ↑</div>
                  <div style={{ fontSize: 17, fontWeight: 700, color: "#111815" }}>Buyer kuasai tenaga</div>
                </div>
              </VoSyncedReveal>
              <VoSyncedReveal triggerMs={sceneStartMs + 3900} sceneStartMs={sceneStartMs} direction="up">
                <div style={{ ...tileRose, padding: "14px 16px" }}>
                  <div style={{ fontSize: 23, fontWeight: 900, color: "#B91C1C" }}>&lt; 50 • BEARISH ↓</div>
                  <div style={{ fontSize: 17, fontWeight: 700, color: "#111815" }}>Seller kuasai tenaga</div>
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
/* SCENE 6 (33.1–39.8s): HEAD FAKE JEBAKAN >75 — 16 CANDLE UPTREND + RSI>75   */
/* -------------------------------------------------------------------------- */
const S6_CANDLES: readonly OhlcTuple[] = [
  [1070, 1074, 1068, 1073], [1073, 1078, 1072, 1077], [1077, 1079, 1073, 1074], [1074, 1076, 1071, 1072],
  [1072, 1079, 1071, 1078], [1078, 1084, 1077, 1083], [1083, 1085, 1079, 1080], [1080, 1086, 1079, 1085],
  [1085, 1090, 1084, 1089], [1089, 1091, 1085, 1087], [1087, 1092, 1086, 1091], [1091, 1096, 1090, 1095],
  [1095, 1097, 1091, 1093], [1093, 1099, 1092, 1098], [1098, 1103, 1097, 1102], [1102, 1106, 1100, 1105],
];
const S6_RSI = [58, 64, 61, 59, 68, 74, 72, 76, 78, 75, 77, 80, 78, 81, 82, 80];

export const D16F: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sf = (s: number) => Math.round(s * fps);
  const candleEase = easeCurve("backSoft");

  const p6 = easeStep(frame, sf(0.45), sf(4.4), "quintOut");
  const shown = p6 * S6_CANDLES.length;
  const strike = anticipationStrike(frame, sf(4.9), fps);

  const w = 800;
  const h = 360;
  const padL = 20;
  const padR = 112;
  const padT = 16;
  const padB = 132;
  const minP = 1066;
  const maxP = 1110;
  const py = (p: number) => padT + ((maxP - p) / (maxP - minP)) * (h - padT - padB);
  const slotW = (w - padL - padR) / S6_CANDLES.length;
  const bodyW = Math.max(20, slotW * 0.7);
  const cx = (i: number) => padL + slotW * (i + 0.5);

  const rsiPts: [number, number][] = S6_RSI.map((v, i) => [cx(i), 342 - (v - 50) * 2.5]);
  const rsiLine = renderProgressivePolyline(rsiPts, p6);
  const [dotX, dotY] = samplePolylinePoint(rsiPts, p6);

  return (
    <CameraRig
      continuousPush={0.015}
      drift={0.38}
      keyframes={[
        { ms: 0, zoom: 0.97, y: 10 },
        { ms: 3400, zoom: 1.03, y: 0, curve: "appleFluid" },
        { ms: 6000, zoom: 1.07, y: -8, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop depth={0.28} />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={0.14}>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <VoSyncedReveal triggerMs={sceneStartMs + 200} sceneStartMs={sceneStartMs} direction="up">
              <div style={{ ...tileEmerald, padding: "16px 22px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div>
                  <div style={{ fontSize: 17, fontWeight: 800, color: "#A7F3D0" }}>HEAD FAKE PEMULA</div>
                  <div style={{ fontSize: 28, fontWeight: 900 }}>Tren Kuat: RSI Nempel &gt; 75!</div>
                </div>
                <div style={{ background: "#FFFFFF", color: "#0E6937", borderRadius: 999, padding: "8px 16px", fontSize: 18, fontWeight: 900 }}>
                  FAKTA
                </div>
              </div>
            </VoSyncedReveal>

            <div style={{ ...crystalShell, padding: 20 }}>
              <div style={{ ...crystalWell, padding: 10 }}>
                <svg width="100%" viewBox={`0 0 ${w} ${h}`} style={{ display: "block" }}>
                  {[1100, 1080].map((p) => (
                    <g key={p}>
                      <line x1={padL} y1={py(p)} x2={w - padR} y2={py(p)} stroke="rgba(17,45,32,0.09)" strokeDasharray="5 5" />
                      <text x={w - padR + 10} y={py(p) + 6} fill="#5E7266" fontSize={18} fontWeight={800}>{(p / 1000).toFixed(3)}</text>
                    </g>
                  ))}

                  {/* Trendline drawing synchronously with candles */}
                  {p6 > 0.05 && (
                    <line
                      x1={cx(0)}
                      y1={py(1069)}
                      x2={cx(0) + (cx(15) - cx(0)) * p6}
                      y2={py(1069) + (py(1101) - py(1069)) * p6}
                      stroke="#15803D"
                      strokeWidth={3}
                      strokeDasharray="8 6"
                    />
                  )}

                  {S6_CANDLES.map(([o, hi, lo, c], i) => {
                    const p = candleEase(Math.max(0, Math.min(1, shown - i)));
                    if (p <= 0.01) return null;
                    const bull = c >= o;
                    const xMid = cx(i);
                    const yTop = py(Math.max(o, c));
                    const yBot = py(Math.min(o, c));
                    const bodyH = Math.max(5, yBot - yTop) * p;
                    const bodyY = bull ? yBot - bodyH : yTop;
                    return (
                      <g key={i}>
                        <line x1={xMid} y1={py(hi)} x2={xMid} y2={py(lo)} stroke={bull ? "#0F6C3A" : "#B91C1C"} strokeWidth={2.5} />
                        <rect x={xMid - bodyW / 2} y={bodyY} width={bodyW} height={bodyH} rx={4} fill={bull ? "#16A34A" : "#DC2626"} />
                      </g>
                    );
                  })}

                  <rect x={padL} y={244} width={w - padL - padR} height={106} rx={10} fill="rgba(220,38,38,0.14)" />
                  <line x1={padL} y1={288} x2={w - padR} y2={288} stroke="#DC2626" strokeWidth={2.2} strokeDasharray="6 4" />
                  <rect x={w - padR + 8} y={272} width={96} height={30} rx={8} fill="#DC2626" />
                  <text x={w - padR + 56} y={293} textAnchor="middle" fill="#FFFFFF" fontSize={17} fontWeight={900}>RSI 75+</text>

                  {rsiLine && <polyline points={rsiLine} fill="none" stroke="#DC2626" strokeWidth={4.5} strokeLinecap="round" />}
                  {p6 > 0.03 && <circle cx={dotX} cy={dotY} r={6.5} fill="#DC2626" stroke="#FFFFFF" strokeWidth={2.5} />}
                </svg>
              </div>
            </div>

            <VoSyncedReveal triggerMs={sceneStartMs + 4800} sceneStartMs={sceneStartMs} direction="up">
              <div
                style={{
                  ...tileRose,
                  padding: "14px 20px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  transform: `scale(${0.92 + 0.08 * strike})`,
                }}
              >
                <span style={{ fontSize: 23, fontWeight: 900, color: "#991B1B" }}>Nekat sell cuma karena RSI 75?</span>
                <div style={{ background: "#DC2626", color: "#FFFFFF", borderRadius: 999, padding: "8px 16px", fontSize: 18, fontWeight: 900 }}>
                  KESERET ✗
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
/* SCENE 7 (39.8–46.7s): BEARISH DIVERGENCE — UNIFIED PORCELAIN-ROSE ZERO-START*/
/* -------------------------------------------------------------------------- */
const S7_CANDLES: readonly OhlcTuple[] = [
  [100, 105, 99, 104], [104, 110, 103, 109], [109, 113, 107, 111], [111, 115, 108, 109], [109, 110, 103, 104],
  [104, 108, 102, 107], [107, 115, 106, 114], [114, 119, 112, 117], [117, 120, 110, 112], [112, 113, 103, 105],
];
const S7_RSI = [52, 66, 74, 78, 54, 60, 68, 69, 66, 46];

export const D16G: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sf = (s: number) => Math.round(s * fps);
  const candleEase = easeCurve("backSoft");

  const p7 = easeStep(frame, sf(0.45), sf(4.4), "quintOut");
  const divP = easeStep(frame, sf(3.2), sf(4.8), "expoOut");
  const shown = p7 * S7_CANDLES.length;

  const w = 800;
  const h = 410;
  const padL = 22;
  const padR = 104;
  const minP = 97;
  const maxP = 123;
  const py = (p: number) => 22 + ((maxP - p) / (maxP - minP)) * 188;
  const slotW = (w - padL - padR) / S7_CANDLES.length;
  const bodyW = 42;
  const cx = (i: number) => padL + slotW * (i + 0.5);

  const rPy = (v: number) => 384 - (v - 40) * 2.55;
  const rsiPts: [number, number][] = S7_RSI.map((v, i) => [cx(i), rPy(v)]);
  const rsiLine = renderProgressivePolyline(rsiPts, p7);

  return (
    <CameraRig
      continuousPush={0.014}
      drift={0.36}
      keyframes={[
        { ms: 0, zoom: 0.97, y: 10 },
        { ms: 3400, zoom: 1.03, y: 0, curve: "appleFluid" },
        { ms: 6000, zoom: 1.07, y: -8, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop depth={0.28} />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={0.14}>
          <div style={{ ...crystalShell, padding: 24, border: "2px solid rgba(248,113,113,0.45)" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
              <div>
                <div style={{ fontSize: 18, fontWeight: 800, color: "#B91C1C" }}>SINYAL AKURAT #1</div>
                <div style={{ fontSize: 31, fontWeight: 900, color: "#111815" }}>Bearish Divergence</div>
              </div>
              <div style={{ background: "#DC2626", color: "#FFFFFF", borderRadius: 999, padding: "10px 18px", fontSize: 19, fontWeight: 900 }}>
                HH ↑ vs LH ↓
              </div>
            </div>

            <div style={{ ...crystalWell, background: "rgba(253,224,227,0.42)", padding: 12, marginBottom: 16 }}>
              <svg width="100%" viewBox={`0 0 ${w} ${h}`} style={{ display: "block" }}>
                {S7_CANDLES.map(([o, hi, lo, c], i) => {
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
                      <rect x={xMid - bodyW / 2} y={bodyY} width={bodyW} height={bodyH} rx={6} fill={bull ? "#16A34A" : "#DC2626"} />
                    </g>
                  );
                })}

                {/* Synced Divergence Lines drawing together on HH and LH */}
                {divP > 0.03 && (
                  <>
                    <line
                      x1={cx(3)}
                      y1={py(115) - 6}
                      x2={cx(3) + (cx(8) - cx(3)) * divP}
                      y2={(py(115) - 6) + ((py(120) - 6) - (py(115) - 6)) * divP}
                      stroke="#111815"
                      strokeWidth={3.5}
                      strokeDasharray="8 6"
                    />
                    <text x={w - padR + 12} y={py(118)} fill="#111815" fontSize={20} fontWeight={900} opacity={divP}>
                      HH ↑
                    </text>
                  </>
                )}

                <rect x={padL} y={248} width={w - padL - padR} height={148} rx={12} fill="rgba(255,255,255,0.75)" />
                {rsiLine && <polyline points={rsiLine} fill="none" stroke="#DC2626" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />}
                {divP > 0.03 && (
                  <>
                    <line
                      x1={cx(3)}
                      y1={rPy(78) - 6}
                      x2={cx(3) + (cx(8) - cx(3)) * divP}
                      y2={(rPy(78) - 6) + ((rPy(66) - 6) - (rPy(78) - 6)) * divP}
                      stroke="#B91C1C"
                      strokeWidth={3.5}
                      strokeDasharray="8 6"
                    />
                    <text x={w - padR + 12} y={316} fill="#B91C1C" fontSize={20} fontWeight={900} opacity={divP}>
                      LH ↓
                    </text>
                  </>
                )}
              </svg>
            </div>

            <VoSyncedReveal triggerMs={sceneStartMs + 4800} sceneStartMs={sceneStartMs} direction="up">
              <div style={{ ...tileRose, padding: "14px 18px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontSize: 22, fontWeight: 900, color: "#991B1B" }}>Tenaga beli habis • Rawan turun</span>
                <div style={{ background: "#B91C1C", color: "#FFFFFF", borderRadius: 999, padding: "8px 16px", fontSize: 18, fontWeight: 900 }}>
                  REVERSAL ↘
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
/* SCENE 8 (46.7–54.0s): BULLISH DIVERGENCE — UNIFIED PORCELAIN-MINT ZERO-ST  */
/* -------------------------------------------------------------------------- */
const S8_CANDLES: readonly OhlcTuple[] = [
  [119, 121, 113, 114], [114, 115, 107, 108], [108, 110, 102, 104], [104, 105, 99, 101], [101, 109, 100, 108],
  [108, 110, 103, 104], [104, 105, 97, 98], [98, 99, 94, 96], [96, 106, 95, 105], [105, 114, 104, 113],
];
const S8_RSI = [56, 42, 30, 24, 44, 38, 34, 35, 50, 62];

export const D16H: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sf = (s: number) => Math.round(s * fps);
  const candleEase = easeCurve("backSoft");

  const p8 = easeStep(frame, sf(0.45), sf(4.5), "quintOut");
  const divP = easeStep(frame, sf(3.2), sf(4.9), "expoOut");
  const shown = p8 * S8_CANDLES.length;

  const w = 800;
  const h = 410;
  const padL = 22;
  const padR = 104;
  const minP = 91;
  const maxP = 123;
  const py = (p: number) => 16 + ((maxP - p) / (maxP - minP)) * 188;
  const slotW = (w - padL - padR) / S8_CANDLES.length;
  const bodyW = 42;
  const cx = (i: number) => padL + slotW * (i + 0.5);

  const rPy = (v: number) => 384 - (v - 18) * 2.4;
  const rsiPts: [number, number][] = S8_RSI.map((v, i) => [cx(i), rPy(v)]);
  const rsiLine = renderProgressivePolyline(rsiPts, p8);

  return (
    <CameraRig
      continuousPush={0.014}
      drift={0.36}
      keyframes={[
        { ms: 0, zoom: 0.97, y: 10 },
        { ms: 3400, zoom: 1.03, y: 0, curve: "appleFluid" },
        { ms: 6400, zoom: 1.07, y: -8, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop depth={0.28} />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={0.14}>
          <div style={{ ...crystalShell, padding: 24 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
              <div>
                <div style={{ fontSize: 18, fontWeight: 800, color: "#0F6C3A" }}>SINYAL AKURAT #2</div>
                <div style={{ fontSize: 31, fontWeight: 900, color: "#111815" }}>Bullish Divergence</div>
              </div>
              <div style={{ background: "#15803D", color: "#FFFFFF", borderRadius: 999, padding: "10px 18px", fontSize: 19, fontWeight: 900 }}>
                LL ↓ vs HL ↑
              </div>
            </div>

            <div style={{ ...crystalWell, padding: 12, marginBottom: 16 }}>
              <svg width="100%" viewBox={`0 0 ${w} ${h}`} style={{ display: "block" }}>
                {S8_CANDLES.map(([o, hi, lo, c], i) => {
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
                      <rect x={xMid - bodyW / 2} y={bodyY} width={bodyW} height={bodyH} rx={6} fill={bull ? "#16A34A" : "#DC2626"} />
                    </g>
                  );
                })}

                {divP > 0.03 && (
                  <>
                    <line
                      x1={cx(3)}
                      y1={py(99) + 6}
                      x2={cx(3) + (cx(7) - cx(3)) * divP}
                      y2={(py(99) + 6) + ((py(94) + 6) - (py(99) + 6)) * divP}
                      stroke="#B91C1C"
                      strokeWidth={3.5}
                      strokeDasharray="8 6"
                    />
                    <text x={w - padR + 12} y={py(96)} fill="#B91C1C" fontSize={20} fontWeight={900} opacity={divP}>
                      LL ↓
                    </text>
                  </>
                )}

                <rect x={padL} y={248} width={w - padL - padR} height={148} rx={12} fill="rgba(255,255,255,0.75)" />
                {rsiLine && <polyline points={rsiLine} fill="none" stroke="#15803D" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />}
                {divP > 0.03 && (
                  <>
                    <line
                      x1={cx(3)}
                      y1={rPy(24) + 6}
                      x2={cx(3) + (cx(7) - cx(3)) * divP}
                      y2={(rPy(24) + 6) + ((rPy(35) + 6) - (rPy(24) + 6)) * divP}
                      stroke="#0F6C3A"
                      strokeWidth={3.5}
                      strokeDasharray="8 6"
                    />
                    <text x={w - padR + 12} y={346} fill="#15803D" fontSize={20} fontWeight={900} opacity={divP}>
                      HL ↑
                    </text>
                  </>
                )}
              </svg>
            </div>

            <VoSyncedReveal triggerMs={sceneStartMs + 5000} sceneStartMs={sceneStartMs} direction="up">
              <div style={{ ...tileMint, padding: "14px 18px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontSize: 22, fontWeight: 900, color: "#0F6C3A" }}>Tekanan jual reda • Siap rebound</span>
                <div style={{ background: "#15803D", color: "#FFFFFF", borderRadius: 999, padding: "8px 16px", fontSize: 18, fontWeight: 900 }}>
                  REBOUND ↗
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
/* SCENE 9 (54.0–59.7s): ATURAN KOMBINASI — VISUAL SUPPORT CONFLUENCE CHART   */
/* -------------------------------------------------------------------------- */
const S9_CANDLES: readonly OhlcTuple[] = [
  [112, 114, 108, 109], [109, 110, 103, 104], [104, 106, 100, 101], [101, 105, 100, 104],
  [104, 109, 103, 108], [108, 113, 107, 112], [112, 116, 111, 115], [115, 119, 114, 118],
];

export const D16I: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sf = (s: number) => Math.round(s * fps);
  const candleEase = easeCurve("backSoft");

  const p9 = easeStep(frame, sf(0.45), sf(4.2), "quintOut");
  const shown = p9 * S9_CANDLES.length;
  const scorePct = Math.round(p9 * 100);
  const livePulse = 0.6 + 0.4 * Math.sin((frame / fps) * Math.PI * 3.5);

  const w = 800;
  const h = 290;
  const padL = 24;
  const padR = 136;
  const minP = 96;
  const maxP = 121;
  const py = (p: number) => 20 + ((maxP - p) / (maxP - minP)) * (h - 46);
  const slotW = (w - padL - padR) / S9_CANDLES.length;
  const bodyW = 46;
  const cx = (i: number) => padL + slotW * (i + 0.5);

  return (
    <CameraRig
      continuousPush={0.014}
      drift={0.34}
      keyframes={[
        { ms: 0, zoom: 0.97, y: 10 },
        { ms: 2800, zoom: 1.03, y: 0, curve: "appleFluid" },
        { ms: 5200, zoom: 1.06, y: -8, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop depth={0.26} />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={0.14}>
          <div style={{ ...crystalShell, padding: 24 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
              <div>
                <div style={{ fontSize: 18, fontWeight: 800, color: "#0F6C3A" }}>SETUP VALID 3/3</div>
                <div style={{ fontSize: 31, fontWeight: 900, color: "#111815" }}>Konfluensi Sebelum Entry</div>
              </div>
              <div style={{ ...tileEmerald, borderRadius: 999, padding: "10px 18px", fontSize: 19, fontWeight: 900 }}>
                {scorePct}% VALID
              </div>
            </div>

            <div style={{ ...crystalWell, padding: 12, marginBottom: 16 }}>
              <svg width="100%" viewBox={`0 0 ${w} ${h}`} style={{ display: "block" }}>
                <rect x={padL} y={py(102)} width={w - padL - padR} height={py(97) - py(102)} rx={8} fill="rgba(22,163,74,0.18)" />
                <line x1={padL} y1={py(100)} x2={w - padR} y2={py(100)} stroke="#15803D" strokeWidth={2.8} strokeDasharray="8 5" />
                <rect x={w - padR + 8} y={py(100) - 16} width={118} height={32} rx={9} fill="#15803D" />
                <text x={w - padR + 67} y={py(100) + 6} textAnchor="middle" fill="#FFFFFF" fontSize={16} fontWeight={900}>SUPPORT</text>

                {S9_CANDLES.map(([o, hi, lo, c], i) => {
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
                      <rect x={xMid - bodyW / 2} y={bodyY} width={bodyW} height={bodyH} rx={6} fill={bull ? "#16A34A" : "#DC2626"} />
                    </g>
                  );
                })}

                {shown >= 2.8 && (
                  <g>
                    <circle cx={cx(2)} cy={py(100)} r={12 + livePulse * 8} fill="rgba(22,163,74,0.25)" />
                    <circle cx={cx(2)} cy={py(100)} r={7} fill="#16A34A" stroke="#FFFFFF" strokeWidth={2.8} />
                  </g>
                )}
              </svg>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
              {[
                { t: "1. RSI ✓", s: "<30 Pantul", mint: true, ms: sceneStartMs + 1400 },
                { t: "2. Tren ✓", s: "Searah Naik", mint: false, ms: sceneStartMs + 3100 },
                { t: "3. S/R ✓", s: "Tepat Support", mint: true, ms: sceneStartMs + 4100 },
              ].map((b) => (
                <VoSyncedReveal key={b.t} triggerMs={b.ms} sceneStartMs={sceneStartMs} direction="up">
                  <div style={{ ...(b.mint ? tileMint : tileNeutral), padding: "14px 12px", textAlign: "center" }}>
                    <div style={{ fontSize: 22, fontWeight: 900, color: b.mint ? "#0F6C3A" : "#111815" }}>{b.t}</div>
                    <div style={{ fontSize: 17, fontWeight: 700, color: "#5E7266", marginTop: 3 }}>{b.s}</div>
                  </div>
                </VoSyncedReveal>
              ))}
            </div>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 10 (59.7–65.3s): RSI CUSTOM PRO v2 — DEEP EMERALD ENGINE + BENTO 2x2 */
/* -------------------------------------------------------------------------- */
const S10_PTS: readonly [number, number][] = [
  [30, 128], [130, 56], [235, 168], [340, 180], [455, 148], [580, 68], [710, 42],
];

export const D16J: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sf = (s: number) => Math.round(s * fps);

  const p10 = easeStep(frame, sf(0.45), sf(3.8), "quintOut");
  const line = renderProgressivePolyline(S10_PTS, p10);
  const [dotX, dotY] = samplePolylinePoint(S10_PTS, p10);
  const badgeP = easeStep(frame, sf(3.2), sf(4.2), "backSoft");

  return (
    <CameraRig
      continuousPush={0.015}
      drift={0.34}
      keyframes={[
        { ms: 0, zoom: 0.97, y: 10 },
        { ms: 2600, zoom: 1.03, y: 0, curve: "appleFluid" },
        { ms: 5000, zoom: 1.06, y: -8, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop depth={0.26} />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={0.14}>
          <div style={{ ...crystalShell, padding: 24 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
              <div>
                <div style={{ fontSize: 18, fontWeight: 800, color: "#0F6C3A" }}>TANPA SETTING DARI NOL</div>
                <div style={{ fontSize: 31, fontWeight: 900, color: "#111815" }}>RSI Custom Pro v2</div>
              </div>
              <div style={{ background: "#15803D", color: "#FFFFFF", borderRadius: 999, padding: "10px 18px", fontSize: 18, fontWeight: 900 }}>
                AUTO ALERT
              </div>
            </div>

            <div style={{ ...tileEmerald, padding: 18, marginBottom: 16 }}>
              <svg width="100%" viewBox="0 0 740 210" style={{ display: "block" }}>
                <rect x={10} y={10} width={720} height={46} rx={10} fill="rgba(255,255,255,0.14)" />
                <rect x={10} y={154} width={720} height={46} rx={10} fill="rgba(167,243,208,0.22)" />
                {line && <polyline points={line} fill="none" stroke="#A7F3D0" strokeWidth={6.5} strokeLinecap="round" strokeLinejoin="round" />}
                {p10 > 0.03 && <circle cx={dotX} cy={dotY} r={8.5} fill="#4ADE80" stroke="#FFFFFF" strokeWidth={3} />}
                {badgeP > 0.05 && (
                  <g opacity={badgeP} transform={`translate(288, 72) scale(${0.88 + 0.12 * badgeP})`}>
                    <rect x={0} y={0} width={380} height={50} rx={14} fill="#FFFFFF" />
                    <text x={190} y={32} textAnchor="middle" fill="#0E6937" fontSize={21} fontWeight={900}>
                      DIVERGENSI TERDETEKSI ✓
                    </text>
                  </g>
                )}
              </svg>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              {[
                { txt: "✓ Zona Presisi 80/20", mint: true, ms: sceneStartMs + 1600 },
                { txt: "✓ Visual Jelas & Rapi", mint: false, ms: sceneStartMs + 2300 },
                { txt: "✓ Auto Alert Sinyal", mint: false, ms: sceneStartMs + 3200 },
                { txt: "✓ Siap Pakai Instan", mint: true, ms: sceneStartMs + 3900 },
              ].map((it) => (
                <VoSyncedReveal key={it.txt} triggerMs={it.ms} sceneStartMs={sceneStartMs} direction="up">
                  <div style={{ ...(it.mint ? tileMint : tileNeutral), padding: "15px 18px", fontSize: 21, fontWeight: 900, color: "#111815" }}>
                    {it.txt}
                  </div>
                </VoSyncedReveal>
              ))}
            </div>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 11 (65.3–71.7s): LIGHT-PORCELAIN 9:19.5 IPHONE BIO CTA               */
/* -------------------------------------------------------------------------- */
const S11_MINI_PTS: readonly [number, number][] = [
  [16, 62], [84, 24], [156, 86], [235, 68], [312, 34], [380, 18],
];

export const D16K: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sf = (s: number) => Math.round(s * fps);

  // Zero-start engine mini curve + zero-start quota meter + exact click alignment
  const drawP = easeStep(frame, sf(0.4), sf(2.6), "quintOut");
  const quotaP = easeStep(frame, sf(0.5), sf(2.8), "appleFluid");
  const miniLine = renderProgressivePolyline(S11_MINI_PTS, drawP);
  const [dotX, dotY] = samplePolylinePoint(S11_MINI_PTS, drawP);

  // VO: "Klik link di bio, daftar sekarang" (~2.7s - 4.6s inside scene)
  const clickStartF = sf(2.6);
  const clickTapF = sf(3.6);
  const clicked = frame >= clickTapF;
  const pressDip = interpolate(frame, [clickTapF - 2, clickTapF, clickTapF + 5], [1, 0.93, 1], {
    easing: easeCurve("backSoft"),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const rippleP = easeStep(frame, clickTapF, clickTapF + sf(0.65), "expoOut");
  const jitter = noise2D("d16-phone", frame * 0.02, 0.3) * 1.4;

  // Deterministic Button center inside 495x1072.5 wrapper:
  // Bottom bezel 15 + screen bottom padding 24 + HomeIndicator 5 + gap 16 + half button (32) = 92px from bottom -> 1072.5 - 92 = 980.5 -> toY = 980
  return (
    <CameraRig
      continuousPush={0.012}
      drift={0.28}
      keyframes={[
        { ms: 0, zoom: 0.97, y: 12 },
        { ms: 1800, zoom: 1.0, y: 0, curve: "appleFluid" },
        { ms: 5400, zoom: 1.04, y: -6, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop depth={0.24} />
      <div style={{ ...stageCenteredStyle, alignItems: "center" }}>
        <DepthLayer depth={0.14}>
          <div style={{ position: "relative", width: 495, aspectRatio: "9 / 19.5", transform: `translateY(${jitter}px)` }}>
            {/* Titanium Bezel */}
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

              {/* Unified Light-Porcelain iPhone Screen */}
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
                {/* Status Bar + Dynamic Island */}
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 8px" }}>
                  <span style={{ fontSize: 17, fontWeight: 800, color: "#111815" }}>09:41</span>
                  <div style={{ width: 122, height: 32, borderRadius: 999, background: "#0F172A" }} />
                  <span style={{ fontSize: 16, fontWeight: 800, color: "#0F6C3A" }}>5G</span>
                </div>

                {/* Middle Dense Fintech App Stack */}
                <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 16 }}>
                  <VoSyncedReveal triggerMs={sceneStartMs} sceneStartMs={sceneStartMs} direction="up">
                    <div style={{ ...tileNeutral, padding: 16, display: "flex", alignItems: "center", gap: 14 }}>
                      <div style={{ ...appIconGreen, width: 54, height: 54, borderRadius: 16, fontSize: 24, fontWeight: 900, color: "#FFFFFF" }}>
                        D2
                      </div>
                      <div>
                        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <span style={{ fontSize: 22, fontWeight: 900, color: "#111815" }}>Dupoin Jakarta 2</span>
                          <BadgeCheck size={20} color="#15803D" strokeWidth={2.5} />
                        </div>
                        <div style={{ fontSize: 17, fontWeight: 700, color: "#4B6356" }}>@dupoinjkt2 • Bio Tools</div>
                      </div>
                    </div>
                  </VoSyncedReveal>

                  {/* Custom RSI Live Mini-Plot inside Mint Card (zero dark box contrast clash) */}
                  <VoSyncedReveal triggerMs={sceneStartMs + 300} sceneStartMs={sceneStartMs} direction="up">
                    <div style={{ ...tileMint, padding: 16 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 16, fontWeight: 800, color: "#0F6C3A", marginBottom: 8 }}>
                        <span>CUSTOM RSI ENGINE</span>
                        <span>READY ✓</span>
                      </div>
                      <svg width="100%" viewBox="0 0 396 105" style={{ display: "block" }}>
                        <line x1={12} y1={24} x2={384} y2={24} stroke="rgba(220,38,38,0.45)" strokeWidth={2} strokeDasharray="6 4" />
                        <line x1={12} y1={82} x2={384} y2={82} stroke="rgba(21,128,61,0.45)" strokeWidth={2} strokeDasharray="6 4" />
                        {miniLine && <polyline points={miniLine} fill="none" stroke="#0E6937" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />}
                        {drawP > 0.03 && <circle cx={dotX} cy={dotY} r={7} fill="#16A34A" stroke="#FFFFFF" strokeWidth={2.5} />}
                      </svg>
                    </div>
                  </VoSyncedReveal>

                  {/* Quota Bar growing smoothly from 0% -> 84% */}
                  <VoSyncedReveal triggerMs={sceneStartMs + 600} sceneStartMs={sceneStartMs} direction="up">
                    <div style={{ ...tileRose, padding: 16 }}>
                      <div style={{ fontSize: 21, fontWeight: 900, color: "#991B1B" }}>Gratis 50 Nasabah Pertama</div>
                      <div style={{ height: 12, borderRadius: 999, background: "rgba(185,28,28,0.16)", overflow: "hidden", margin: "10px 0" }}>
                        <div style={{ width: `${Math.round(quotaP * 84)}%`, height: "100%", borderRadius: 999, background: "linear-gradient(90deg, #16A34A, #0E6937)" }} />
                      </div>
                      <div style={{ fontSize: 16, fontWeight: 800, color: "#111815" }}>Daftar sebelum slot penuh!</div>
                    </div>
                  </VoSyncedReveal>
                </div>

                {/* Anchored Bio CTA Button (center Y = 978px inside 495x1072.5 wrapper) */}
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
                      {clicked ? "Slot Diamankan ✓" : "Klaim Link di Bio ✓"}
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
