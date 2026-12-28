import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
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
  return interpolate(frame, [start, end], [0, 1], {
    easing: easeCurve(curve),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
}

function anticipationPop(
  frame: number,
  start: number,
  windup = 4,
  action = 10,
  settle = 6,
) {
  const f1 = start + windup;
  const f2 = f1 + action;
  const f3 = f2 + settle;

  const opacity = interpolate(frame, [start, start + 3], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const y = interpolate(frame, [start, f1, f2, f3], [30, 38, -7, 0], {
    easing: easeCurve("appleFluid"),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const scaleX = interpolate(frame, [start, f1, f2, f3], [0.93, 1.06, 0.97, 1], {
    easing: easeCurve("appleFluid"),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const scaleY = interpolate(frame, [start, f1, f2, f3], [0.9, 0.91, 1.06, 1], {
    easing: easeCurve("appleFluid"),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return { opacity, y, scaleX, scaleY };
}

function anticipationStrike(
  frame: number,
  triggerFrame: number,
  windup = 5,
  strike = 7,
  settle = 8,
): number {
  return interpolate(
    frame,
    [triggerFrame - windup, triggerFrame, triggerFrame + strike, triggerFrame + strike + settle],
    [0, -0.2, 1.12, 1],
    {
      easing: easeCurve("expoOut"),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );
}

/* -------------------------------------------------------------------------- */
/* TACTILE PORCELAIN + PASTEL MINT/ROSE 3-LAYER TOKENS                        */
/* -------------------------------------------------------------------------- */
const crystalShell: React.CSSProperties = {
  background:
    "linear-gradient(148deg, rgba(247, 253, 250, 0.96) 0%, rgba(226, 247, 236, 0.92) 58%, rgba(206, 241, 222, 0.93) 100%)",
  backdropFilter: "blur(24px) saturate(165%)",
  WebkitBackdropFilter: "blur(24px) saturate(165%)",
  borderRadius: 36,
  border: "2px solid rgba(255, 255, 255, 0.96)",
  boxShadow:
    "0 28px 64px rgba(17, 45, 32, 0.10), 0 8px 20px rgba(17, 45, 32, 0.05), inset 0 3px 5px rgba(255, 255, 255, 0.98)",
  position: "relative",
  overflow: "hidden",
};

const crystalWell: React.CSSProperties = {
  background: "rgba(226, 238, 231, 0.65)",
  borderRadius: 24,
  border: "1.5px solid rgba(255, 255, 255, 0.85)",
  boxShadow: "inset 0 2px 9px rgba(17, 45, 32, 0.065), 0 2px 0 rgba(255, 255, 255, 0.92)",
};

const tileNeutral: React.CSSProperties = {
  background: "linear-gradient(180deg, #FFFFFF 0%, #F7FBF9 100%)",
  borderRadius: 22,
  border: "1.5px solid rgba(17, 45, 32, 0.06)",
  boxShadow: "0 8px 20px rgba(17, 45, 32, 0.06), inset 0 2px 2px #FFFFFF",
};

const tileMint: React.CSSProperties = {
  background: "linear-gradient(180deg, #EAFBF1 0%, #D9F6E5 100%)",
  borderRadius: 22,
  border: "1.5px solid rgba(34, 197, 94, 0.28)",
  boxShadow: "0 10px 22px rgba(15, 108, 58, 0.08), inset 0 2px 2px rgba(255, 255, 255, 0.94)",
};

const tileRose: React.CSSProperties = {
  background: "linear-gradient(180deg, #FFF0F2 0%, #FDE0E3 100%)",
  borderRadius: 22,
  border: "1.5px solid rgba(220, 38, 38, 0.24)",
  boxShadow: "0 10px 22px rgba(185, 28, 28, 0.08), inset 0 2px 2px rgba(255, 255, 255, 0.94)",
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

const stageBoxStyle: React.CSSProperties = {
  position: "absolute",
  top: 470,
  bottom: 320,
  left: 90,
  right: 90,
  display: "flex",
  flexDirection: "column",
  gap: 18,
};

type OhlcTuple = readonly [number, number, number, number];
type ChartLevelSpec = {
  price: number;
  bandTo?: number;
  bandFill?: string;
  color: string;
  label?: string;
  align?: "left" | "right";
  below?: boolean;
};

const OrganicOhlcPlot: React.FC<{
  candles: readonly OhlcTuple[];
  viewW: number;
  viewH: number;
  padX?: number;
  padTop?: number;
  padBot?: number;
  revealProgress: number;
  levels?: ChartLevelSpec[];
  showEma?: boolean;
}> = ({
  candles,
  viewW,
  viewH,
  padX = 18,
  padTop = 26,
  padBot = 30,
  revealProgress,
  levels = [],
  showEma = true,
}) => {
  const highs = candles.map((c) => c[1]);
  const lows = candles.map((c) => c[2]);
  const lvPrices = levels.flatMap((l) => (l.bandTo !== undefined ? [l.price, l.bandTo] : [l.price]));
  const maxP = Math.max(...highs, ...lvPrices);
  const minP = Math.min(...lows, ...lvPrices);
  const range = Math.max(1e-6, maxP - minP);
  const py = (p: number) => padTop + ((maxP - p) / range) * (viewH - padTop - padBot);

  const n = candles.length;
  const plotW = viewW - padX * 2;
  const step = plotW / Math.max(1, n);
  const bodyW = step * 0.68;

  let ema = candles[0]?.[3] ?? 0;
  const emaPts: string[] = [];
  candles.forEach((c, idx) => {
    ema = idx === 0 ? c[3] : ema * 0.64 + c[3] * 0.36;
    const thr = idx / n;
    if (revealProgress >= thr) {
      emaPts.push(`${(padX + idx * step + step / 2).toFixed(1)},${py(ema).toFixed(1)}`);
    }
  });

  const volBaseY = viewH - 6;

  return (
    <svg viewBox={`0 0 ${viewW} ${viewH}`} width="100%" height="100%" style={{ display: "block" }}>
      {[0, 1, 2, 3].map((g) => {
        const y = padTop + ((viewH - padTop - padBot) * g) / 3;
        return (
          <line
            key={g}
            x1={padX}
            y1={y}
            x2={viewW - padX}
            y2={y}
            stroke="rgba(17,45,32,0.06)"
            strokeWidth={2}
          />
        );
      })}

      {levels.map((lv, idx) => {
        const y = py(lv.price);
        const y2 = lv.bandTo !== undefined ? py(lv.bandTo) : y;
        const lx = lv.align === "left" ? padX + 8 : viewW - padX - 8;
        const ly = lv.below ? y + 26 : y - 10;
        return (
          <g key={idx}>
            {lv.bandTo !== undefined && (
              <rect
                x={padX}
                y={Math.min(y, y2)}
                width={plotW}
                height={Math.abs(y2 - y)}
                rx={6}
                fill={lv.bandFill ?? lv.color}
                opacity={0.16}
              />
            )}
            <line
              x1={padX}
              y1={y}
              x2={viewW - padX}
              y2={y}
              stroke={lv.color}
              strokeWidth={3}
              strokeDasharray="10 8"
            />
            {lv.label && (
              <text
                x={lx}
                y={ly}
                textAnchor={lv.align === "left" ? "start" : "end"}
                fill={lv.color}
                fontSize={19}
                fontWeight={800}
              >
                {lv.label}
              </text>
            )}
          </g>
        );
      })}

      {showEma && emaPts.length > 1 && (
        <polyline
          points={emaPts.join(" ")}
          fill="none"
          stroke="rgba(15,108,58,0.36)"
          strokeWidth={3.5}
          strokeDasharray="8 6"
          strokeLinecap="round"
        />
      )}

      {candles.map(([o, hi, lo, cl], i) => {
        const thr = i / n;
        const localP = Math.max(0, Math.min(1, (revealProgress - thr) * n * 0.85));
        if (localP <= 0.02) return null;
        const bull = cl >= o;
        const col = bull ? "#128246" : "#DC2626";
        const x = padX + i * step + (step - bodyW) / 2;
        const cx = x + bodyW / 2;
        const yHi = py(hi);
        const yLo = py(lo);
        const yTop = py(Math.max(o, cl));
        const yBot = py(Math.min(o, cl));
        const bh = Math.max(5, (yBot - yTop) * localP);
        const midY = (yTop + yBot) / 2;
        const vh = Math.max(8, ((hi - lo) / range) * 46) * localP;

        return (
          <g key={i} opacity={Math.min(1, localP * 1.4)}>
            <rect
              x={x}
              y={volBaseY - vh}
              width={bodyW}
              height={vh}
              rx={3}
              fill={col}
              opacity={0.16}
            />
            <line
              x1={cx}
              y1={midY + (yHi - midY) * localP}
              x2={cx}
              y2={midY + (yLo - midY) * localP}
              stroke={col}
              strokeWidth={3.5}
              strokeLinecap="round"
            />
            <rect
              x={x}
              y={midY - bh / 2}
              width={bodyW}
              height={bh}
              rx={3.5}
              fill={col}
            />
          </g>
        );
      })}
    </svg>
  );
};

const TrigGaugeSvg: React.FC<{
  size: number;
  cx: number;
  cy: number;
  r: number;
  startDeg: number;
  endDeg: number;
  pct: number;
  strokeW: number;
  trackColor: string;
  activeColor: string;
  labelText?: string;
}> = ({
  size,
  cx,
  cy,
  r,
  startDeg,
  endDeg,
  pct,
  strokeW,
  trackColor,
  activeColor,
  labelText,
}) => {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const pt = (deg: number): [number, number] => [
    cx + r * Math.cos(toRad(deg)),
    cy + r * Math.sin(toRad(deg)),
  ];
  const arcPath = (d1: number, d2: number) => {
    const [x1, y1] = pt(d1);
    const [x2, y2] = pt(d2);
    const large = Math.abs(d2 - d1) > 180 ? 1 : 0;
    return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
  };
  const clampedPct = Math.max(0.01, Math.min(1, pct));
  const activeDeg = startDeg + (endDeg - startDeg) * clampedPct;
  const nr = r - strokeW * 0.9;
  const nx = cx + nr * Math.cos(toRad(activeDeg));
  const ny = cy + nr * Math.sin(toRad(activeDeg));
  const [dotX, dotY] = pt(activeDeg);

  return (
    <svg viewBox={`0 0 ${size} ${size}`} width="100%" height="100%">
      <path d={arcPath(startDeg, endDeg)} fill="none" stroke={trackColor} strokeWidth={strokeW} strokeLinecap="round" />
      <path d={arcPath(startDeg, activeDeg)} fill="none" stroke={activeColor} strokeWidth={strokeW} strokeLinecap="round" />
      <line
        x1={cx}
        y1={cy}
        x2={nx}
        y2={ny}
        stroke="#111815"
        strokeWidth={Math.max(4, strokeW * 0.36)}
        strokeLinecap="round"
      />
      <circle cx={dotX} cy={dotY} r={Math.max(5, strokeW * 0.45)} fill={activeColor} stroke="#FFFFFF" strokeWidth={3} />
      <circle cx={cx} cy={cy} r={Math.max(6, strokeW * 0.65)} fill="#111815" />
      {labelText && (
        <text
          x={cx - 68}
          y={cy + r * 0.56}
          textAnchor="middle"
          fill={activeColor}
          fontSize={32}
          fontWeight={800}
        >
          {labelText}
        </text>
      )}
    </svg>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 1 (0–10.0s): 3D PERSPECTIVE LAYERED GRID (S&P 500 20-CANDLE + BRENT) */
/* -------------------------------------------------------------------------- */
const SP500_CANDLES: readonly OhlcTuple[] = [
  [30, 38, 24, 35], [35, 44, 33, 43], [43, 49, 39, 46], [46, 49, 36, 37], [37, 40, 28, 31],
  [31, 34, 26, 32], [32, 33, 27, 32], [32, 41, 31, 40], [40, 51, 39, 49], [49, 56, 43, 44],
  [44, 48, 37, 39], [39, 42, 35, 41], [41, 51, 40, 49], [49, 61, 47, 59], [59, 68, 54, 56],
  [56, 60, 48, 50], [50, 55, 47, 54], [54, 68, 53, 66], [66, 79, 63, 76], [76, 84, 71, 81],
];

export const D13A: React.FC = () => {
  const frame = useCurrentFrame();
  // Frame 0 visible immediately (zero dead frame)
  const shellScale = interpolate(frame, [0, 14], [0.97, 1], {
    easing: easeCurve("expoOut"),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const chartReveal = easeStep(frame, 4, 118, "appleFluid");
  const spVal = interpolate(chartReveal, [0, 1], [7196.4, 7301.33]).toFixed(2).replace(".", ",");
  const brentGaugePct = interpolate(frame, [72, 112], [0.38, 0.78], {
    easing: easeCurve("backSoft"),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const brentStrike = anticipationStrike(frame, 88, 5, 8, 8);
  const trapStrike = anticipationStrike(frame, 212, 5, 8, 8); // "Hati-hati, Selasa malam..."
  const trapShake =
    frame >= 210 && frame <= 240
      ? Math.sin((frame - 210) * 1.4) * interpolate(frame, [210, 240], [7, 0])
      : 0;

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 1.0, y: 0, curve: "expoOut" },
        { frame: 90, zoom: 1.03, y: -10, curve: "appleFluid" },
        { frame: 210, zoom: 1.07, rotateX: 1.4, y: 12, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageBoxStyle}>
        {/* Block A: S&P 500 20-Candle Terminal Layer */}
        <DepthLayer depth={1.03} style={{ flex: 1.55, display: "flex", perspective: 1200 }}>
          <div
            style={{
              ...crystalShell,
              flex: 1,
              padding: "24px 28px",
              display: "flex",
              flexDirection: "column",
              transform: `scale(${shellScale}) rotateX(2.5deg) rotateY(-1.8deg)`,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: 16 }}>
                <span style={{ fontSize: 22, fontWeight: 800, color: "#5B6B63", letterSpacing: 0.6 }}>S&amp;P 500</span>
                <span style={{ fontSize: 44, fontWeight: 800, color: "#111815", fontVariantNumeric: "tabular-nums" }}>
                  {spVal.replace(/^7/, "7.")}
                </span>
              </div>
              <span
                style={{
                  padding: "8px 18px",
                  borderRadius: 999,
                  background: "#A7E7C2",
                  color: "#0E5A31",
                  fontSize: 20,
                  fontWeight: 800,
                }}
              >
                +1,46% RELATIF AMAN
              </span>
            </div>

            <div style={{ ...crystalWell, flex: 1, padding: 14 }}>
              <OrganicOhlcPlot
                candles={SP500_CANDLES}
                viewW={860}
                viewH={420}
                revealProgress={chartReveal}
              />
            </div>
          </div>
        </DepthLayer>

        {/* Block B: Balanced Dual Secondary Row (Brent $90 + Nasdaq 100) */}
        <DepthLayer depth={0.98} style={{ flex: 0.92, display: "grid", gridTemplateColumns: "1.18fr 0.82fr", gap: 20 }}>
          <div
            style={{
              ...tileNeutral,
              padding: "22px 24px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              transform: `scale(${1 + Math.max(0, brentStrike) * 0.03})`,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 19, fontWeight: 800, color: "#64748B" }}>BRENT CRUDE</span>
              <span style={{ padding: "5px 14px", borderRadius: 999, background: "#FAC0C5", color: "#991B1B", fontSize: 17, fontWeight: 800 }}>
                TEMBUS $81!
              </span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 48, fontWeight: 800, color: "#111815", fontVariantNumeric: "tabular-nums" }}>$81,00</span>
              <div style={{ width: 150, height: 96, overflow: "hidden" }}>
                <TrigGaugeSvg
                  size={150}
                  cx={75}
                  cy={84}
                  r={52}
                  startDeg={180}
                  endDeg={360}
                  pct={brentGaugePct}
                  strokeW={14}
                  trackColor="#E2E8F0"
                  activeColor="#DC2626"
                />
              </div>
            </div>
            <div style={{ fontSize: 18, fontWeight: 700, color: "#991B1B" }}>Picu tekanan inflasi energi</div>
          </div>

          <div
            style={{
              ...tileMint,
              padding: "22px 24px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <span style={{ fontSize: 19, fontWeight: 800, color: "#0E5A31" }}>NASDAQ 100</span>
            <span style={{ fontSize: 44, fontWeight: 800, color: "#0F6C3A", fontVariantNumeric: "tabular-nums" }}>24.888</span>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 20, fontWeight: 800, color: "#0E5A31" }}>+1,92%</span>
              <span style={{ fontSize: 18, fontWeight: 600, color: "#5B6B63" }}>Risk-on semu</span>
            </div>
          </div>
        </DepthLayer>

        {/* Block C: Front Trap Warning Ribbon */}
        <DepthLayer depth={1.06} style={{ flex: 0.44, display: "flex" }}>
          <div
            style={{
              ...tileRose,
              flex: 1,
              padding: "18px 26px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              transform: `translateX(${trapShake}px) scale(${1 + Math.max(0, trapStrike) * 0.035})`,
            }}
          >
            <div>
              <div style={{ fontSize: 17, fontWeight: 800, color: "#991B1B" }}>JEBAKAN SELASA MALAM</div>
              <div style={{ fontSize: 25, fontWeight: 800, color: "#111815", marginTop: 2 }}>
                Pasar tenang, waspada berbalik arah!
              </div>
            </div>
            <span style={{ padding: "10px 22px", borderRadius: 999, background: "#B91C1C", color: "#FFFFFF", fontSize: 20, fontWeight: 800 }}>
              22:00 WIB
            </span>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 2 (10.0–13.8s): ZOOMED MACRO CALENDAR + CAUSAL PAIR                  */
/* -------------------------------------------------------------------------- */
export const D13B: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const calPop = anticipationPop(frame, 0, 4, 10, 6);
  const tuesdayFocus = anticipationStrike(frame, 28, 4, 8, 8);
  const targetStrike = anticipationStrike(frame, 74, 4, 8, 8); // "emas tiba-tiba tertekan" (~12420ms)

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.95, y: 16, curve: "expoOut" },
        { frame: 24, zoom: 1.0, y: 0, curve: "appleFluid" },
        { frame: 96, zoom: 1.05, y: 10, curve: "appleFluid" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageBoxStyle}>
        <DepthLayer depth={1.03} style={{ flex: 1.85, display: "flex" }}>
          <div
            style={{
              ...crystalShell,
              flex: 1,
              padding: "26px 28px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              opacity: calPop.opacity,
              transform: `translateY(${calPop.y}px) scale(${calPop.scaleX}, ${calPop.scaleY})`,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontSize: 18, fontWeight: 700, color: "#5B6B63", letterSpacing: 0.8 }}>
                  KALENDER EKONOMI • DESEMBER 2026
                </div>
                <div style={{ fontSize: 32, fontWeight: 800, color: "#111815", marginTop: 2 }}>
                  Pekan Penentu Natal
                </div>
              </div>
              <span style={{ padding: "8px 18px", borderRadius: 999, background: "#FAC0C5", color: "#991B1B", fontSize: 18, fontWeight: 800 }}>
                HIGH IMPACT
              </span>
            </div>

            <div
              style={{
                ...crystalWell,
                flex: 1,
                margin: "18px 0",
                padding: 18,
                display: "grid",
                gridTemplateColumns: "0.7fr 1.85fr 0.7fr",
                gap: 16,
              }}
            >
              <div style={{ ...tileNeutral, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", opacity: 0.7 }}>
                <span style={{ fontSize: 19, fontWeight: 700, color: "#64748B" }}>SEN</span>
                <span style={{ fontSize: 48, fontWeight: 800, color: "#475569" }}>21</span>
                <span style={{ fontSize: 17, color: "#94A3B8" }}>Sepi</span>
              </div>

              <div
                style={{
                  ...tileRose,
                  padding: "22px 24px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  transform: `scale(${1 + Math.max(0, tuesdayFocus) * 0.03})`,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 20, fontWeight: 800, color: "#B91C1C" }}>SELASA</span>
                  <span style={{ padding: "6px 16px", borderRadius: 999, background: "#B91C1C", color: "#FFFFFF", fontSize: 18, fontWeight: 800 }}>
                    22:00 WIB
                  </span>
                </div>
                <div style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
                  <span style={{ fontSize: 78, fontWeight: 800, color: "#B91C1C", lineHeight: 1 }}>22</span>
                  <div style={{ fontSize: 26, fontWeight: 800, color: "#111815", lineHeight: 1.2 }}>
                    US Consumer<br />Confidence
                  </div>
                </div>
                <div
                  style={{
                    fontSize: 19,
                    fontWeight: 700,
                    color: "#991B1B",
                    background: "rgba(255,255,255,0.68)",
                    padding: "8px 14px",
                    borderRadius: 12,
                    textAlign: "center",
                  }}
                >
                  Data Sebelumnya: 103,3 (Tinggi)
                </div>
              </div>

              <div style={{ ...tileNeutral, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", opacity: 0.7 }}>
                <span style={{ fontSize: 19, fontWeight: 700, color: "#64748B" }}>RAB</span>
                <span style={{ fontSize: 48, fontWeight: 800, color: "#475569" }}>23</span>
                <span style={{ fontSize: 17, color: "#94A3B8" }}>Libur</span>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }}>
              <div style={{ ...tileNeutral, padding: "12px", textAlign: "center", fontSize: 19, fontWeight: 700, color: "#64748B" }}>KAM 24 • Libur</div>
              <div style={{ ...tileNeutral, padding: "12px", textAlign: "center", fontSize: 19, fontWeight: 700, color: "#64748B" }}>JUM 25 • Natal</div>
              <div style={{ ...tileNeutral, padding: "12px", textAlign: "center", fontSize: 19, fontWeight: 700, color: "#64748B" }}>SAB 26 • Tutup</div>
            </div>
          </div>
        </DepthLayer>

        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 19, fontWeight: 800, color: "#991B1B", letterSpacing: 0.8 }}>RANTAI EFEK MALAM INI</span>
          <span style={{ fontSize: 22, fontWeight: 800, color: "#B91C1C" }}>▼</span>
        </div>

        <DepthLayer depth={0.96} style={{ flex: 0.68, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          <VoSyncedReveal triggerMs={10640} sceneStartMs={sceneStartMs} focusEndMs={12400} direction="up">
            <div style={{ ...tileMint, height: "100%", padding: "20px 24px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <span style={{ fontSize: 18, fontWeight: 800, color: "#0E5A31" }}>1. PEMICU (22:00)</span>
              <span style={{ fontSize: 44, fontWeight: 800, color: "#0F6C3A", fontVariantNumeric: "tabular-nums" }}>103,3</span>
              <span style={{ fontSize: 21, fontWeight: 700, color: "#111815" }}>Belanja AS Panas</span>
            </div>
          </VoSyncedReveal>

          <VoSyncedReveal triggerMs={12640} sceneStartMs={sceneStartMs} direction="up">
            <div
              style={{
                ...tileRose,
                height: "100%",
                padding: "20px 24px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                transform: `scale(${1 + Math.max(0, targetStrike) * 0.035})`,
              }}
            >
              <span style={{ fontSize: 18, fontWeight: 800, color: "#991B1B" }}>2. SASARAN DAMPAK</span>
              <span style={{ fontSize: 38, fontWeight: 800, color: "#B91C1C", fontVariantNumeric: "tabular-nums" }}>XAU/USD ↓</span>
              <span style={{ fontSize: 21, fontWeight: 700, color: "#111815" }}>Emas Rawan Tertekan</span>
            </div>
          </VoSyncedReveal>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 3 (13.8–23.6s): SYMMETRIC 3-TIER SCORECARD + 180° ARC + 4-MO COLUMNS */
/* -------------------------------------------------------------------------- */
export const D13C: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const stageIn = easeStep(frame, 0, 14, "expoOut");
  const barProg = easeStep(frame, 16, 172, "expoOut");
  const dialPct = interpolate(frame, [28, 176], [0.35, 0.79], {
    easing: easeCurve("backSoft"),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const countVal = interpolate(dialPct, [0.35, 0.79], [88.4, 103.3]).toFixed(1).replace(".", ",");
  const novStrike = anticipationStrike(frame, 155, 5, 8, 8); // "melonjak ke 103,3"

  const cols = [
    { lbl: "AGS", val: 88.4, txt: "88,4", fill: "#CBD5E1", tc: "#64748B", delay: 0.0 },
    { lbl: "SEP", val: 90.2, txt: "90,2", fill: "#94A3B8", tc: "#475569", delay: 0.14 },
    { lbl: "OKT", val: 91.9, txt: "91,9", fill: "#6EE7B7", tc: "#0F6C3A", delay: 0.28 },
    { lbl: "NOV", val: 103.3, txt: "103,3", fill: "url(#novColGrad)", tc: "#0E5A31", delay: 0.42, hero: true },
  ];

  const colW = 760;
  const colH = 440;
  const padL = 78;
  const padR = 24;
  const padT = 48;
  const padB = 56;
  const minV = 82;
  const maxV = 107;
  const py = (v: number) => padT + ((maxV - v) / (maxV - minV)) * (colH - padT - padB);
  const baseY = colH - padB;
  const slot = (colW - padL - padR) / cols.length;
  const barW = slot * 0.56;

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.97, y: 12, curve: "expoOut" },
        { frame: 26, zoom: 1.0, y: 0, curve: "appleFluid" },
        { frame: 180, zoom: 1.03, y: 4, curve: "appleFluid" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageBoxStyle}>
        {/* Tier 1: Scorecard + Full 180° Symmetric Gauge */}
        <DepthLayer depth={1.03} style={{ flex: 0.72, display: "flex" }}>
          <div
            style={{
              ...tileNeutral,
              flex: 1,
              padding: "22px 28px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              opacity: stageIn,
              transform: `scale(${0.95 + 0.05 * stageIn})`,
            }}
          >
            <div>
              <div style={{ fontSize: 18, fontWeight: 800, color: "#5B6B63", letterSpacing: 0.6 }}>
                US CONSUMER CONFIDENCE
              </div>
              <div style={{ display: "flex", alignItems: "baseline", gap: 16, marginTop: 4 }}>
                <span style={{ fontSize: 68, fontWeight: 800, color: "#0F6C3A", lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>
                  {countVal}
                </span>
                <span style={{ padding: "7px 16px", borderRadius: 999, background: "#A7E7C2", color: "#0E5A31", fontSize: 19, fontWeight: 800 }}>
                  +11,4 PTS
                </span>
              </div>
              <div style={{ fontSize: 18, fontWeight: 600, color: "#64748B", marginTop: 6 }}>
                Bulan lalu melonjak vs Okt (91,9)
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <div style={{ width: 224, height: 124, overflow: "hidden" }}>
                <TrigGaugeSvg
                  size={224}
                  cx={112}
                  cy={116}
                  r={82}
                  startDeg={180}
                  endDeg={360}
                  pct={dialPct}
                  strokeW={18}
                  trackColor="rgba(17,45,32,0.09)"
                  activeColor="#128246"
                />
              </div>
              <span style={{ fontSize: 16, fontWeight: 800, color: "#0E5A31", letterSpacing: 0.6, marginTop: 2 }}>
                ZONA EKSPANSI
              </span>
            </div>
          </div>
        </DepthLayer>

        {/* Tier 2: Centered 4-Month Vertical Column Chart */}
        <DepthLayer depth={0.99} style={{ flex: 1.85, display: "flex" }}>
          <div style={{ ...crystalShell, flex: 1, padding: "24px 26px", display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <span style={{ fontSize: 21, fontWeight: 800, color: "#111815" }}>TREN 4 BULAN TERAKHIR</span>
              <span
                style={{
                  padding: "7px 16px",
                  borderRadius: 999,
                  background: "#EAFBF1",
                  color: "#0F6C3A",
                  border: "1.5px solid rgba(15,108,58,0.22)",
                  fontSize: 18,
                  fontWeight: 800,
                }}
              >
                TEMBUS AMBANG 100
              </span>
            </div>

            <div style={{ ...crystalWell, flex: 1, padding: 14 }}>
              <svg viewBox={`0 0 ${colW} ${colH}`} width="100%" height="100%" style={{ display: "block" }}>
                <defs>
                  <linearGradient id="novColGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#16A34A" />
                    <stop offset="100%" stopColor="#0E6937" />
                  </linearGradient>
                </defs>

                {[85, 90, 95, 100, 105].map((tick) => {
                  const y = py(tick);
                  const isThresh = tick === 100;
                  return (
                    <g key={tick}>
                      <line
                        x1={padL}
                        y1={y}
                        x2={colW - padR}
                        y2={y}
                        stroke={isThresh ? "#0F6C3A" : "rgba(17,45,32,0.08)"}
                        strokeWidth={isThresh ? 3.5 : 2}
                        strokeDasharray={isThresh ? "10 8" : undefined}
                      />
                      <text
                        x={padL - 12}
                        y={y + 6}
                        textAnchor="end"
                        fill={isThresh ? "#0F6C3A" : "#94A3B8"}
                        fontSize={19}
                        fontWeight={isThresh ? 800 : 600}
                      >
                        {tick}
                      </text>
                    </g>
                  );
                })}

                {cols.map((c, idx) => {
                  const p = Math.max(0.02, Math.min(1, (barProg - c.delay) * 2.0));
                  const x = padL + idx * slot + (slot - barW) / 2;
                  const cx = x + barW / 2;
                  const targetTop = py(c.val);
                  const fullH = baseY - targetTop;
                  const h = fullH * p * (c.hero ? 1 + Math.max(0, novStrike) * 0.03 : 1);
                  const topY = baseY - h;

                  return (
                    <g key={c.lbl}>
                      <rect x={x} y={topY} width={barW} height={h} rx={14} fill={c.fill} />
                      <text
                        x={cx}
                        y={topY - 14}
                        textAnchor="middle"
                        fill={c.tc}
                        fontSize={c.hero ? 26 : 21}
                        fontWeight={800}
                        opacity={Math.min(1, p * 2)}
                      >
                        {c.txt}
                      </text>
                      <text
                        x={cx}
                        y={colH - 16}
                        textAnchor="middle"
                        fill={c.hero ? "#0E5A31" : "#64748B"}
                        fontSize={21}
                        fontWeight={c.hero ? 800 : 700}
                      >
                        {c.lbl}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>
        </DepthLayer>

        {/* Tier 3: Symmetric 2-Column Verdict Row */}
        <DepthLayer depth={1.03} style={{ flex: 0.62, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
          <VoSyncedReveal triggerMs={20800} sceneStartMs={sceneStartMs} focusEndMs={21480} direction="up">
            <div style={{ ...tileMint, height: "100%", padding: "20px 24px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div style={{ fontSize: 17, fontWeight: 800, color: "#0E5A31" }}>SECARA SEKILAS</div>
              <div style={{ fontSize: 25, fontWeight: 800, color: "#111815", lineHeight: 1.22 }}>
                Ekonomi Kuat,<br />Aset Positif ↗
              </div>
            </div>
          </VoSyncedReveal>

          <VoSyncedReveal triggerMs={21480} sceneStartMs={sceneStartMs} direction="up">
            <div style={{ ...tileNeutral, height: "100%", padding: "20px 24px", border: "2.5px dashed rgba(185,28,28,0.45)", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div style={{ fontSize: 17, fontWeight: 800, color: "#B91C1C" }}>TAPI UNTUK EMAS?</div>
              <div style={{ fontSize: 25, fontWeight: 800, color: "#B91C1C", lineHeight: 1.22 }}>
                Justru Berbalik<br />Menekan!
              </div>
            </div>
          </VoSyncedReveal>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 4 (23.6–36.0s): DOMINO TOP + 22-CANDLE DXY H4 BREAKOUT               */
/* -------------------------------------------------------------------------- */
const DXY_CANDLES: readonly OhlcTuple[] = [
  [48, 55, 40, 42], [42, 46, 32, 34], [34, 37, 25, 28], [28, 38, 18, 35], [35, 40, 30, 33],
  [33, 36, 28, 35], [35, 43, 32, 42], [42, 48, 37, 39], [39, 42, 31, 33], [33, 36, 24, 34],
  [34, 45, 32, 44], [44, 54, 41, 51], [51, 56, 45, 47], [47, 58, 44, 56], [56, 69, 54, 67],
  [67, 74, 58, 60], [60, 65, 55, 63], [63, 76, 61, 74], [74, 85, 71, 83], [83, 90, 74, 77],
  [77, 87, 75, 85], [85, 96, 82, 93],
];

export const D13D: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const chartReveal = easeStep(frame, 18, 310, "appleFluid");
  const dxyVal = interpolate(chartReveal, [0, 1], [105.4, 106.27]).toFixed(2).replace(".", ",");
  const slam = anticipationStrike(frame, 120, 5, 8, 8); // ~27600ms "minyak di 90 dolar"

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.96, y: 12, curve: "expoOut" },
        { frame: 32, zoom: 1.0, y: 0, curve: "appleFluid" },
        { frame: 220, zoom: 1.03, y: 6, curve: "appleFluid" },
        { frame: 320, zoom: 1.06, rotateX: 1.2, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageBoxStyle}>
        {/* Domino Causal Strip */}
        <DepthLayer depth={1.03} style={{ display: "grid", gridTemplateColumns: "1fr 24px 1fr 24px 1fr", gap: 10, alignItems: "stretch" }}>
          <VoSyncedReveal triggerMs={23880} sceneStartMs={sceneStartMs} focusEndMs={31000} direction="up">
            <div style={{ ...tileRose, height: "100%", padding: "20px 14px", textAlign: "center" }}>
              <div style={{ fontSize: 17, fontWeight: 800, color: "#991B1B" }}>1. MINYAK</div>
              <div style={{ fontSize: 38, fontWeight: 800, color: "#B91C1C", margin: "4px 0" }}>$81</div>
              <div style={{ fontSize: 17, fontWeight: 700, color: "#111815" }}>Inflasi sulit turun</div>
            </div>
          </VoSyncedReveal>

          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, fontWeight: 800, color: "#64748B" }}>→</div>

          <VoSyncedReveal triggerMs={31400} sceneStartMs={sceneStartMs} focusEndMs={33600} direction="up">
            <div style={{ ...tileNeutral, height: "100%", padding: "20px 14px", textAlign: "center" }}>
              <div style={{ fontSize: 17, fontWeight: 800, color: "#B91C1C" }}>2. THE FED</div>
              <div style={{ fontSize: 38, fontWeight: 800, color: "#111815", margin: "4px 0" }}>4,25%</div>
              <div style={{ fontSize: 17, fontWeight: 700, color: "#475569" }}>Tahan suku bunga</div>
            </div>
          </VoSyncedReveal>

          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, fontWeight: 800, color: "#0F6C3A" }}>→</div>

          <VoSyncedReveal triggerMs={33720} sceneStartMs={sceneStartMs} direction="up">
            <div style={{ ...tileMint, height: "100%", padding: "20px 14px", textAlign: "center" }}>
              <div style={{ fontSize: 17, fontWeight: 800, color: "#0E5A31" }}>3. DOLAR DXY</div>
              <div style={{ fontSize: 38, fontWeight: 800, color: "#0F6C3A", margin: "4px 0" }}>106,27</div>
              <div style={{ fontSize: 17, fontWeight: 800, color: "#0E5A31" }}>Menguat ↑</div>
            </div>
          </VoSyncedReveal>
        </DepthLayer>

        {/* Natural Proportional 22-Candle DXY Chart */}
        <DepthLayer depth={0.99} style={{ flex: 1, display: "flex" }}>
          <div style={{ ...crystalShell, flex: 1, padding: "24px 26px", display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <div>
                <div style={{ fontSize: 18, fontWeight: 700, color: "#5B6B63" }}>US DOLLAR INDEX • DXY (H4)</div>
                <div style={{ fontSize: 44, fontWeight: 800, color: "#0F6C3A", fontVariantNumeric: "tabular-nums" }}>
                  {dxyVal} <span style={{ fontSize: 22, color: "#64748B", fontWeight: 700 }}>DORONGAN NAIK</span>
                </div>
              </div>
              <span style={{ padding: "8px 18px", borderRadius: 999, background: "#A7E7C2", color: "#0E5A31", fontSize: 19, fontWeight: 800 }}>
                22 CANDLE H4
              </span>
            </div>

            <div style={{ ...crystalWell, flex: 1, padding: 14 }}>
              <OrganicOhlcPlot
                candles={DXY_CANDLES}
                viewW={860}
                viewH={620}
                revealProgress={chartReveal}
                levels={[
                  { price: 76, color: "#0F6C3A", label: "106,27 BREAKOUT", align: "left" },
                  { price: 28, color: "#94A3B8", label: "105,40 BASE", align: "right" },
                ]}
              />
            </div>
          </div>
        </DepthLayer>

        {/* Bottom Rose Verdict Strip */}
        <DepthLayer depth={1.06}>
          <div
            style={{
              ...tileRose,
              padding: "20px 26px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              transform: `scale(${1 + Math.max(0, slam) * 0.03})`,
            }}
          >
            <span style={{ fontSize: 24, fontWeight: 800, color: "#111815" }}>Dolar Kuat = Emas Tertekan</span>
            <span style={{ padding: "9px 22px", borderRadius: 999, background: "#B91C1C", color: "#FFFFFF", fontSize: 20, fontWeight: 800 }}>
              XAU/USD RAWAN ↓
            </span>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 5 (36.0–49.5s): Y-ALIGNED XAU/USD 20-CANDLE LEVEL LADDER             */
/* -------------------------------------------------------------------------- */
const XAU_CANDLES: readonly OhlcTuple[] = [
  [3675, 3692, 3668, 3688], [3688, 3704, 3684, 3696], [3696, 3708, 3682, 3685], [3685, 3690, 3668, 3671],
  [3671, 3678, 3654, 3658], [3658, 3669, 3651, 3666], [3666, 3680, 3662, 3676], [3676, 3683, 3664, 3667],
  [3667, 3672, 3645, 3648], [3648, 3656, 3636, 3640], [3640, 3647, 3631, 3644], [3644, 3662, 3641, 3659],
  [3659, 3664, 3640, 3643], [3643, 3649, 3633, 3637], [3637, 3642, 3630, 3635], [3635, 3646, 3626, 3631],
  [3631, 3635, 3616, 3619], [3619, 3625, 3610, 3614], [3614, 3618, 3599, 3602], [3602, 3609, 3595, 3598],
];

export const D13E: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const chartReveal = easeStep(frame, 10, 340, "appleFluid");
  const supStrike = anticipationStrike(frame, 90, 5, 8, 8); // ~39000ms "support 3.630-3.650"
  const tgtStrike = anticipationStrike(frame, 217, 5, 8, 8); // ~43240ms "jika jebol... ke 3.600"
  const topStrike = anticipationStrike(frame, 324, 5, 8, 8); // ~46800ms "atap pantulan 3.700"

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.96, y: 12, curve: "expoOut" },
        { frame: 24, zoom: 1.0, y: 0, curve: "appleFluid" },
        { frame: 215, zoom: 1.04, y: 10, curve: "appleFluid" },
        { frame: 325, zoom: 1.06, y: -6, curve: "expoOut" },
      ]}
    >
      <CameraParallaxBackdrop />
      <div style={stageBoxStyle}>
        {/* Hero Anchor Header */}
        <DepthLayer depth={1.03}>
          <div style={{ ...tileNeutral, padding: "20px 26px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ fontSize: 18, fontWeight: 800, color: "#5B6B63" }}>XAU/USD • M30 PETA LEVEL</div>
              <div style={{ fontSize: 44, fontWeight: 800, color: "#B91C1C", fontVariantNumeric: "tabular-nums" }}>$3,630 – $3,650</div>
            </div>
            <span style={{ padding: "10px 20px", borderRadius: 999, background: "#FAC0C5", color: "#991B1B", fontSize: 19, fontWeight: 800 }}>
              ZONA PENENTU
            </span>
          </div>
        </DepthLayer>

        {/* Matrix: Portrait Proportional 20-Candle Chart + Y-Synchronized Right Ladder */}
        <DepthLayer depth={0.99} style={{ flex: 1, display: "grid", gridTemplateColumns: "1.65fr 1fr", gap: 20 }}>
          <div style={{ ...crystalShell, padding: 18, display: "flex", flexDirection: "column" }}>
            <div style={{ ...crystalWell, flex: 1, padding: 12 }}>
              <OrganicOhlcPlot
                candles={XAU_CANDLES}
                viewW={560}
                viewH={760}
                padX={14}
                padTop={42}
                padBot={46}
                revealProgress={chartReveal}
                levels={[
                  { price: 3700, color: "#0F6C3A", label: "$3,700", align: "right" },
                  { price: 3630, bandTo: 3650, bandFill: "#EF4444", color: "#B91C1C", label: "$3,630-$3,650", align: "left" },
                  { price: 3600, color: "#991B1B", label: "$3,600", align: "left", below: true },
                ]}
              />
            </div>
          </div>

          <div style={{ position: "relative", height: "100%" }}>
            <div style={{ position: "absolute", left: 0, right: 0, top: "6%" }}>
              <VoSyncedReveal triggerMs={36660} sceneStartMs={sceneStartMs} focusEndMs={39200} direction="right">
                <div
                  style={{
                    ...tileMint,
                    padding: "20px 22px",
                    transform: `scale(${1 + Math.max(0, topStrike) * 0.045})`,
                  }}
                >
                  <div style={{ fontSize: 17, fontWeight: 800, color: "#0E5A31" }}>ATAP PANTULAN</div>
                  <div style={{ fontSize: 38, fontWeight: 800, color: "#0F6C3A", fontVariantNumeric: "tabular-nums" }}>$3,700</div>
                </div>
              </VoSyncedReveal>
            </div>

            <div style={{ position: "absolute", left: 0, right: 0, top: "41%" }}>
              <VoSyncedReveal triggerMs={39460} sceneStartMs={sceneStartMs} focusEndMs={43200} direction="right">
                <div
                  style={{
                    ...tileRose,
                    padding: "22px",
                    borderWidth: 2.5,
                    transform: `scale(${1 + Math.max(0, supStrike) * 0.045})`,
                  }}
                >
                  <div style={{ fontSize: 17, fontWeight: 800, color: "#B91C1C" }}>SUPPORT KUNCI</div>
                  <div style={{ fontSize: 32, fontWeight: 800, color: "#B91C1C", lineHeight: 1.15, marginTop: 4 }}>
                    $3,630<br />–$3,650
                  </div>
                </div>
              </VoSyncedReveal>
            </div>

            <div style={{ position: "absolute", left: 0, right: 0, bottom: "6%" }}>
              <VoSyncedReveal triggerMs={43440} sceneStartMs={sceneStartMs} direction="right">
                <div
                  style={{
                    ...tileNeutral,
                    padding: "20px 22px",
                    border: "2.5px dashed rgba(185,28,28,0.45)",
                    transform: `scale(${1 + Math.max(0, tgtStrike) * 0.045})`,
                  }}
                >
                  <div style={{ fontSize: 17, fontWeight: 800, color: "#991B1B" }}>TARGET JEBOL</div>
                  <div style={{ fontSize: 38, fontWeight: 800, color: "#B91C1C", fontVariantNumeric: "tabular-nums" }}>$3,600</div>
                </div>
              </VoSyncedReveal>
            </div>
          </div>
        </DepthLayer>

        {/* Bottom Decision Split */}
        <DepthLayer depth={1.04} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
          <div style={{ ...tileMint, padding: "20px", textAlign: "center", fontSize: 20, fontWeight: 800, color: "#0E5A31" }}>
            TAHAN → PANTUL $3,700
          </div>
          <div style={{ ...tileRose, padding: "20px", textAlign: "center", fontSize: 20, fontWeight: 800, color: "#991B1B" }}>
            JEBOL → KEJAR $3,600
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 6 (49.5–54.2s): HARDWARE-LOCKED 9:19.5 IPHONE 15/16 PRO CTA          */
/* -------------------------------------------------------------------------- */
export const D13F: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const phonePop = anticipationPop(frame, 0, 4, 10, 6);
  const btnStrike = anticipationStrike(frame, 66, 4, 8, 8);
  const btnFollowed = frame >= 68;

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.96, y: 18, curve: "expoOut" },
        { frame: 22, zoom: 1.0, y: 0, curve: "appleFluid" },
        { frame: 132, zoom: 1.03, curve: "appleFluid" },
      ]}
    >
      <CameraParallaxBackdrop />
      {/* STRICT aspectRatio 9/19.5 driven ONLY by width=530 -> breathable 4-sided whitespace! */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          paddingTop: 120,
        }}
      >
        <DepthLayer depth={1.04} style={{ display: "flex", justifyContent: "center" }}>
          <div
            style={{
              width: 530,
              aspectRatio: "9 / 19.5",
              borderRadius: 68,
              background: "linear-gradient(145deg, #334155 0%, #0F172A 48%, #1E293B 100%)",
              padding: 14,
              boxShadow:
                "0 44px 90px rgba(10, 28, 20, 0.28), inset 0 0 0 2px rgba(255, 255, 255, 0.24)",
              opacity: phonePop.opacity,
              transform: `translateY(${phonePop.y}px) scale(${phonePop.scaleX}, ${phonePop.scaleY})`,
              position: "relative",
            }}
          >
            {/* Hardware side buttons */}
            <div style={{ position: "absolute", left: -6, top: "22%", width: 6, height: 48, borderRadius: "4px 0 0 4px", background: "#475569" }} />
            <div style={{ position: "absolute", left: -6, top: "29%", width: 6, height: 48, borderRadius: "4px 0 0 4px", background: "#475569" }} />
            <div style={{ position: "absolute", right: -6, top: "26%", width: 6, height: 76, borderRadius: "0 4px 4px 0", background: "#475569" }} />

            {/* iOS Lockscreen Wallpaper Screen */}
            <div
              style={{
                width: "100%",
                height: "100%",
                borderRadius: 60,
                background:
                  "radial-gradient(circle at 50% 18%, rgba(34, 197, 94, 0.28), transparent 55%), linear-gradient(180deg, #0A2419 0%, #0F3525 54%, #081B13 100%)",
                padding: "26px 28px 22px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                overflow: "hidden",
              }}
            >
              {/* Status Bar & Dynamic Island */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0 12px" }}>
                <span style={{ fontSize: 19, fontWeight: 700, color: "#F1F5F9" }}>21:55</span>
                <div style={{ width: 126, height: 30, borderRadius: 999, backgroundColor: "#030712" }} />
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 17, fontWeight: 700, color: "#6EE7B7" }}>5G</span>
                  <div style={{ width: 32, height: 16, border: "2px solid #94A3B8", borderRadius: 5, padding: 2 }}>
                    <div style={{ width: "80%", height: "100%", backgroundColor: "#6EE7B7", borderRadius: 2 }} />
                  </div>
                </div>
              </div>

              {/* Lockscreen Date & Time */}
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 18, fontWeight: 600, color: "#A7F3D0", opacity: 0.9 }}>
                  Selasa, 22 Desember
                </div>
                <div style={{ fontSize: 80, fontWeight: 700, color: "#FFFFFF", lineHeight: 0.98, letterSpacing: -2, fontVariantNumeric: "tabular-nums" }}>
                  21:55
                </div>
              </div>

              {/* Live XAU/USD Lockscreen Widget + Notification Banner */}
              <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                <VoSyncedReveal triggerMs={51800} sceneStartMs={sceneStartMs} direction="up">
                  <div
                    style={{
                      background: "rgba(255, 255, 255, 0.13)",
                      backdropFilter: "blur(16px)",
                      border: "1.5px solid rgba(255, 255, 255, 0.20)",
                      borderRadius: 28,
                      padding: "18px 20px",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                      <span style={{ fontSize: 17, fontWeight: 800, color: "#A7F3D0" }}>XAU/USD WATCH</span>
                      <span style={{ fontSize: 17, fontWeight: 800, color: "#FCA5A5" }}>22:00 WIB</span>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                      <div style={{ background: "rgba(16, 185, 129, 0.22)", borderRadius: 16, padding: "12px 16px" }}>
                        <div style={{ fontSize: 15, fontWeight: 700, color: "#A7F3D0" }}>ATAP</div>
                        <div style={{ fontSize: 28, fontWeight: 800, color: "#FFFFFF" }}>$3,700</div>
                      </div>
                      <div style={{ background: "rgba(239, 68, 68, 0.22)", borderRadius: 16, padding: "12px 16px" }}>
                        <div style={{ fontSize: 15, fontWeight: 700, color: "#FCA5A5" }}>SUPPORT</div>
                        <div style={{ fontSize: 28, fontWeight: 800, color: "#FFFFFF" }}>$3,630</div>
                      </div>
                    </div>
                  </div>
                </VoSyncedReveal>

                <div style={{ background: "rgba(255, 255, 255, 0.96)", borderRadius: 30, padding: "22px 24px", boxShadow: "0 20px 44px rgba(0, 0, 0, 0.28)" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 14 }}>
                    <div style={{ ...appIconGreen, width: 64, height: 64 }}>
                      <span style={{ fontSize: 24, fontWeight: 800, color: "#FFFFFF" }}>D2</span>
                    </div>
                    <div>
                      <div style={{ fontSize: 24, fontWeight: 800, color: "#111815" }}>Dupoin Jakarta 2</div>
                      <div style={{ fontSize: 17, fontWeight: 700, color: "#0F6C3A" }}>Baru saja • Level Penting</div>
                    </div>
                  </div>
                  <div style={{ fontSize: 19, color: "#475569", marginBottom: 16 }}>
                    Siap pantau level krusial emas tiap malam?
                  </div>
                  <div
                    style={{
                      background: btnFollowed
                        ? "linear-gradient(180deg, #16A34A 0%, #0F6C3A 100%)"
                        : "linear-gradient(180deg, #1B9150 0%, #0E6937 100%)",
                      color: "#FFFFFF",
                      textAlign: "center",
                      padding: "16px 20px",
                      borderRadius: 999,
                      fontSize: 22,
                      fontWeight: 800,
                      transform: `scale(${1 + Math.max(0, btnStrike) * 0.04})`,
                    }}
                  >
                    {btnFollowed ? "Mengikuti @dupoinjkt2 ✓" : "Follow Sekarang"}
                  </div>
                </div>
              </div>

              {/* Bottom Lockscreen Indicator */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0 18px" }}>
                <div style={{ width: 42, height: 42, borderRadius: "50%", background: "rgba(255,255,255,0.14)", border: "1.5px solid rgba(255,255,255,0.20)" }} />
                <div style={{ width: 120, height: 9, borderRadius: 999, background: "rgba(255,255,255,0.55)" }} />
                <div style={{ width: 42, height: 42, borderRadius: "50%", background: "rgba(255,255,255,0.14)", border: "1.5px solid rgba(255,255,255,0.20)" }} />
              </div>
            </div>
          </div>

          <VirtualCursor fromX={420} fromY={1010} toX={265} toY={860} startFrame={22} clickFrame={64} />
        </DepthLayer>
      </div>
    </CameraRig>
  );
};
