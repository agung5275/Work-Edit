import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { STYLE_THEME } from "../theme";

type MintChartCardProps = {
  title?: string;
  subtitle?: string;
  valuePrefix?: string;
  startValue?: number;
  endValue?: number;
  points?: number[];
  labels?: string[];
  width?: number;
  height?: number;
};

export const MintChartCard: React.FC<MintChartCardProps> = ({
  title = "XAU/USD  1H",
  subtitle = "Portofolio",
  valuePrefix = "$",
  startValue = 2181,
  endValue = 10000,
  points = [0, 38, 22, 62, 36, 78, 42, 95],
  labels = ["1m", "3m", "5m", "1h", "1d"],
  width = 760,
  height = 420,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardEnter = spring({
    frame,
    fps,
    config: STYLE_THEME.springs.snappy,
  });

  const drawProgress = interpolate(frame, [6, 48], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const currentVal = Math.round(
    interpolate(drawProgress, [0, 1], [startValue, endValue]),
  );

  const chartW = width - 96;
  const chartH = 190;
  const stepX = chartW / Math.max(1, points.length - 1);
  const coords = points.map((p, i) => ({
    x: i * stepX,
    y: chartH - (p / 100) * chartH,
  }));

  const polyline = coords.map((c) => `${c.x},${c.y}`).join(" ");
  const areaPath = `M 0,${chartH} ${coords.map((c) => `L ${c.x},${c.y}`).join(" ")} L ${chartW},${chartH} Z`;

  return (
    <div
      style={{
        width,
        height,
        borderRadius: 24,
        border: `2px solid ${STYLE_THEME.colors.cardBorder}`,
        background: `linear-gradient(180deg, ${STYLE_THEME.colors.cardFillTop} 0%, ${STYLE_THEME.colors.cardFillBottom} 100%)`,
        boxShadow: "0 20px 50px rgba(22, 163, 74, 0.14)",
        padding: "32px 48px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        transform: `scale(${0.9 + 0.1 * cardEnter}) translateY(${(1 - cardEnter) * 28}px)`,
        opacity: cardEnter,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ fontSize: 20, fontWeight: 600, color: "#14532D" }}>{title}</div>
          <div style={{ fontSize: 44, fontWeight: 700, color: STYLE_THEME.colors.mintAccent, marginTop: 4 }}>
            {valuePrefix}
            {currentVal.toLocaleString("en-US")}
          </div>
        </div>
        <div style={{ fontSize: 22, fontWeight: 600, color: "#14532D" }}>{subtitle}</div>
      </div>

      <div>
        <svg width={chartW} height={chartH + 10} viewBox={`0 0 ${chartW} ${chartH + 10}`}>
          <defs>
            <linearGradient id="mintAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#16A34A" stopOpacity={0.45} />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0.05} />
            </linearGradient>
            <clipPath id="revealClip">
              <rect x={0} y={0} width={chartW * drawProgress} height={chartH + 10} />
            </clipPath>
          </defs>
          <path d={areaPath} fill="url(#mintAreaGrad)" clipPath="url(#revealClip)" />
          <polyline
            fill="none"
            stroke="#16A34A"
            strokeWidth={5}
            strokeLinecap="round"
            strokeLinejoin="round"
            points={polyline}
            clipPath="url(#revealClip)"
          />
          <line x1={0} y1={chartH} x2={chartW} y2={chartH} stroke="#16A34A" strokeWidth={3} />
        </svg>

        <div
          style={{
            display: "flex",
            justifyContent: "space-around",
            marginTop: 10,
            fontSize: 18,
            fontWeight: 600,
            color: "#15803D",
          }}
        >
          {labels.map((lbl) => (
            <span key={lbl}>{lbl}</span>
          ))}
        </div>
      </div>
    </div>
  );
};
