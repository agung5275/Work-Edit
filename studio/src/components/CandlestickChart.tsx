import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export type CandleData = {
  open: number;
  high: number;
  low: number;
  close: number;
  label?: string;
};

export type ChartLevel = {
  price: number;
  label: string;
  color: string;
  dashed?: boolean;
};

export type SweepZone = {
  yTopPrice: number;
  yBottomPrice: number;
  label: string;
  color?: string;
  triggerFrame?: number;
};

type CandlestickChartProps = {
  candles: CandleData[];
  width?: number;
  height?: number;
  theme?: "dark" | "light";
  startFrame?: number;
  framesPerCandle?: number;
  levels?: ChartLevel[];
  sweepZone?: SweepZone;
  showEma?: boolean;
  symbol?: string;
  timeframe?: string;
  livePrice?: number;
};

/**
 * Deterministic TradingView-style OHLC Candlestick Chart for Remotion.
 * Every candle body, upper/lower wick, EMA trail, price axis, and liquidity zone
 * animates strictly from Remotion `frame` with zero flicker.
 */
export const CandlestickChart: React.FC<CandlestickChartProps> = ({
  candles,
  width = 840,
  height = 380,
  theme = "dark",
  startFrame = 0,
  framesPerCandle = 5,
  levels = [],
  sweepZone,
  showEma = true,
  symbol = "XAU/USD",
  timeframe = "M15",
  livePrice,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isDark = theme === "dark";
  const padLeft = 18;
  const padRight = 98;
  const padTop = 36;
  const padBottom = 26;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const allPrices = [
    ...candles.flatMap((c) => [c.high, c.low]),
    ...levels.map((l) => l.price),
    ...(sweepZone ? [sweepZone.yTopPrice, sweepZone.yBottomPrice] : []),
  ];
  const minP = Math.min(...allPrices);
  const maxP = Math.max(...allPrices);
  const span = Math.max(1e-4, maxP - minP);
  const pLow = minP - span * 0.1;
  const pHigh = maxP + span * 0.1;

  const priceToY = (p: number) =>
    padTop + ((pHigh - p) / (pHigh - pLow)) * plotH;

  const slotW = plotW / Math.max(1, candles.length);
  const bodyW = Math.max(6, Math.min(24, slotW * 0.74));

  const gridRows = 4;
  const gridPrices = Array.from({ length: gridRows + 1 }, (_, i) =>
    pLow + ((pHigh - pLow) * i) / gridRows
  );

  // Compute simple 3-period EMA path across revealed candles
  let emaVal = candles[0]?.close ?? 0;
  const emaPoints: { x: number; y: number; visible: number }[] = candles.map(
    (c, idx) => {
      emaVal = idx === 0 ? c.close : emaVal * 0.6 + c.close * 0.4;
      const revealAt = startFrame + idx * framesPerCandle;
      const prog = interpolate(
        frame,
        [revealAt, revealAt + Math.max(4, framesPerCandle)],
        [0, 1],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
      );
      return {
        x: padLeft + slotW * (idx + 0.5),
        y: priceToY(emaVal),
        visible: prog,
      };
    }
  );

  const revealedEma = emaPoints.filter((pt) => pt.visible > 0.05);
  const emaPath =
    revealedEma.length > 1
      ? revealedEma
          .map((pt, i) => `${i === 0 ? "M" : "L"} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
          .join(" ")
      : "";

  const activeCandleIdx = Math.min(
    candles.length - 1,
    Math.max(0, Math.floor((frame - startFrame) / Math.max(1, framesPerCandle)))
  );
  const currentPrice = livePrice ?? candles[activeCandleIdx]?.close ?? 0;
  const currentY = priceToY(currentPrice);

  return (
    <div style={{ position: "relative", width, height }}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ overflow: "visible" }}>
        {/* Header bar inside chart */}
        <text
          x={padLeft}
          y={20}
          fill={isDark ? "#94A3B8" : "#475569"}
          fontSize="15"
          fontWeight="800"
          letterSpacing="0.8"
        >
          {symbol} • {timeframe} • OHLC
        </text>

        {/* Horizontal gridlines + Y-axis price labels */}
        {gridPrices.map((gp, i) => {
          const gy = priceToY(gp);
          return (
            <g key={i}>
              <line
                x1={padLeft}
                y1={gy}
                x2={width - padRight}
                y2={gy}
                stroke={isDark ? "rgba(148, 163, 184, 0.14)" : "rgba(15, 23, 42, 0.08)"}
                strokeWidth="1"
              />
              <text
                x={width - padRight + 10}
                y={gy + 4}
                fill={isDark ? "#64748B" : "#64748B"}
                fontSize="13"
                fontWeight="700"
              >
                {gp.toFixed(gp > 100 ? 1 : 2)}
              </text>
            </g>
          );
        })}

        {/* Optional Liquidity / Sweep Zone */}
        {sweepZone && (() => {
          const zTrig = sweepZone.triggerFrame ?? startFrame;
          const zAlpha = interpolate(frame, [zTrig, zTrig + 10], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const y1 = priceToY(sweepZone.yTopPrice);
          const y2 = priceToY(sweepZone.yBottomPrice);
          const zColor = sweepZone.color ?? "#EF4444";
          return (
            <g opacity={zAlpha}>
              <rect
                x={padLeft}
                y={Math.min(y1, y2)}
                width={plotW}
                height={Math.max(18, Math.abs(y2 - y1))}
                rx="8"
                fill={zColor}
                fillOpacity={0.16}
                stroke={zColor}
                strokeOpacity={0.45}
                strokeWidth="1.5"
                strokeDasharray="6 4"
              />
              <text
                x={padLeft + 12}
                y={Math.min(y1, y2) + 18}
                fill={isDark ? "#FCA5A5" : "#B91C1C"}
                fontSize="13"
                fontWeight="900"
              >
                {sweepZone.label}
              </text>
            </g>
          );
        })()}

        {/* Support / Resistance / SL Levels */}
        {levels.map((lvl) => {
          const ly = priceToY(lvl.price);
          return (
            <g key={lvl.label}>
              <line
                x1={padLeft}
                y1={ly}
                x2={width - padRight}
                y2={ly}
                stroke={lvl.color}
                strokeWidth="2"
                strokeDasharray={lvl.dashed !== false ? "7 5" : undefined}
              />
              <rect
                x={padLeft + 6}
                y={ly - 22}
                width={lvl.label.length * 8.4 + 16}
                height={19}
                rx="6"
                fill={lvl.color}
              />
              <text
                x={padLeft + 14}
                y={ly - 8}
                fill="#FFFFFF"
                fontSize="12"
                fontWeight="800"
              >
                {lvl.label}
              </text>
            </g>
          );
        })}

        {/* EMA Trend Line */}
        {showEma && emaPath && (
          <path
            d={emaPath}
            fill="none"
            stroke={isDark ? "rgba(56, 189, 248, 0.72)" : "rgba(37, 99, 235, 0.65)"}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* OHLC Candles */}
        {candles.map((c, idx) => {
          const revealAt = startFrame + idx * framesPerCandle;
          const growth = spring({
            frame: Math.max(0, frame - revealAt),
            fps,
            config: { damping: 14, stiffness: 170 },
          });
          if (frame < revealAt) return null;

          const cx = padLeft + slotW * (idx + 0.5);
          const isBull = c.close >= c.open;
          const bullColor = isDark ? "#22C55E" : "#16A34A";
          const bearColor = isDark ? "#EF4444" : "#DC2626";
          const color = isBull ? bullColor : bearColor;

          const yOpen = priceToY(c.open);
          const yClose = priceToY(c.close);
          const yHigh = priceToY(c.high);
          const yLow = priceToY(c.low);

          const rawBodyTop = Math.min(yOpen, yClose);
          const rawBodyH = Math.max(4, Math.abs(yClose - yOpen));
          const animBodyH = rawBodyH * growth;
          const animBodyTop = isBull
            ? yOpen - animBodyH
            : yOpen;

          const wickTop = interpolate(growth, [0, 1], [yOpen, yHigh]);
          const wickBottom = interpolate(growth, [0, 1], [yOpen, yLow]);

          return (
            <g key={idx}>
              {/* Wick */}
              <line
                x1={cx}
                y1={wickTop}
                x2={cx}
                y2={wickBottom}
                stroke={color}
                strokeWidth="2.6"
                strokeLinecap="round"
              />
              {/* Candle Body */}
              <rect
                x={cx - bodyW / 2}
                y={Math.min(rawBodyTop + rawBodyH - animBodyH, animBodyTop)}
                width={bodyW}
                height={Math.max(3, animBodyH)}
                rx="3"
                fill={color}
                stroke={isDark ? "rgba(255,255,255,0.12)" : "rgba(15,23,42,0.08)"}
                strokeWidth="0.8"
              />
            </g>
          );
        })}

        {/* Live Price Ticker Pill on Right Axis */}
        <g>
          <line
            x1={padLeft}
            y1={currentY}
            x2={width - padRight}
            y2={currentY}
            stroke={isDark ? "rgba(255,255,255,0.35)" : "rgba(15,23,42,0.3)"}
            strokeWidth="1"
            strokeDasharray="3 4"
          />
          <rect
            x={width - padRight + 4}
            y={currentY - 13}
            width={88}
            height={26}
            rx="7"
            fill={candles[activeCandleIdx]?.close >= candles[activeCandleIdx]?.open ? "#16A34A" : "#DC2626"}
          />
          <text
            x={width - padRight + 48}
            y={currentY + 5}
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="14"
            fontWeight="900"
          >
            ${currentPrice.toFixed(currentPrice > 100 ? 1 : 2)}
          </text>
        </g>
      </svg>
    </div>
  );
};
