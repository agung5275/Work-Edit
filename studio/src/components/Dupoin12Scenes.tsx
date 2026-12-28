import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { CameraRig, DepthLayer } from "./CameraRig";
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
  windup = 5,
  action = 11,
  settle = 7,
) {
  const f1 = start + windup;
  const f2 = f1 + action;
  const f3 = f2 + settle;

  const opacity = interpolate(frame, [start, start + 3], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const y = interpolate(frame, [start, f1, f2, f3], [34, 44, -8, 0], {
    easing: easeCurve("appleFluid"),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const scaleX = interpolate(frame, [start, f1, f2, f3], [0.92, 1.07, 0.96, 1], {
    easing: easeCurve("appleFluid"),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const scaleY = interpolate(frame, [start, f1, f2, f3], [0.88, 0.89, 1.07, 1], {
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
    [0, -0.22, 1.12, 1],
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
  borderRadius: 38,
  border: "2px solid rgba(255, 255, 255, 0.96)",
  boxShadow:
    "0 30px 68px rgba(17, 45, 32, 0.10), 0 8px 22px rgba(17, 45, 32, 0.05), inset 0 3px 5px rgba(255, 255, 255, 0.98)",
  position: "relative",
  overflow: "hidden",
};

const crystalWell: React.CSSProperties = {
  background: "rgba(226, 238, 231, 0.65)",
  borderRadius: 26,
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

const centeredStageStyle: React.CSSProperties = {
  position: "absolute",
  top: 410,
  bottom: 410,
  left: 48,
  right: 48,
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
};

type CandleSpec = { x: number; y1: number; y2: number; by: number; bh: number; bull: boolean };

/* -------------------------------------------------------------------------- */
/* SCENE 1 (0–7.90s): REBOUND M15 TERMINAL + 16 ORGANIC CANDLES + BUY TRAP    */
/* -------------------------------------------------------------------------- */
const S1_CANDLES: CandleSpec[] = [
  { x: 26, y1: 162, y2: 212, by: 175, bh: 18, bull: true },
  { x: 64, y1: 168, y2: 242, by: 180, bh: 32, bull: false },
  { x: 102, y1: 196, y2: 252, by: 208, bh: 10, bull: true },
  { x: 140, y1: 146, y2: 218, by: 156, bh: 46, bull: true },
  { x: 178, y1: 128, y2: 174, by: 138, bh: 22, bull: true },
  { x: 216, y1: 134, y2: 196, by: 144, bh: 32, bull: false },
  { x: 254, y1: 164, y2: 208, by: 174, bh: 14, bull: false },
  { x: 292, y1: 148, y2: 222, by: 162, bh: 20, bull: true },
  { x: 330, y1: 96, y2: 174, by: 106, bh: 54, bull: true },
  { x: 368, y1: 72, y2: 126, by: 98, bh: 16, bull: false },
  { x: 406, y1: 104, y2: 154, by: 114, bh: 26, bull: false },
  { x: 444, y1: 98, y2: 148, by: 110, bh: 26, bull: true },
  { x: 482, y1: 54, y2: 124, by: 66, bh: 46, bull: true },
  { x: 520, y1: 58, y2: 96, by: 68, bh: 14, bull: false },
  { x: 558, y1: 36, y2: 98, by: 62, bh: 20, bull: true },
  { x: 596, y1: 48, y2: 102, by: 66, bh: 18, bull: false },
];

export const D12A: React.FC = () => {
  const frame = useCurrentFrame();
  // Frame 0 visible immediately (zero dead frame)
  const shellScale = interpolate(frame, [0, 14], [0.97, 1], {
    easing: easeCurve("expoOut"),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const chartReveal = easeStep(frame, 4, 108, "appleFluid");
  // Warning shake when VO hits "Hati-hati, satu klik..." around 4560ms (f137)
  const trapShake =
    frame >= 134 && frame <= 160
      ? Math.sin((frame - 134) * 1.4) * interpolate(frame, [134, 160], [7, 0])
      : 0;
  const trapStrike = anticipationStrike(frame, 142, 5, 8, 8);
  const priceRead = interpolate(chartReveal, [0, 1], [3650.2, 3685.4]).toFixed(1);

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 1.0, y: 0, curve: "expoOut" },
        { frame: 132, zoom: 1.03, y: -12, curve: "appleFluid" },
        { frame: 180, zoom: 1.06, rotateX: 1.4, y: 10, curve: "expoOut" },
      ]}
    >
      <div style={centeredStageStyle}>
        <DepthLayer depth={1.04} style={{ width: 936 }}>
          <div
            style={{
              ...crystalShell,
              padding: "28px 30px",
              transform: `scale(${shellScale})`,
            }}
          >
            {/* Header */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <div style={{ ...appIconGreen, width: 62, height: 62 }}>
                  <span style={{ fontSize: 24, fontWeight: 800, color: "#FFFFFF" }}>Au</span>
                </div>
                <div>
                  <div style={{ fontSize: 28, fontWeight: 800, color: "#111815", letterSpacing: -0.4 }}>
                    XAU / USD • M15
                  </div>
                  <div style={{ fontSize: 18, fontWeight: 600, color: "#64756D" }}>
                    Sesi Asia Senin Pagi
                  </div>
                </div>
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
                ↗ +0.8%
              </span>
            </div>

            {/* Dual KPI Strip */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 18 }}>
              <div style={{ ...tileNeutral, padding: "16px 22px" }}>
                <div style={{ fontSize: 16, fontWeight: 700, color: "#64756D" }}>OPEN SENIN</div>
                <div style={{ fontSize: 36, fontWeight: 800, color: "#111815", fontVariantNumeric: "tabular-nums" }}>
                  $3,650.2
                </div>
              </div>
              <div style={{ ...tileMint, padding: "16px 22px" }}>
                <div style={{ fontSize: 16, fontWeight: 700, color: "#0E5A31" }}>REBOUND KINI</div>
                <div style={{ fontSize: 36, fontWeight: 800, color: "#0F6C3A", fontVariantNumeric: "tabular-nums" }}>
                  ${priceRead}
                </div>
              </div>
            </div>

            {/* Dense 16-Candle Organic OHLC Chart */}
            <div style={{ ...crystalWell, padding: "18px 20px", marginBottom: 18 }}>
              <svg viewBox="0 0 780 280" width="100%" height="280" style={{ display: "block" }}>
                <rect x="10" y="10" width="625" height="40" rx="8" fill="rgba(220,38,38,0.10)" />
                <line x1="10" y1="50" x2="635" y2="50" stroke="#DC2626" strokeDasharray="7 7" strokeWidth="2.2" opacity="0.7" />
                <line x1="10" y1="125" x2="635" y2="125" stroke="#94A3B8" strokeWidth="1.2" opacity="0.3" />
                <line x1="10" y1="200" x2="635" y2="200" stroke="#94A3B8" strokeWidth="1.2" opacity="0.3" />

                <text x="652" y="38" fontSize="22" fontWeight="800" fill="#B91C1C">$3,700</text>
                <text x="652" y="95" fontSize="22" fontWeight="800" fill="#0F6C3A">$3,685</text>
                <text x="652" y="206" fontSize="20" fontWeight="700" fill="#64756D">$3,650</text>

                {S1_CANDLES.map((c, idx) => {
                  const thr = idx / S1_CANDLES.length;
                  const p = interpolate(chartReveal, [thr * 0.72, thr * 0.72 + 0.16], [0, 1], {
                    easing: easeCurve("backSoft"),
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  });
                  if (p <= 0.02) return null;
                  const col = c.bull ? "#16A34A" : "#DC2626";
                  const midY = c.by + c.bh / 2;
                  return (
                    <g
                      key={c.x}
                      transform={`translate(${c.x}, ${midY}) scale(1, ${p}) translate(${-c.x}, ${-midY})`}
                    >
                      <line x1={c.x} y1={c.y1} x2={c.x} y2={c.y2} stroke={col} strokeWidth="4" strokeLinecap="round" />
                      <rect x={c.x - 10} y={c.by} width="20" height={c.bh} rx="4" fill={col} />
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Interactive BUY Trap Row */}
            <div
              style={{
                ...(frame >= 140 ? tileRose : tileMint),
                padding: "18px 24px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                transform: `translateX(${trapShake}px) scale(${1 + Math.max(0, trapStrike) * 0.025})`,
              }}
            >
              <span style={{ fontSize: 24, fontWeight: 800, color: frame >= 140 ? "#991B1B" : "#0E5A31" }}>
                ENTRY BUY @ $3,685
              </span>
              <span
                style={{
                  padding: "7px 18px",
                  borderRadius: 999,
                  background: frame >= 140 ? "#DC2626" : "#FAC0C5",
                  color: frame >= 140 ? "#FFFFFF" : "#991B1B",
                  fontSize: 18,
                  fontWeight: 800,
                }}
              >
                RAWAN NYANGKUT!
              </span>
            </div>
          </div>

          <VirtualCursor fromX={240} fromY={760} toX={675} toY={718} startFrame={95} clickFrame={140} />
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 2 (7.90s–14.27s): DEAD-CENTER TACTICAL DIAL + REBOUND VS TRAP        */
/* -------------------------------------------------------------------------- */
export const D12B: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const shellPop = anticipationPop(frame, 0, 4, 10, 6);
  const needleSweep = interpolate(frame, [10, 52, 92, 130], [-75, 48, -32, -38], {
    easing: easeCurve("elasticGentle"),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.96, y: 14, curve: "expoOut" },
        { frame: 22, zoom: 1.0, y: 0, curve: "appleFluid" },
        { frame: 130, zoom: 1.06, y: -8, curve: "expoOut" },
      ]}
    >
      <div style={centeredStageStyle}>
        <DepthLayer depth={1.03} style={{ width: 936 }}>
          <div
            style={{
              ...crystalShell,
              padding: "28px 30px",
              opacity: shellPop.opacity,
              transform: `translateY(${shellPop.y}px) scale(${shellPop.scaleX}, ${shellPop.scaleY})`,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
              <span style={{ fontSize: 23, fontWeight: 800, color: "#111815" }}>
                RADAR KEKUATAN REBOUND
              </span>
              <span
                style={{
                  padding: "7px 16px",
                  borderRadius: 999,
                  background: "#FAC0C5",
                  color: "#991B1B",
                  fontSize: 17,
                  fontWeight: 800,
                }}
              >
                UMPAN VS REVERSAL
              </span>
            </div>

            {/* Precision Semi-Circle Gauge inside Recessed Dial Well */}
            <div
              style={{
                ...crystalWell,
                padding: "26px 24px 20px",
                marginBottom: 18,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              <svg viewBox="0 0 560 285" width="560" height="285">
                <path
                  d="M 55 245 A 225 225 0 0 1 505 245"
                  fill="none"
                  stroke="rgba(17,45,32,0.10)"
                  strokeWidth="36"
                  strokeLinecap="round"
                />
                <path
                  d="M 55 245 A 225 225 0 0 1 274 20"
                  fill="none"
                  stroke="#EF4444"
                  strokeWidth="36"
                  strokeLinecap="round"
                  opacity="0.82"
                />
                <path
                  d="M 308 22 A 225 225 0 0 1 505 245"
                  fill="none"
                  stroke="#22C55E"
                  strokeWidth="36"
                  strokeLinecap="round"
                  opacity="0.58"
                />
                <text x="38" y="280" fontSize="22" fontWeight="800" fill="#B91C1C">UMPAN</text>
                <text x="415" y="280" fontSize="22" fontWeight="800" fill="#0F6C3A">REVERSAL</text>

                {/* Oscillating Tactical Needle */}
                <g transform={`translate(280, 245) rotate(${needleSweep})`}>
                  <line x1="0" y1="0" x2="0" y2="-172" stroke="#111815" strokeWidth="11" strokeLinecap="round" />
                  <circle cx="0" cy="-172" r="9" fill="#EF4444" />
                </g>
                <circle cx="280" cy="245" r="22" fill="#111815" stroke="#FFFFFF" strokeWidth="6" />
              </svg>

              <VoSyncedReveal triggerMs={12400} sceneStartMs={sceneStartMs} direction="scale" curve="backSoft">
                <div style={{ fontSize: 28, fontWeight: 800, color: "#B91C1C", marginTop: 6 }}>
                  RISIKO BULL TRAP TINGGI
                </div>
              </VoSyncedReveal>
            </div>

            {/* Dual Comparison Metric Tiles */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <VoSyncedReveal triggerMs={9600} sceneStartMs={sceneStartMs} direction="up">
                <div style={{ ...tileMint, padding: "18px 22px" }}>
                  <div style={{ fontSize: 16, fontWeight: 700, color: "#0E5A31" }}>HARGA PAGI INI</div>
                  <div style={{ fontSize: 40, fontWeight: 800, color: "#111815", marginTop: 2 }}>$3,685</div>
                  <div style={{ fontSize: 17, fontWeight: 600, color: "#0F6C3A" }}>Pantulan +0.8%</div>
                </div>
              </VoSyncedReveal>

              <VoSyncedReveal triggerMs={11400} sceneStartMs={sceneStartMs} direction="up">
                <div style={{ ...tileRose, padding: "18px 22px" }}>
                  <div style={{ fontSize: 16, fontWeight: 700, color: "#991B1B" }}>TEMBOK ATAP</div>
                  <div style={{ fontSize: 40, fontWeight: 800, color: "#B91C1C", marginTop: 2 }}>$3,700</div>
                  <div style={{ fontSize: 17, fontWeight: 600, color: "#991B1B" }}>Belum Tembus</div>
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
/* SCENE 3 (14.27s–21.87s): 3D TILTED LAYERS (2W BEAR WAVE vs DXY PULLBACK)   */
/* -------------------------------------------------------------------------- */
const S3_2W_CANDLES: CandleSpec[] = [
  { x: 35, y1: 18, y2: 64, by: 26, bh: 22, bull: true },
  { x: 96, y1: 24, y2: 88, by: 30, bh: 40, bull: false },
  { x: 157, y1: 48, y2: 96, by: 58, bh: 20, bull: true },
  { x: 218, y1: 52, y2: 118, by: 60, bh: 38, bull: false },
  { x: 279, y1: 78, y2: 124, by: 86, bh: 22, bull: false },
  { x: 340, y1: 68, y2: 116, by: 78, bh: 18, bull: true },
  { x: 401, y1: 72, y2: 142, by: 82, bh: 42, bull: false },
  { x: 462, y1: 102, y2: 148, by: 114, bh: 18, bull: true },
  { x: 523, y1: 88, y2: 142, by: 98, bh: 26, bull: true },
  { x: 584, y1: 74, y2: 126, by: 86, bh: 24, bull: true },
];

export const D12C: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const backPop = anticipationPop(frame, 0, 4, 10, 6);
  const frontPop = anticipationPop(frame, 12, 4, 10, 6);
  const tiltY = interpolate(frame, [0, 120, 220], [-5.5, 4.5, 2], {
    easing: easeCurve("appleFluid"),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const candleP = easeStep(frame, 20, 115, "appleFluid");

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.96, y: 12, curve: "expoOut" },
        { frame: 30, zoom: 1.0, y: 0, curve: "appleFluid" },
        { frame: 185, zoom: 1.06, rotateY: -1.8, curve: "expoOut" },
      ]}
    >
      <div style={{ ...centeredStageStyle, gap: 22 }}>
        {/* Layer 1: Back Tilted 2W Slide Panel */}
        <DepthLayer depth={0.94} style={{ width: 920 }}>
          <div
            style={{
              ...crystalShell,
              padding: "22px 26px",
              opacity: backPop.opacity,
              transform: `perspective(1000px) rotateY(${tiltY}deg) translateY(${backPop.y}px) scale(${backPop.scaleX}, ${backPop.scaleY})`,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <span style={{ fontSize: 22, fontWeight: 800, color: "#2D4237" }}>
                XAU/USD • 2 MINGGU TERAKHIR
              </span>
              <span
                style={{
                  padding: "6px 16px",
                  borderRadius: 999,
                  background: "#FAC0C5",
                  color: "#991B1B",
                  fontSize: 17,
                  fontWeight: 800,
                }}
              >
                2W TURUN BERUNTUN
              </span>
            </div>

            <div style={{ ...crystalWell, padding: "14px 18px" }}>
              <svg viewBox="0 0 640 160" width="100%" height="160" style={{ display: "block" }}>
                {S3_2W_CANDLES.map((c, idx) => {
                  const thr = idx / S3_2W_CANDLES.length;
                  const p = interpolate(candleP, [thr * 0.72, thr * 0.72 + 0.18], [0, 1], {
                    easing: easeCurve("backSoft"),
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  });
                  if (p <= 0.02) return null;
                  const col = c.bull ? "#16A34A" : "#DC2626";
                  const midY = c.by + c.bh / 2;
                  return (
                    <g
                      key={c.x}
                      transform={`translate(${c.x}, ${midY}) scale(1, ${p}) translate(${-c.x}, ${-midY})`}
                    >
                      <line x1={c.x} y1={c.y1} x2={c.x} y2={c.y2} stroke={col} strokeWidth="4.5" strokeLinecap="round" />
                      <rect x={c.x - 13} y={c.by} width="26" height={c.bh} rx="4" fill={col} />
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>
        </DepthLayer>

        {/* Layer 2: Front Counter-Tilted DXY & Target Card */}
        <DepthLayer depth={1.06} style={{ width: 920 }}>
          <div
            style={{
              ...crystalShell,
              padding: "22px 26px",
              opacity: frontPop.opacity,
              transform: `perspective(1000px) rotateY(${-tiltY * 0.9}deg) translateY(${frontPop.y}px) scale(${frontPop.scaleX}, ${frontPop.scaleY})`,
            }}
          >
            <div style={{ ...crystalWell, padding: "14px", display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ ...tileMint, padding: "18px 22px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: "#0E5A31" }}>DXY DOLLAR INDEX</div>
                  <div style={{ fontSize: 32, fontWeight: 800, color: "#111815", marginTop: 2 }}>
                    106.42 • MELUNAK TIPIS
                  </div>
                </div>
                <span
                  style={{
                    padding: "8px 18px",
                    borderRadius: 999,
                    background: "#A7E7C2",
                    color: "#0E5A31",
                    fontSize: 22,
                    fontWeight: 800,
                  }}
                >
                  -0.18% ↓
                </span>
              </div>

              <VoSyncedReveal triggerMs={19200} sceneStartMs={sceneStartMs} direction="up">
                <div style={{ ...tileNeutral, padding: "18px 22px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div style={{ fontSize: 16, fontWeight: 700, color: "#64756D" }}>EKSPEKTASI PERMUKAAN</div>
                    <div style={{ fontSize: 24, fontWeight: 700, color: "#111815" }}>Jalur Tembus Resisten</div>
                  </div>
                  <span style={{ fontSize: 34, fontWeight: 800, color: "#0F6C3A" }}>→ $3,700?</span>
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
/* SCENE 4 (21.87s–33.47s): HEAD FAKE B! ROSE MACRO WALL (84%, 4.25%, 4.90%)  */
/* -------------------------------------------------------------------------- */
export const D12D: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const wallPop = anticipationPop(frame, 0, 4, 10, 6);
  const meterP = easeStep(frame, 130, 210, "expoOut"); // "peluang 84%" at 26700ms (~f145)
  const pctCount = Math.round(interpolate(meterP, [0, 1], [45, 84]));
  const slam = anticipationStrike(frame, 185, 5, 8, 8);

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.96, y: 16, curve: "expoOut" },
        { frame: 18, zoom: 1.0, y: 0, curve: "appleFluid" },
        { frame: 135, zoom: 1.07, rotateX: 1.2, curve: "backSoft" },
        { frame: 265, zoom: 1.11, y: 8, curve: "expoOut" },
      ]}
    >
      <div style={centeredStageStyle}>
        <DepthLayer depth={1.04} style={{ width: 936 }}>
          <div
            style={{
              ...crystalShell,
              borderColor: "rgba(220, 38, 38, 0.24)",
              padding: "28px 30px",
              opacity: wallPop.opacity,
              transform: `translateY(${wallPop.y}px) scale(${wallPop.scaleX}, ${wallPop.scaleY})`,
            }}
          >
            {/* Giant Subtle 84% Watermark inside Card Depth */}
            <div
              style={{
                position: "absolute",
                right: 28,
                top: -12,
                fontSize: 160,
                fontWeight: 800,
                color: "rgba(185, 28, 28, 0.06)",
                pointerEvents: "none",
              }}
            >
              84%
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
              <span
                style={{
                  padding: "7px 18px",
                  borderRadius: 999,
                  background: "#FAC0C5",
                  color: "#991B1B",
                  fontSize: 19,
                  fontWeight: 800,
                }}
              >
                FAKTA DI BALIK LAYAR
              </span>
              <span style={{ fontSize: 18, fontWeight: 800, color: "#B91C1C" }}>HAWKISH PRESSURE</span>
            </div>

            <div style={{ ...crystalWell, padding: "16px", display: "flex", flexDirection: "column", gap: 16 }}>
              {/* 10-Segment CME FedWatch 84% Probability Meter */}
              <VoSyncedReveal triggerMs={26040} sceneStartMs={sceneStartMs} direction="scale" curve="backSoft">
                <div style={{ ...tileRose, padding: "22px 24px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                    <div>
                      <div style={{ fontSize: 17, fontWeight: 700, color: "#991B1B" }}>CME FEDWATCH • JANUARI</div>
                      <div style={{ fontSize: 25, fontWeight: 800, color: "#111815", marginTop: 2 }}>
                        Peluang Naik +25 bps Lagi
                      </div>
                    </div>
                    <span style={{ fontSize: 48, fontWeight: 800, color: "#B91C1C", fontVariantNumeric: "tabular-nums" }}>
                      {pctCount}%
                    </span>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(10, 1fr)", gap: 8, marginTop: 14 }}>
                    {Array.from({ length: 10 }).map((_, idx) => {
                      const threshold = idx / 10;
                      const active = meterP >= threshold && idx < 9;
                      const partial = idx === 8;
                      return (
                        <div
                          key={idx}
                          style={{
                            height: 16,
                            borderRadius: 6,
                            backgroundColor: active
                              ? partial
                                ? "rgba(220, 38, 38, 0.45)"
                                : "#DC2626"
                              : "rgba(15, 23, 42, 0.09)",
                          }}
                        />
                      );
                    })}
                  </div>
                </div>
              </VoSyncedReveal>

              {/* Fed Rate 4.25% + US 10Y Yield 4.90% */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <VoSyncedReveal triggerMs={23920} sceneStartMs={sceneStartMs} direction="up">
                  <div style={{ ...tileNeutral, padding: "20px 22px" }}>
                    <div style={{ fontSize: 16, fontWeight: 700, color: "#64756D" }}>SUKU BUNGA FED</div>
                    <div style={{ fontSize: 44, fontWeight: 800, color: "#111815", margin: "4px 0" }}>4,25%</div>
                    <div style={{ fontSize: 17, fontWeight: 700, color: "#B91C1C" }}>↗ Baru Naik +25 bps</div>
                  </div>
                </VoSyncedReveal>

                <VoSyncedReveal triggerMs={30640} sceneStartMs={sceneStartMs} direction="up">
                  <div style={{ ...tileNeutral, padding: "20px 22px" }}>
                    <div style={{ fontSize: 16, fontWeight: 700, color: "#64756D" }}>US 10Y YIELD</div>
                    <div style={{ fontSize: 44, fontWeight: 800, color: "#B91C1C", margin: "4px 0" }}>4,90%</div>
                    <div style={{ fontSize: 17, fontWeight: 700, color: "#64756D" }}>Bertahan Tinggi</div>
                  </div>
                </VoSyncedReveal>
              </div>

              {/* Bottom Pressure Verdict */}
              <div
                style={{
                  ...tileNeutral,
                  padding: "16px 22px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  transform: `scale(${1 + Math.max(0, slam) * 0.025})`,
                }}
              >
                <span style={{ fontSize: 19, fontWeight: 700, color: "#2D4237" }}>DAMPAK KE EMAS</span>
                <span style={{ fontSize: 22, fontWeight: 800, color: "#B91C1C" }}>DITEKAN DARI ATAS ↓</span>
              </div>
            </div>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 5 (33.47s–49.47s): TUESDAY TRIGGER + 11 ORGANIC CANDLES LEVEL LADDER */
/* -------------------------------------------------------------------------- */
const S5_CANDLES: CandleSpec[] = [
  { x: 40, y1: 96, y2: 148, by: 108, bh: 26, bull: true },
  { x: 92, y1: 58, y2: 120, by: 72, bh: 34, bull: true },
  { x: 144, y1: 32, y2: 92, by: 54, bh: 22, bull: false },
  { x: 196, y1: 52, y2: 118, by: 64, bh: 36, bull: false },
  { x: 248, y1: 68, y2: 126, by: 82, bh: 24, bull: true },
  { x: 300, y1: 28, y2: 88, by: 50, bh: 26, bull: false },
  { x: 352, y1: 60, y2: 136, by: 70, bh: 48, bull: false },
  { x: 404, y1: 96, y2: 148, by: 108, bh: 20, bull: true },
  { x: 456, y1: 102, y2: 168, by: 114, bh: 36, bull: false },
  { x: 508, y1: 118, y2: 184, by: 134, bh: 30, bull: false },
  { x: 560, y1: 134, y2: 188, by: 146, bh: 18, bull: true },
];

export const D12E: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const topPop = anticipationPop(frame, 0, 4, 10, 6);
  const mainPop = anticipationPop(frame, 8, 4, 10, 6);
  const chartP = easeStep(frame, 20, 220, "appleFluid");
  const breakdownP = easeStep(frame, 360, 445, "expoOut");

  const r1Focus = anticipationStrike(frame, 149, 5, 8, 8); // "gagal tembus 3.700" (~38440ms)
  const supFocus = anticipationStrike(frame, 207, 5, 8, 8); // "3.644 sampai 3.650" (~40360ms)
  const tgtFocus = anticipationStrike(frame, 374, 5, 8, 8); // "3.590 sampai 3.500" (~45940ms)

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.96, y: 14, curve: "expoOut" },
        { frame: 22, zoom: 1.0, y: 0, curve: "appleFluid" },
        { frame: 205, zoom: 1.04, y: 8, curve: "appleFluid" },
        { frame: 375, zoom: 1.07, y: 16, curve: "expoOut" },
      ]}
    >
      <div style={{ ...centeredStageStyle, gap: 16 }}>
        {/* Attached Tuesday Macro Header */}
        <DepthLayer depth={0.98} style={{ width: 936 }}>
          <div
            style={{
              ...crystalShell,
              padding: "18px 26px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              opacity: topPop.opacity,
              transform: `translateY(${topPop.y}px) scale(${topPop.scaleX}, ${topPop.scaleY})`,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <span
                style={{
                  padding: "7px 16px",
                  borderRadius: 999,
                  background: "#A7E7C2",
                  color: "#0E5A31",
                  fontSize: 17,
                  fontWeight: 800,
                }}
              >
                SELASA 22 DES
              </span>
              <span style={{ fontSize: 23, fontWeight: 800, color: "#111815" }}>
                Consumer Confidence
              </span>
            </div>
            <span style={{ fontSize: 18, fontWeight: 800, color: "#B91C1C" }}>HIGH IMPACT</span>
          </div>
        </DepthLayer>

        {/* Main OHLC Decision Ladder */}
        <DepthLayer depth={1.04} style={{ width: 936 }}>
          <div
            style={{
              ...crystalShell,
              padding: "24px 28px",
              opacity: mainPop.opacity,
              transform: `translateY(${mainPop.y}px) scale(${mainPop.scaleX}, ${mainPop.scaleY})`,
            }}
          >
            <div style={{ ...crystalWell, padding: "14px 18px", marginBottom: 16 }}>
              <svg viewBox="0 0 800 280" width="100%" height="280" style={{ display: "block" }}>
                {/* Resistance $3,700 Zone */}
                <rect x="12" y="14" width="630" height="34" rx="6" fill="rgba(22,163,74,0.12)" />
                <line x1="12" y1="48" x2="642" y2="48" stroke="#16A34A" strokeDasharray="7 7" strokeWidth="2.4" />
                {/* Support $3,644 - $3,650 Zone */}
                <rect x="12" y="156" width="630" height="32" rx="6" fill="rgba(220,38,38,0.13)" />
                <line x1="12" y1="156" x2="642" y2="156" stroke="#DC2626" strokeDasharray="7 7" strokeWidth="2.4" />

                <text x="660" y="42" fontSize="22" fontWeight="800" fill="#0F6C3A">$3,700</text>
                <text x="660" y="178" fontSize="22" fontWeight="800" fill="#B91C1C">$3,644</text>
                <text x="660" y="262" fontSize="22" fontWeight="800" fill="#991B1B">$3,500</text>

                {S5_CANDLES.map((c, idx) => {
                  const thr = idx / S5_CANDLES.length;
                  const p = interpolate(chartP, [thr * 0.72, thr * 0.72 + 0.16], [0, 1], {
                    easing: easeCurve("backSoft"),
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  });
                  if (p <= 0.02) return null;
                  const col = c.bull ? "#16A34A" : "#DC2626";
                  const midY = c.by + c.bh / 2;
                  return (
                    <g
                      key={c.x}
                      transform={`translate(${c.x}, ${midY}) scale(1, ${p}) translate(${-c.x}, ${-midY})`}
                    >
                      <line x1={c.x} y1={c.y1} x2={c.x} y2={c.y2} stroke={col} strokeWidth="4.2" strokeLinecap="round" />
                      <rect x={c.x - 11} y={c.by} width="22" height={c.bh} rx="4" fill={col} />
                    </g>
                  );
                })}

                {/* Breakdown Dotted Path to $3,500 */}
                {breakdownP > 0.02 && (
                  <g opacity={breakdownP}>
                    <path
                      d="M 575 168 L 605 212 L 638 256"
                      fill="none"
                      stroke="#DC2626"
                      strokeWidth="4.5"
                      strokeDasharray="10 7"
                      strokeLinecap="round"
                    />
                    <polygon points="644,262 624,258 636,242" fill="#DC2626" />
                  </g>
                )}
              </svg>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <VoSyncedReveal triggerMs={38200} sceneStartMs={sceneStartMs} direction="up">
                <div
                  style={{
                    ...tileMint,
                    padding: "14px 22px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    transform: `scale(${1 + Math.max(0, r1Focus) * 0.025})`,
                  }}
                >
                  <span style={{ fontSize: 19, fontWeight: 700, color: "#0E5A31" }}>RESISTEN ATAS</span>
                  <span style={{ fontSize: 28, fontWeight: 800, color: "#0F6C3A" }}>$3,700</span>
                </div>
              </VoSyncedReveal>

              <VoSyncedReveal triggerMs={40100} sceneStartMs={sceneStartMs} direction="up">
                <div
                  style={{
                    ...tileRose,
                    padding: "14px 22px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    transform: `scale(${1 + Math.max(0, supFocus) * 0.03})`,
                  }}
                >
                  <span style={{ fontSize: 19, fontWeight: 700, color: "#991B1B" }}>SUPPORT KRITIS</span>
                  <span style={{ fontSize: 28, fontWeight: 800, color: "#B91C1C" }}>$3,644 – $3,650</span>
                </div>
              </VoSyncedReveal>

              <VoSyncedReveal triggerMs={45400} sceneStartMs={sceneStartMs} direction="up">
                <div
                  style={{
                    ...tileNeutral,
                    padding: "14px 22px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    transform: `scale(${1 + Math.max(0, tgtFocus) * 0.03})`,
                  }}
                >
                  <span style={{ fontSize: 19, fontWeight: 700, color: "#64756D" }}>TARGET JIKA JEBOL</span>
                  <span style={{ fontSize: 28, fontWeight: 800, color: "#B91C1C" }}>$3,590 → $3,500</span>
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
/* SCENE 6 (49.47s–54.23s): SLIM 9:19.5 TITANIUM IPHONE MOCKUP (OFFICIAL CTA) */
/* -------------------------------------------------------------------------- */
export const D12F: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const phonePop = anticipationPop(frame, 0, 4, 10, 6);
  const btnStrike = anticipationStrike(frame, 68, 4, 8, 8);
  const btnFollowed = frame >= 70;

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.96, y: 20, curve: "expoOut" },
        { frame: 22, zoom: 1.0, y: 0, curve: "appleFluid" },
        { frame: 135, zoom: 1.03, curve: "appleFluid" },
      ]}
    >
      <div style={centeredStageStyle}>
        <DepthLayer depth={1.04} style={{ display: "flex", justifyContent: "center" }}>
          {/* Slim Realistic 9:19.5 iPhone Frame (520x1060 ratio) */}
          <div
            style={{
              width: 510,
              height: 1050,
              borderRadius: 68,
              background: "linear-gradient(145deg, #1E293B 0%, #090D16 100%)",
              padding: 15,
              boxShadow:
                "0 44px 96px rgba(17, 45, 32, 0.24), inset 0 2px 4px rgba(255, 255, 255, 0.32)",
              opacity: phonePop.opacity,
              transform: `translateY(${phonePop.y}px) scale(${phonePop.scaleX}, ${phonePop.scaleY})`,
              position: "relative",
            }}
          >
            {/* Inner Wallpaper Screen */}
            <div
              style={{
                width: "100%",
                height: "100%",
                borderRadius: 54,
                background: "linear-gradient(170deg, #F8FCFA 0%, #DCF7E7 100%)",
                padding: "24px 28px 34px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                overflow: "hidden",
              }}
            >
              {/* iOS Status Bar & Slim Dynamic Island */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0 8px" }}>
                <span style={{ fontSize: 18, fontWeight: 700, color: "#111815" }}>09:41</span>
                <div style={{ width: 148, height: 28, borderRadius: 999, backgroundColor: "#090D16" }} />
                <span style={{ fontSize: 16, fontWeight: 700, color: "#111815" }}>5G</span>
              </div>

              {/* Brand Profile */}
              <div style={{ textAlign: "center", marginTop: 8 }}>
                <div style={{ ...appIconGreen, width: 92, height: 92, margin: "0 auto", borderRadius: 26 }}>
                  <span style={{ fontSize: 34, fontWeight: 800, color: "#FFFFFF" }}>D2</span>
                </div>
                <div style={{ fontSize: 30, fontWeight: 800, color: "#111815", marginTop: 14 }}>
                  Dupoin Jakarta 2
                </div>
                <div style={{ fontSize: 20, fontWeight: 700, color: "#0F6C3A", marginTop: 2 }}>
                  @dupoinjkt2 • Update Level Penting
                </div>
              </div>

              {/* Live XAU/USD Watchlist Card inside Phone */}
              <VoSyncedReveal triggerMs={51400} sceneStartMs={sceneStartMs} direction="up">
                <div style={{ ...tileNeutral, padding: "20px 22px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 18, fontWeight: 700, color: "#64756D" }}>XAU/USD</span>
                    <span style={{ fontSize: 24, fontWeight: 800, color: "#0F6C3A" }}>$3,685</span>
                  </div>
                  <svg viewBox="0 0 360 88" width="100%" height="88" style={{ margin: "10px 0" }}>
                    {[
                      { x: 24, y1: 42, y2: 74, by: 48, bh: 16, bull: true },
                      { x: 76, y1: 34, y2: 68, by: 40, bh: 18, bull: false },
                      { x: 128, y1: 22, y2: 58, by: 30, bh: 20, bull: true },
                      { x: 180, y1: 26, y2: 62, by: 34, bh: 16, bull: false },
                      { x: 232, y1: 14, y2: 52, by: 20, bh: 22, bull: true },
                      { x: 284, y1: 18, y2: 54, by: 24, bh: 16, bull: true },
                      { x: 336, y1: 22, y2: 58, by: 28, bh: 14, bull: false },
                    ].map((c) => {
                      const col = c.bull ? "#16A34A" : "#DC2626";
                      return (
                        <g key={c.x}>
                          <line x1={c.x} y1={c.y1} x2={c.x} y2={c.y2} stroke={col} strokeWidth="3.2" strokeLinecap="round" />
                          <rect x={c.x - 8} y={c.by} width="16" height={c.bh} rx="3" fill={col} />
                        </g>
                      );
                    })}
                  </svg>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 18, fontWeight: 800 }}>
                    <span style={{ color: "#0F6C3A" }}>R: $3,700</span>
                    <span style={{ color: "#B91C1C" }}>S: $3,644</span>
                  </div>
                </div>
              </VoSyncedReveal>

              {/* Follow CTA Button */}
              <div
                style={{
                  background: btnFollowed
                    ? "linear-gradient(180deg, #16A34A 0%, #0F6C3A 100%)"
                    : "linear-gradient(180deg, #1B9150 0%, #0E6937 100%)",
                  borderRadius: 22,
                  padding: "22px 24px",
                  textAlign: "center",
                  color: "#FFFFFF",
                  fontSize: 26,
                  fontWeight: 800,
                  boxShadow: "0 14px 30px rgba(14, 105, 55, 0.30)",
                  transform: `scale(${1 + Math.max(0, btnStrike) * 0.04})`,
                }}
              >
                {btnFollowed ? "Mengikuti @dupoinjkt2 ✓" : "Follow Sekarang"}
              </div>
            </div>
          </div>

          <VirtualCursor fromX={420} fromY={920} toX={265} toY={955} startFrame={22} clickFrame={66} />
        </DepthLayer>
      </div>
    </CameraRig>
  );
};
