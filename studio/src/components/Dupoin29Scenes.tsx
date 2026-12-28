import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import {
  AlertTriangle,
  ArrowDownRight,
  BarChart2,
  CheckCircle2,
  Layers,
  ShieldCheck,
  TrendingDown,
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
  h = 330,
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

// 16 organic candles: support bounce -> sudden breakdown -> dragged lower
const SBR_PREVIEW_CANDLES: readonly OhlcTuple[] = [
  [1962, 1966, 1957, 1960],
  [1960, 1964, 1950, 1952],
  [1952, 1961, 1949, 1959],
  [1959, 1964, 1956, 1962],
  [1962, 1963, 1951, 1953],
  [1953, 1960, 1950, 1958],
  [1958, 1961, 1954, 1955],
  [1955, 1957, 1941, 1943], // Breakdown
  [1943, 1948, 1938, 1940],
  [1940, 1947, 1938, 1945],
  [1945, 1951, 1942, 1949],
  [1949, 1952, 1940, 1942], // Rejected at old support
  [1942, 1945, 1933, 1935],
  [1935, 1939, 1930, 1937],
  [1937, 1938, 1927, 1929],
  [1929, 1932, 1922, 1924],
];

// 19 organic candles: double bounce -> marubozu breakdown -> exact retest rejection -> sell wave
const SBR_FULL_CANDLES: readonly OhlcTuple[] = [
  [1965, 1969, 1958, 1960],
  [1960, 1963, 1950, 1952],
  [1952, 1962, 1949, 1960], // Bounce 1
  [1960, 1965, 1957, 1963],
  [1963, 1964, 1952, 1954],
  [1954, 1961, 1950, 1958], // Bounce 2
  [1958, 1960, 1953, 1955],
  [1955, 1956, 1940, 1942], // Marubozu break
  [1942, 1945, 1935, 1937],
  [1937, 1944, 1935, 1942],
  [1942, 1949, 1940, 1947],
  [1947, 1952, 1944, 1950], // Retest touches old support (now resistance)
  [1950, 1953, 1941, 1943], // Rejection
  [1943, 1946, 1934, 1936],
  [1936, 1940, 1932, 1938], // Mini pullback
  [1938, 1939, 1926, 1928],
  [1928, 1932, 1923, 1925],
  [1925, 1927, 1917, 1919],
  [1919, 1922, 1913, 1915],
];

// ==============================================================================
// SCENE 1 (0ms - 10467ms): Real OHLC SBR Breakdown Preview
// ==============================================================================
export const D29A: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const trapRecoil = impactRecoil(frame, 234, fps, 14); // "pembalikan peran level" ~7800ms

  return (
    <CameraRig
      drift={0.14}
      continuousPush={0.014}
      autoMotionBlur={0.35}
      keyframes={[
        { frame: 0, zoom: 1.0, x: 0, y: 0, curve: "expoOut" },
        { frame: 130, zoom: 1.03, x: -6, y: 4, curve: "expoOut" },
        { frame: 250, zoom: 1.055, x: 6, y: -4, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <DepthLayer depth={1}>
          <div style={{ ...crystalShell, padding: 32, display: "flex", flexDirection: "column", gap: 18 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontSize: 18, fontWeight: 900, letterSpacing: 1.2, color: "#0F6C3A" }}>
                  PERANGKAP PEMBALIKAN LEVEL
                </div>
                <div style={{ fontSize: 32, fontWeight: 900, color: "#111815", marginTop: 2 }}>
                  Support Lama Tembus
                </div>
              </div>
              <VoSyncedReveal triggerMs={3940} sceneStartMs={0} durationFrames={14} curve="expoOut" floatAmp={2}>
                <div
                  style={{
                    padding: "9px 18px",
                    borderRadius: 999,
                    background: "#FEE2E2",
                    color: "#B91C1C",
                    fontSize: 18,
                    fontWeight: 900,
                    border: "1.5px solid rgba(220,38,38,0.28)",
                  }}
                >
                  SUPPORT PATAH
                </div>
              </VoSyncedReveal>
            </div>

            <div style={{ ...crystalWell, padding: "12px 10px" }}>
              <OhlcStaggerChart
                candles={SBR_PREVIEW_CANDLES}
                startFrame={6}
                burstFrames={155}
                minP={1918}
                maxP={1970}
                h={315}
                zone={{ top: 1954, bottom: 1948, fill: "rgba(220,38,38,0.12)" }}
                levels={[
                  { p: 1951, l: "JEBOL", c: "#DC2626", tc: "#DC2626", bg: "#FEE2E2", pill: true },
                ]}
                markerDot={{ idx: 7, triggerFrame: 96, color: "#DC2626" }}
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <VoSyncedReveal triggerMs={1940} sceneStartMs={0} durationFrames={14} direction="left" curve="expoOut">
                <div style={{ ...tileMint, padding: "16px 18px", textAlign: "center" }}>
                  <div style={{ fontSize: 15, fontWeight: 800, color: "#0F6C3A" }}>AWAL</div>
                  <div style={{ fontSize: 22, fontWeight: 900, color: "#111815", marginTop: 2 }}>Lantai Pantulan</div>
                </div>
              </VoSyncedReveal>

              <VoSyncedReveal triggerMs={4980} sceneStartMs={0} durationFrames={14} direction="right" curve="expoOut">
                <div style={{ ...tileRose, padding: "16px 18px", textAlign: "center", transform: `scale(${trapRecoil.scale})` }}>
                  <div style={{ fontSize: 15, fontWeight: 800, color: "#B91C1C" }}>SETELAH JEBOL</div>
                  <div style={{ fontSize: 22, fontWeight: 900, color: "#B91C1C", marginTop: 2 }}>Beli Terseret Rugi!</div>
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
// SCENE 2 (10467ms - 14933ms): Valid Bounce vs Broken Support
// ==============================================================================
export const D29B: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 10467 }) => {
  const frame = useCurrentFrame();
  const drawProg = interpolate(frame, [20, 95], [0, 1], {
    easing: easeCurve("expoOut"),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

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
        <div style={{ ...crystalShell, padding: 32, display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 18, fontWeight: 900, letterSpacing: 1.2, color: "#0F6C3A" }}>
            DIAGNOSA KONDISI SUPPORT
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
            <VoSyncedReveal triggerMs={11700} sceneStartMs={sceneStartMs} durationFrames={14} direction="left" curve="expoOut" floatAmp={2}>
              <div style={{ ...tileMint, padding: "24px 18px", display: "flex", flexDirection: "column", gap: 14, alignItems: "center" }}>
                <div style={{ padding: "6px 16px", borderRadius: 999, background: "#15803D", color: "#FFFFFF", fontSize: 17, fontWeight: 900 }}>
                  ASLI ✓
                </div>
                <div style={{ ...crystalWell, width: "100%", height: 150, padding: 12, display: "flex", alignItems: "center" }}>
                  <svg width={240} height={120} viewBox="0 0 240 120" style={{ width: "100%", height: "auto" }}>
                    <line x1={10} y1={95} x2={230} y2={95} stroke="#15803D" strokeWidth={3} strokeDasharray="6 5" />
                    <path
                      d="M 16 25 L 118 92 L 224 22"
                      fill="none"
                      stroke="#15803D"
                      strokeWidth={6}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray={280}
                      strokeDashoffset={280 * (1 - drawProg)}
                    />
                  </svg>
                </div>
                <div style={{ fontSize: 19, fontWeight: 900, color: "#0F6C3A", textAlign: "center" }}>
                  Ekor Bawah Memantul Utuh
                </div>
              </div>
            </VoSyncedReveal>

            <VoSyncedReveal triggerMs={13220} sceneStartMs={sceneStartMs} durationFrames={14} direction="right" curve="expoOut" floatAmp={2}>
              <div style={{ ...tileRose, padding: "24px 18px", display: "flex", flexDirection: "column", gap: 14, alignItems: "center" }}>
                <div style={{ padding: "6px 16px", borderRadius: 999, background: "#DC2626", color: "#FFFFFF", fontSize: 17, fontWeight: 900 }}>
                  RUSAK ✕
                </div>
                <div style={{ ...crystalWell, width: "100%", height: 150, padding: 12, display: "flex", alignItems: "center" }}>
                  <svg width={240} height={120} viewBox="0 0 240 120" style={{ width: "100%", height: "auto" }}>
                    <line x1={10} y1={45} x2={230} y2={45} stroke="#DC2626" strokeWidth={3} strokeDasharray="6 5" />
                    <path
                      d="M 16 20 L 104 98 L 152 52 L 224 108"
                      fill="none"
                      stroke="#DC2626"
                      strokeWidth={6}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray={320}
                      strokeDashoffset={320 * (1 - drawProg)}
                    />
                  </svg>
                </div>
                <div style={{ fontSize: 19, fontWeight: 900, color: "#B91C1C", textAlign: "center" }}>
                  Tembus Kuat ke Bawah
                </div>
              </div>
            </VoSyncedReveal>
          </div>

          <div style={{ ...tileNeutral, padding: "18px 22px", textAlign: "center", fontSize: 20, fontWeight: 900, color: "#111815" }}>
            Jangan anggap support sebagai lantai abadi selamanya!
          </div>
        </div>
      </div>
    </CameraRig>
  );
};

// ==============================================================================
// SCENE 3 (14933ms - 20667ms): Mitos Lantai Abadi Pemula
// ==============================================================================
export const D29C: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 14933 }) => {
  return (
    <CameraRig
      drift={0.12}
      continuousPush={0.014}
      keyframes={[
        { frame: 0, zoom: 1.0, x: 0, y: 0, curve: "expoOut" },
        { frame: 120, zoom: 1.035, x: -6, y: 4, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <div style={{ ...crystalShell, padding: 34, display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontSize: 18, fontWeight: 900, letterSpacing: 1.2, color: "#0F6C3A" }}>
              KEBIASAAN PEMULA
            </div>
            <VoSyncedReveal triggerMs={17180} sceneStartMs={sceneStartMs} durationFrames={12} curve="expoOut">
              <div style={{ padding: "8px 18px", borderRadius: 999, background: "#FEE2E2", color: "#DC2626", fontSize: 17, fontWeight: 900 }}>
                MITOS LANTAI ABADI
              </div>
            </VoSyncedReveal>
          </div>

          <VoSyncedReveal triggerMs={15320} sceneStartMs={sceneStartMs} durationFrames={14} direction="left" curve="expoOut" floatAmp={2}>
            <div style={{ ...tileNeutral, padding: "26px 28px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontSize: 16, fontWeight: 800, color: "#5E7266" }}>HAFALAN KAKU</div>
                <div style={{ fontSize: 28, fontWeight: 900, color: "#111815", marginTop: 4 }}>
                  Garis Support = Pasti Mantul Naik
                </div>
              </div>
              <div style={{ padding: "10px 20px", borderRadius: 999, background: "#DCFCE7", color: "#0F6C3A", fontSize: 19, fontWeight: 900 }}>
                BUY?
              </div>
            </div>
          </VoSyncedReveal>

          <VoSyncedReveal triggerMs={18340} sceneStartMs={sceneStartMs} durationFrames={14} curve="expoOut" floatAmp={2}>
            <div style={{ ...crystalWell, padding: "22px 26px", display: "flex", justifyContent: "space-between", alignItems: "center", opacity: 0.78 }}>
              <span style={{ fontSize: 23, fontWeight: 800, textDecoration: "line-through", color: "#334155" }}>
                Pasti memantulkan harga selamanya
              </span>
              <span style={{ padding: "6px 16px", borderRadius: 999, background: "#FEE2E2", color: "#DC2626", fontSize: 18, fontWeight: 900 }}>
                ✕ SALAH
              </span>
            </div>
          </VoSyncedReveal>

          <VoSyncedReveal triggerMs={19720} sceneStartMs={sceneStartMs} durationFrames={12} curve="expoOut" floatAmp={2}>
            <div style={{ ...tileRose, padding: "20px 24px", textAlign: "center", fontSize: 22, fontWeight: 900, color: "#B91C1C" }}>
              Begitu jebol, psikologi pasar langsung berbalik!
            </div>
          </VoSyncedReveal>
        </div>
      </div>
    </CameraRig>
  );
};

// ==============================================================================
// SCENE 4 (20667ms - 31067ms): Breakeven Seller Queue (3 Tahap Harga Impas)
// ==============================================================================
export const D29D: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 20667 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const impasRecoil = impactRecoil(frame, 270, fps, 12); // "jual balik impas" ~29760ms

  const steps = [
    {
      num: "1. Pembeli Lama Nyangkut Buy",
      badge: "RUGI",
      tile: tileRose,
      badgeBg: "#DC2626",
      badgeCol: "#FFFFFF",
      trigger: 25420,
    },
    {
      num: "2. Harga Naik Sentuh Bekas Support",
      badge: "IMPAS",
      tile: tileNeutral,
      badgeBg: "#FEF3C7",
      badgeCol: "#B45309",
      trigger: 27780,
    },
    {
      num: "3. Ramai Tutup Posisi (Jual Balik)",
      badge: "TEKAN ↓",
      tile: tileRose,
      badgeBg: "#B91C1C",
      badgeCol: "#FFFFFF",
      trigger: 29500,
    },
  ];

  return (
    <CameraRig
      drift={0.14}
      continuousPush={0.015}
      keyframes={[
        { frame: 0, zoom: 1.0, x: 0, y: 0, curve: "expoOut" },
        { frame: 180, zoom: 1.04, x: 6, y: -4, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <div style={{ ...crystalShell, padding: 34, display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontSize: 18, fontWeight: 900, letterSpacing: 1.2, color: "#0F6C3A" }}>
              PSIKOLOGI HARGA IMPAS (BREAKEVEN)
            </div>
            <VoSyncedReveal triggerMs={22840} sceneStartMs={sceneStartMs} durationFrames={12} curve="expoOut">
              <div style={{ padding: "8px 16px", borderRadius: 999, background: "#FEE2E2", color: "#B91C1C", fontSize: 17, fontWeight: 900 }}>
                CANDLE JEBOL
              </div>
            </VoSyncedReveal>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {steps.map((st, idx) => (
              <VoSyncedReveal key={idx} triggerMs={st.trigger} sceneStartMs={sceneStartMs} durationFrames={14} direction="left" curve="expoOut" floatAmp={2}>
                <div
                  style={{
                    ...st.tile,
                    padding: "22px 24px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    transform: idx === 2 ? `scale(${impasRecoil.scale})` : undefined,
                  }}
                >
                  <span style={{ fontSize: 22, fontWeight: 900, color: "#111815" }}>{st.num}</span>
                  <span
                    style={{
                      padding: "8px 18px",
                      borderRadius: 999,
                      background: st.badgeBg,
                      color: st.badgeCol,
                      fontSize: 18,
                      fontWeight: 900,
                    }}
                  >
                    {st.badge}
                  </span>
                </div>
              </VoSyncedReveal>
            ))}
          </div>

          <VoSyncedReveal triggerMs={29760} sceneStartMs={sceneStartMs} durationFrames={14} curve="expoOut" floatAmp={2}>
            <div style={{ ...tileEmerald, padding: "20px 24px", textAlign: "center", fontSize: 21, fontWeight: 900 }}>
              Gelombang jual impas berubah jadi tembok resisten!
            </div>
          </VoSyncedReveal>
        </div>
      </div>
    </CameraRig>
  );
};

// ==============================================================================
// SCENE 5 (31067ms - 38467ms): 19-Candle SBR (Breakdown + Retest Rejection)
// ==============================================================================
export const D29E: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 31067 }) => {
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
              <Layers size={24} color="#B91C1C" />
              <span style={{ fontSize: 18, fontWeight: 900, color: "#B91C1C", letterSpacing: 1 }}>
                BREAKDOWN + RETEST (SBR)
              </span>
            </div>
            <VoSyncedReveal triggerMs={34060} sceneStartMs={sceneStartMs} durationFrames={12} curve="expoOut">
              <div style={{ padding: "7px 16px", borderRadius: 999, background: "#FEE2E2", color: "#DC2626", fontSize: 17, fontWeight: 900 }}>
                ROLE REVERSAL
              </div>
            </VoSyncedReveal>
          </div>

          <div style={{ ...crystalWell, padding: "12px 10px" }}>
            <OhlcStaggerChart
              candles={SBR_FULL_CANDLES}
              startFrame={6}
              burstFrames={145}
              minP={1908}
              maxP={1974}
              h={325}
              zone={{ top: 1954, bottom: 1947, fill: "rgba(220,38,38,0.12)" }}
              levels={[
                { p: 1951, l: "S → R", c: "#DC2626", tc: "#DC2626", bg: "#FEE2E2", pill: true },
                { p: 1919, l: "SELL ↓", c: "#0F6C3A", tc: "#0F6C3A", bg: "#DCFCE7", pill: true },
              ]}
              markerDot={{ idx: 11, triggerFrame: 105, color: "#DC2626" }}
            />
          </div>

          <VoSyncedReveal triggerMs={35040} sceneStartMs={sceneStartMs} durationFrames={14} curve="expoOut" floatAmp={2}>
            <div style={{ ...tileRose, padding: "20px 24px", textAlign: "center", fontSize: 22, fontWeight: 900, color: "#B91C1C" }}>
              Lantai support otomatis menjadi atap resistance baru!
            </div>
          </VoSyncedReveal>
        </div>
      </div>
    </CameraRig>
  );
};

// ==============================================================================
// SCENE 6 (38467ms - 46900ms): Protokol Eksekusi SBR (Stop Paksa Beli + Tunggu Retest)
// ==============================================================================
export const D29F: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 38467 }) => {
  const frame = useCurrentFrame();
  const retestActive = frame >= 135; // ~43000ms "menyentuh ulang area tersebut"

  return (
    <CameraRig
      drift={0.12}
      continuousPush={0.014}
      keyframes={[
        { frame: 0, zoom: 1.0, x: 0, y: 0, curve: "expoOut" },
        { frame: 150, zoom: 1.035, x: 6, y: -4, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageCenteredStyle}>
        <div style={{ ...crystalShell, padding: 34, display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontSize: 18, fontWeight: 900, letterSpacing: 1.2, color: "#0F6C3A" }}>
              PROTOKOL EKSEKUSI SBR
            </div>
            <ShieldCheck size={24} color="#0F6C3A" />
          </div>

          <VoSyncedReveal triggerMs={40640} sceneStartMs={sceneStartMs} durationFrames={14} direction="left" curve="expoOut" floatAmp={2}>
            <div style={{ ...tileRose, padding: "22px 24px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <XCircle size={28} color="#DC2626" />
                <span style={{ fontSize: 22, fontWeight: 900, color: "#B91C1C" }}>
                  Hentikan paksa BUY setelah support patah
                </span>
              </div>
              <span style={{ padding: "6px 14px", borderRadius: 999, background: "#FECDD3", color: "#991B1B", fontSize: 16, fontWeight: 900 }}>
                STOP
              </span>
            </div>
          </VoSyncedReveal>

          <VoSyncedReveal triggerMs={41900} sceneStartMs={sceneStartMs} durationFrames={14} curve="expoOut" floatAmp={2}>
            <div style={{ ...crystalWell, padding: "18px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <span style={{ fontSize: 16, fontWeight: 800, color: "#5E7266" }}>KONFIRMASI RETEST</span>
                <span style={{ fontSize: 24, fontWeight: 900, color: "#111815" }}>Pantulan Sentuh Ulang Garis</span>
              </div>
              <div style={{ padding: "10px 20px", borderRadius: 999, background: "#DCFCE7", color: "#0F6C3A", fontSize: 20, fontWeight: 900 }}>
                SELL ✓
              </div>
            </div>
          </VoSyncedReveal>

          <VoSyncedReveal triggerMs={44600} sceneStartMs={sceneStartMs} durationFrames={14} curve="expoOut" floatAmp={2}>
            <div
              style={{
                ...tileEmerald,
                padding: "22px 26px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                transform: retestActive ? "scale(1.025)" : "scale(1)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 22, fontWeight: 900 }}>
                <CheckCircle2 size={24} /> Tunggu Retest → Sinyal SELL Aman
              </div>
              <div style={{ padding: "8px 18px", borderRadius: 999, background: "rgba(255,255,255,0.22)", fontSize: 17, fontWeight: 900 }}>
                EKSEKUSI
              </div>
            </div>
          </VoSyncedReveal>
        </div>
      </div>
    </CameraRig>
  );
};

// ==============================================================================
// SCENE 7 (46900ms - 52467ms): CTA Permanen iPhone 9:19.5 (@dupoinjkt2)
// ==============================================================================
export const D29G: React.FC<{ sceneStartMs?: number }> = ({ sceneStartMs = 46900 }) => {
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
        <VoSyncedReveal triggerMs={46900} sceneStartMs={sceneStartMs} durationFrames={16} direction="scale" curve="expoOut" floatAmp={2}>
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
                  <div style={{ fontSize: 25, fontWeight: 900, marginTop: 2 }}>Peta SBR &amp; Level</div>
                </div>
                <div style={{ padding: "7px 14px", borderRadius: 999, background: "rgba(255,255,255,0.22)", fontSize: 16, fontWeight: 900 }}>
                  EDUKASI
                </div>
              </div>

              <div style={{ ...tileRose, padding: "20px 22px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 800, color: "#B91C1C" }}>SYARAT SBR VALID</div>
                  <div style={{ fontSize: 22, fontWeight: 900, color: "#111815" }}>Candle Jebol Kuat Support</div>
                </div>
                <div style={{ padding: "7px 14px", borderRadius: 999, background: "#FEE2E2", color: "#B91C1C", fontSize: 15, fontWeight: 900 }}>
                  PATAH
                </div>
              </div>

              <div style={{ ...tileMint, padding: "20px 22px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 800, color: "#0F6C3A" }}>AREA ENTRY AMAN</div>
                  <div style={{ fontSize: 22, fontWeight: 900, color: "#111815" }}>Sentuh Ulang Garis Lama</div>
                </div>
                <div style={{ padding: "7px 14px", borderRadius: 999, background: "#DCFCE7", color: "#0F6C3A", fontSize: 15, fontWeight: 900 }}>
                  RETEST ✓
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
