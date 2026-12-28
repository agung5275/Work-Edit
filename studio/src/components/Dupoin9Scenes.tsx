import React from "react";
import {
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CameraRig, DepthLayer } from "./CameraRig";
import { VoSyncedReveal } from "./MotionPrimitives";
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

/* -------------------------------------------------------------------------- */
/* LUMINOUS MINT-CRYSTAL GLASS TOKENS                                         */
/* -------------------------------------------------------------------------- */
const crystalShell: React.CSSProperties = {
  background:
    "linear-gradient(148deg, rgba(247, 253, 250, 0.94) 0%, rgba(226, 247, 236, 0.88) 58%, rgba(206, 241, 222, 0.90) 100%)",
  backdropFilter: "blur(24px) saturate(165%)",
  WebkitBackdropFilter: "blur(24px) saturate(165%)",
  borderRadius: 40,
  border: "2px solid rgba(255, 255, 255, 0.95)",
  boxShadow:
    "0 34px 74px rgba(15, 58, 36, 0.12), 0 10px 26px rgba(15, 58, 36, 0.06), inset 0 3px 6px rgba(255, 255, 255, 0.98), inset 0 -6px 14px rgba(148, 220, 180, 0.34)",
  position: "relative",
  overflow: "hidden",
};

const crystalTile: React.CSSProperties = {
  background:
    "linear-gradient(165deg, rgba(255, 255, 255, 0.94) 0%, rgba(235, 249, 241, 0.86) 100%)",
  borderRadius: 26,
  border: "1.5px solid rgba(255, 255, 255, 0.96)",
  boxShadow:
    "0 10px 24px rgba(15, 58, 36, 0.06), inset 0 2px 3px rgba(255, 255, 255, 0.98), inset 0 -3px 8px rgba(176, 230, 198, 0.25)",
};

const crystalWell: React.CSSProperties = {
  background:
    "linear-gradient(180deg, rgba(244, 251, 247, 0.88) 0%, rgba(233, 246, 239, 0.82) 100%)",
  borderRadius: 28,
  border: "1.5px solid rgba(255, 255, 255, 0.88)",
  boxShadow:
    "inset 0 3px 10px rgba(15, 58, 36, 0.055), 0 2px 0 rgba(255, 255, 255, 0.95)",
};

const tileMint: React.CSSProperties = {
  background: "linear-gradient(180deg, #E8FAF0 0%, #D3F4E2 100%)",
  borderRadius: 22,
  border: "1.5px solid rgba(22, 163, 74, 0.26)",
  boxShadow:
    "0 8px 20px rgba(21, 128, 61, 0.08), inset 0 2px 2px rgba(255, 255, 255, 0.92)",
};

const tileRose: React.CSSProperties = {
  background: "linear-gradient(180deg, #FFF0F2 0%, #FDE0E3 100%)",
  borderRadius: 22,
  border: "1.5px solid rgba(220, 38, 38, 0.24)",
  boxShadow:
    "0 8px 20px rgba(185, 28, 28, 0.08), inset 0 2px 2px rgba(255, 255, 255, 0.92)",
};

const pillFrost: React.CSSProperties = {
  background:
    "linear-gradient(180deg, rgba(255, 255, 255, 0.95) 0%, rgba(228, 246, 236, 0.88) 100%)",
  borderRadius: 999,
  border: "1.5px solid rgba(255, 255, 255, 0.96)",
  boxShadow:
    "0 8px 18px rgba(15, 58, 36, 0.08), inset 0 2px 3px #FFFFFF",
};

const appIconGreen: React.CSSProperties = {
  background: "linear-gradient(160deg, #25AD62 0%, #0E6E3A 100%)",
  borderRadius: 20,
  boxShadow:
    "0 10px 22px rgba(14, 110, 58, 0.30), inset 0 2px 3px rgba(255, 255, 255, 0.52)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  flexShrink: 0,
};

const stageBox: React.CSSProperties = {
  position: "absolute",
  top: 455,
  bottom: 390,
  left: 60,
  right: 60,
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  gap: 20,
};

/* -------------------------------------------------------------------------- */
/* SCENE 1: XAU/USD CHART TERMINAL & SUPPLY WALL ($3,720 REJECTION)           */
/* Range: 0 - 212f (hands off at 200f / 6667ms)                               */
/* -------------------------------------------------------------------------- */
const S1_CANDLES = [
  { x: 55, wt: 330, wb: 372, bt: 338, bh: 26, bull: true, vol: 24 },
  { x: 115, wt: 295, wb: 345, bt: 304, bh: 32, bull: true, vol: 34 },
  { x: 175, wt: 255, wb: 312, bt: 266, bh: 38, bull: true, vol: 29 },
  { x: 235, wt: 215, wb: 275, bt: 226, bh: 38, bull: true, vol: 39 },
  { x: 295, wt: 168, wb: 235, bt: 180, bh: 44, bull: true, vol: 42 },
  { x: 355, wt: 115, wb: 188, bt: 128, bh: 50, bull: true, vol: 46 },
  { x: 415, wt: 68, wb: 165, bt: 125, bh: 30, bull: false, vol: 54 }, // Pinbar rejection at 3,720
  { x: 475, wt: 142, wb: 205, bt: 152, bh: 42, bull: false, vol: 44 },
  { x: 535, wt: 178, wb: 245, bt: 190, bh: 44, bull: false, vol: 40 },
  { x: 595, wt: 215, wb: 275, bt: 226, bh: 36, bull: false, vol: 36 },
  { x: 655, wt: 224, wb: 268, bt: 232, bh: 26, bull: false, vol: 30 },
];

export const D9A: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const shellPop = spring({
    frame: frame + 3,
    fps,
    config: STYLE_THEME.springs.snappy,
  });

  // Pinbar rejection pulse around candle 7 (trigger ~frame 88)
  const rejectRing = easeStep(frame, 88, 128, "expoOut");
  const livePriceFade = easeStep(frame, 130, 155, "quintOut");
  const livePrice = interpolate(easeStep(frame, 12, 160, "appleFluid"), [0, 1], [3613.0, 3678.4]);

  return (
    <CameraRig
      autoMotionBlur={0.85}
      keyframes={[
        { frame: 0, x: 0, y: 12, zoom: 0.98, rotateX: 2.0 },
        { frame: 65, x: -12, y: -14, zoom: 1.07, rotateX: 0 },
        { frame: 108, x: 0, y: -22, zoom: 1.12, rotateY: -1.8 },
        { frame: 172, x: 10, y: 6, zoom: 1.04, rotateY: 0 },
        { frame: 212, x: 0, y: 0, zoom: 1.02 },
      ]}
    >
      <div style={stageBox}>
        <DepthLayer depth={0} style={{ width: "100%" }}>
          <div
            style={{
              ...crystalShell,
              width: "100%",
              padding: "28px",
              transform: `scale(${0.95 + 0.05 * shellPop})`,
            }}
          >
            {/* Terminal Header */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 18,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <div style={{ ...appIconGreen, width: 58, height: 58 }}>
                  <span style={{ color: "#FFF", fontSize: 22, fontWeight: 900 }}>Au</span>
                </div>
                <div>
                  <div style={{ fontSize: 28, fontWeight: 900, color: "#0E261A" }}>
                    XAU/USD{" "}
                    <span style={{ fontSize: 18, color: "#4D6357", fontWeight: 700 }}>
                      • M15
                    </span>
                  </div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: "#4D6357" }}>
                    Spot Gold • Penutupan Jumat
                  </div>
                </div>
              </div>

              <div style={{ textAlign: "right" }}>
                <div
                  style={{
                    fontSize: 32,
                    fontWeight: 900,
                    color: frame > 90 ? "#B82A2A" : "#0E261A",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {livePrice.toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </div>
                <div
                  style={{
                    ...(frame > 90 ? tileRose : tileMint),
                    display: "inline-block",
                    padding: "3px 12px",
                    fontSize: 15,
                    fontWeight: 800,
                    color: frame > 90 ? "#B82A2A" : "#11713C",
                    borderRadius: 999,
                  }}
                >
                  {frame > 90 ? "↘ -1.12%" : "↗ +1.05%"}
                </div>
              </div>
            </div>

            {/* Recessed OHLC + Liquidity Canvas */}
            <div style={{ ...crystalWell, padding: "18px 14px 12px" }}>
              <svg width="100%" height="460" viewBox="0 0 880 460">
                <line x1="20" y1="70" x2="770" y2="70" stroke="rgba(14,38,26,0.08)" strokeDasharray="4 4" />
                <line x1="20" y1="180" x2="770" y2="180" stroke="rgba(14,38,26,0.08)" strokeDasharray="4 4" />
                <line x1="20" y1="290" x2="770" y2="290" stroke="rgba(14,38,26,0.08)" strokeDasharray="4 4" />
                <line x1="20" y1="395" x2="770" y2="395" stroke="rgba(14,38,26,0.12)" />

                {/* Resistance Supply Wall $3,720 */}
                <rect
                  x="20"
                  y="34"
                  width="750"
                  height="44"
                  rx="10"
                  fill="rgba(220,38,38,0.14)"
                  stroke="rgba(220,38,38,0.35)"
                  strokeWidth="1.5"
                />
                <text x="36" y="62" fill="#991B1B" fontSize="18" fontWeight="900">
                  SUPPLY WALL • RESISTEN $3,720
                </text>
                <rect x="778" y="38" width="96" height="36" rx="8" fill="#C93636" />
                <text x="826" y="62" textAnchor="middle" fill="#FFF" fontSize="17" fontWeight="800">
                  3,720
                </text>

                {/* Support Floor $3,613 (label placed cleanly on right half so zero candle overlap) */}
                <line
                  x1="20"
                  y1="372"
                  x2="770"
                  y2="372"
                  stroke="#168649"
                  strokeWidth="2"
                  strokeDasharray="7 5"
                />
                <text x="758" y="362" textAnchor="end" fill="#11713C" fontSize="16" fontWeight="800">
                  PANTULAN KEMARIN: $3,613
                </text>
                <text x="782" y="378" fill="#11713C" fontSize="17" fontWeight="800">
                  3,613
                </text>

                {/* 11 OHLC Candlesticks + Volume popping in sequentially */}
                {S1_CANDLES.map((c, idx) => {
                  const p = spring({
                    frame: Math.max(0, frame - (10 + idx * 11)),
                    fps,
                    config: STYLE_THEME.springs.pop,
                  });
                  if (p <= 0.01) return null;
                  const col = c.bull ? "#168649" : "#C93636";
                  return (
                    <g key={idx} opacity={Math.min(1, p * 1.4)}>
                      <rect
                        x={c.x - 11}
                        y={444 - c.vol * p}
                        width="22"
                        height={c.vol * p}
                        rx="4"
                        fill={col}
                        opacity="0.28"
                      />
                      <line
                        x1={c.x}
                        y1={c.wt}
                        x2={c.x}
                        y2={c.wb}
                        stroke={col}
                        strokeWidth="3.5"
                      />
                      <rect
                        x={c.x - 13}
                        y={c.bt + (1 - p) * (c.bh * 0.5)}
                        width="26"
                        height={c.bh * p}
                        rx="5"
                        fill={col}
                      />
                    </g>
                  );
                })}

                {/* Pinbar Rejection Pulse Ring at $3,720 */}
                {rejectRing > 0.02 && (
                  <circle
                    cx="415"
                    cy="70"
                    r={8 + 20 * rejectRing}
                    fill="none"
                    stroke="#C93636"
                    strokeWidth="3"
                    opacity={1 - rejectRing * 0.7}
                  />
                )}

                {/* Live Price Line & Tag */}
                {livePriceFade > 0.02 && (
                  <g opacity={livePriceFade}>
                    <line
                      x1="20"
                      y1="252"
                      x2="770"
                      y2="252"
                      stroke="#C93636"
                      strokeWidth="2"
                      strokeDasharray="4 4"
                    />
                    <rect x="778" y="234" width="96" height="36" rx="8" fill="#0E261A" />
                    <text
                      x="826"
                      y="258"
                      textAnchor="middle"
                      fill="#FFF"
                      fontSize="17"
                      fontWeight="800"
                    >
                      3,678
                    </text>
                  </g>
                )}
              </svg>
            </div>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 2: MACRO WIRE (BoJ 1.50% VS REALITA HARGA DXY & XAU/USD)             */
/* Range: 0 - 321f (sceneStartMs = 6667 -> hands off at 507f / 16900ms)       */
/* -------------------------------------------------------------------------- */
export const D9B: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // BoJ rate counter 1.25 -> 1.50 when VO mentions BoJ (~14,000ms = 220f)
  const bojTick = easeStep(frame, 200, 255, "expoOut");
  const bojRate = (1.25 + 0.25 * bojTick).toFixed(2);
  const wireEnter = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: STYLE_THEME.springs.snappy,
  });

  return (
    <CameraRig
      autoMotionBlur={0.85}
      keyframes={[
        { frame: 0, x: 18, y: 0, zoom: 0.96, rotateY: 2.0 },
        { frame: 48, x: 0, y: 0, zoom: 1.02, rotateY: 0 },
        { frame: 165, x: 0, y: 12, zoom: 1.06, rotateX: 1.5 },
        { frame: 255, x: 0, y: -10, zoom: 1.08, rotateX: -1.5 },
        { frame: 321, x: 0, y: 0, zoom: 1.02, rotateX: 0 },
      ]}
    >
      <div style={{ ...stageBox, gap: 16 }}>
        {/* Policy Wire Card (Tokyo) */}
        <DepthLayer depth={0} style={{ width: "100%" }}>
          <div
            style={{
              ...crystalShell,
              width: "100%",
              padding: 28,
              opacity: wireEnter,
              transform: `translateY(${(1 - wireEnter) * 20}px)`,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 18,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <svg width="56" height="56" viewBox="0 0 56 56">
                  <circle
                    cx="28"
                    cy="28"
                    r="27"
                    fill="#FFFFFF"
                    stroke="rgba(14,38,26,0.12)"
                    strokeWidth="2"
                  />
                  <circle cx="28" cy="28" r="11" fill="#DC2626" />
                </svg>
                <div>
                  <div style={{ fontSize: 25, fontWeight: 900, color: "#0E261A" }}>
                    Bank of Japan (BoJ)
                  </div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: "#4D6357" }}>
                    Keputusan Resmi • 18 Des 2026
                  </div>
                </div>
              </div>

              <div
                style={{
                  ...tileMint,
                  padding: "8px 16px",
                  fontSize: 17,
                  fontWeight: 900,
                  color: "#0E5A31",
                }}
              >
                +25 BPS
              </div>
            </div>

            <div
              style={{
                ...crystalWell,
                padding: "18px 24px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div>
                <div style={{ fontSize: 16, fontWeight: 700, color: "#4D6357" }}>
                  SUKU BUNGA NAIK
                </div>
                <div
                  style={{
                    fontSize: 44,
                    fontWeight: 900,
                    color: "#0E261A",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  1.25% <span style={{ color: "#168649" }}>→ {bojRate}%</span>
                </div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div
                  style={{
                    ...pillFrost,
                    padding: "6px 14px",
                    fontSize: 15,
                    fontWeight: 800,
                    color: "#11713C",
                    marginBottom: 6,
                  }}
                >
                  Rekor Sejak 1995
                </div>
                <div style={{ fontSize: 15, fontWeight: 700, color: "#4D6357" }}>
                  Vote Dewan: 7–2
                </div>
              </div>
            </div>
          </div>
        </DepthLayer>

        {/* Contrast Divider Pill */}
        <VoSyncedReveal triggerMs={10560} sceneStartMs={6667} durationFrames={12} distance={12}>
          <div
            style={{
              ...pillFrost,
              padding: "10px 28px",
              fontSize: 19,
              fontWeight: 900,
              color: "#0E261A",
            }}
          >
            Reaksi Market Hari Ini ↓
          </div>
        </VoSyncedReveal>

        {/* Live Market Contradiction Cards */}
        <div
          style={{
            width: "100%",
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 16,
          }}
        >
          <VoSyncedReveal triggerMs={11500} sceneStartMs={6667} durationFrames={14} direction="left">
            <div style={{ ...tileMint, padding: "22px 24px" }}>
              <div style={{ fontSize: 16, fontWeight: 800, color: "#11713C" }}>
                INDEKS DOLAR (DXY)
              </div>
              <div style={{ fontSize: 40, fontWeight: 900, color: "#0E261A", margin: "4px 0" }}>
                108.42 ↑
              </div>
              <div style={{ fontSize: 16, fontWeight: 700, color: "#0E5A31" }}>
                Malah Tetap Kuat
              </div>
            </div>
          </VoSyncedReveal>

          <VoSyncedReveal triggerMs={8680} sceneStartMs={6667} durationFrames={14} direction="right">
            <div style={{ ...tileRose, padding: "22px 24px", border: "2px solid #C93636" }}>
              <div style={{ fontSize: 16, fontWeight: 800, color: "#B82A2A" }}>
                EMAS (XAU/USD)
              </div>
              <div style={{ fontSize: 40, fontWeight: 900, color: "#B82A2A", margin: "4px 0" }}>
                $3,678 ↓
              </div>
              <div style={{ fontSize: 16, fontWeight: 700, color: "#991B1B" }}>
                Ke-reject $3,720
              </div>
            </div>
          </VoSyncedReveal>
        </div>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 3: HEAD FAKE — PRICED IN STAMP + SPEEDOMETER 4.95% & FEDWATCH >80%  */
/* Range: 0 - 641f (sceneStartMs = 16900 -> hands off at 1136f / 37867ms)     */
/* -------------------------------------------------------------------------- */
export const D9C: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Strike + Stamp on "Salah besar!" (25,180ms = 248f)
  const strikeP = easeStep(frame, 245, 260, "expoOut");
  const stampPop = spring({
    frame: Math.max(0, frame - 250),
    fps,
    config: STYLE_THEME.springs.pop,
  });
  const stampScale = interpolate(stampPop, [0, 1], [1.9, 1.0]);

  // Speedometer needle sweep to 4.95% ("4,95%" ~31,700ms = 444f)
  const yieldP = easeStep(frame, 360, 444, "expoOut");
  const needleAngleDeg = interpolate(yieldP, [0, 1], [-160, -25]); // left -> hot right
  const yieldNum = (3.85 + 1.1 * yieldP).toFixed(2);
  const rad = (needleAngleDeg * Math.PI) / 180;
  const nx = 120 + 78 * Math.cos(rad);
  const ny = 120 + 78 * Math.sin(rad);

  // FedWatch ring >80% ("di atas 80%" ~36,940ms = 601f -> fill 500..595)
  const fedP = easeStep(frame, 485, 585, "quintOut");
  const fedPct = Math.round(83 * fedP);
  const ringCirc = 2 * Math.PI * 56; // 351.86

  return (
    <CameraRig
      autoMotionBlur={0.9}
      keyframes={[
        { frame: 0, x: 0, y: 0, zoom: 1.0 },
        { frame: 245, x: 0, y: -12, zoom: 1.04 },
        { frame: 262, x: 0, y: -22, zoom: 1.12, rotateX: -2.0 },
        { frame: 410, x: -16, y: 8, zoom: 1.08, rotateY: 2.0 },
        { frame: 550, x: 16, y: 8, zoom: 1.08, rotateY: -2.0 },
        { frame: 641, x: 0, y: 0, zoom: 1.02, rotateX: 0, rotateY: 0 },
      ]}
    >
      <div style={{ ...stageBox, gap: 18 }}>
        {/* Struck Myth Banner + PRICED IN Stamp */}
        <DepthLayer depth={0.2} style={{ width: "100%" }}>
          <div
            style={{
              ...crystalTile,
              width: "100%",
              padding: "18px 24px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div>
              <div style={{ fontSize: 15, fontWeight: 700, color: "#7C8B83" }}>
                ASUMSI TRADER
              </div>
              <div
                style={{
                  fontSize: 25,
                  fontWeight: 800,
                  color: strikeP > 0.3 ? "#6D7A73" : "#0E261A",
                  position: "relative",
                  display: "inline-block",
                }}
              >
                BoJ 1.5% → Emas $3,750
                {strikeP > 0.02 && (
                  <div
                    style={{
                      position: "absolute",
                      left: 0,
                      right: 0,
                      top: "52%",
                      height: 3.5,
                      background: "#C93636",
                      transformOrigin: "left center",
                      transform: `scaleX(${strikeP})`,
                    }}
                  />
                )}
              </div>
            </div>

            {stampPop > 0.02 && (
              <div
                style={{
                  padding: "8px 18px",
                  borderRadius: 12,
                  background: "#FDE0E3",
                  border: "2.5px solid #C93636",
                  color: "#B82A2A",
                  fontSize: 20,
                  fontWeight: 900,
                  transform: `rotate(-4deg) scale(${stampScale})`,
                  opacity: Math.min(1, stampPop * 1.5),
                }}
              >
                SUDAH PRICED IN
              </div>
            )}
          </div>
        </DepthLayer>

        {/* Dual Macro Instrument Dashboard */}
        <DepthLayer depth={0} style={{ width: "100%" }}>
          <div style={{ ...crystalShell, width: "100%", padding: 26 }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 18,
                marginBottom: 18,
              }}
            >
              {/* Left: Speedometer Gauge US 10Y 4.95% */}
              <div style={{ ...crystalTile, padding: "22px 16px", textAlign: "center" }}>
                <div style={{ fontSize: 16, fontWeight: 800, color: "#4D6357", marginBottom: 8 }}>
                  US 10Y TREASURY YIELD
                </div>
                <svg width="240" height="140" viewBox="0 0 240 140" style={{ margin: "0 auto" }}>
                  <path
                    d="M 28 120 A 92 92 0 0 1 212 120"
                    fill="none"
                    stroke="rgba(14,38,26,0.10)"
                    strokeWidth="22"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 28 120 A 92 92 0 0 1 200 72"
                    fill="none"
                    stroke="#C93636"
                    strokeWidth="22"
                    strokeLinecap="round"
                    strokeDasharray={260}
                    strokeDashoffset={260 * (1 - yieldP)}
                  />
                  <line
                    x1="120"
                    y1="120"
                    x2={nx}
                    y2={ny}
                    stroke="#0E261A"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                  <circle cx="120" cy="120" r="10" fill="#0E261A" />
                </svg>
                <div
                  style={{
                    fontSize: 44,
                    fontWeight: 900,
                    color: "#B82A2A",
                    marginTop: -6,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {yieldNum}%
                </div>
                <div style={{ fontSize: 15, fontWeight: 700, color: "#4D6357" }}>
                  Nyaris 5.00% (Panas)
                </div>
              </div>

              {/* Right: FedWatch Ring >80% */}
              <div style={{ ...crystalTile, padding: "22px 16px", textAlign: "center" }}>
                <div style={{ fontSize: 16, fontWeight: 800, color: "#4D6357", marginBottom: 8 }}>
                  PELUANG FED JANUARI
                </div>
                <div
                  style={{
                    position: "relative",
                    width: 146,
                    height: 146,
                    margin: "0 auto",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <svg
                    width="146"
                    height="146"
                    viewBox="0 0 146 146"
                    style={{ transform: "rotate(-90deg)" }}
                  >
                    <circle
                      cx="73"
                      cy="73"
                      r="56"
                      fill="none"
                      stroke="rgba(14,38,26,0.10)"
                      strokeWidth="18"
                    />
                    <circle
                      cx="73"
                      cy="73"
                      r="56"
                      fill="none"
                      stroke="#168649"
                      strokeWidth="18"
                      strokeDasharray={ringCirc}
                      strokeDashoffset={ringCirc * (1 - 0.83 * fedP)}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div
                    style={{
                      position: "absolute",
                      fontSize: 32,
                      fontWeight: 900,
                      color: "#0E261A",
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {fedP > 0.85 ? ">80%" : `${fedPct}%`}
                  </div>
                </div>
                <div style={{ fontSize: 17, fontWeight: 800, color: "#0E5A31", marginTop: 8 }}>
                  Tahan Suku Bunga Tinggi
                </div>
              </div>
            </div>

            <VoSyncedReveal triggerMs={36500} sceneStartMs={16900} durationFrames={12} distance={10}>
              <div
                style={{
                  ...tileMint,
                  padding: "14px 22px",
                  textAlign: "center",
                  fontSize: 21,
                  fontWeight: 900,
                  color: "#0E5A31",
                }}
              >
                Hasilnya: Dolar AS Tetap Perkasa ↑
              </div>
            </VoSyncedReveal>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 4: CATALYST SPOTLIGHT — US PCE 23 DESEMBER                           */
/* Range: 0 - 123f (sceneStartMs = 37867 -> hands off at 1247f / 41567ms)     */
/* -------------------------------------------------------------------------- */
export const D9D: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const dateFlip = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: STYLE_THEME.springs.pop,
  });

  return (
    <CameraRig
      autoMotionBlur={0.85}
      keyframes={[
        { frame: 0, x: -16, y: 0, zoom: 0.96, rotateY: -2.0 },
        { frame: 44, x: 0, y: 0, zoom: 1.04, rotateY: 0 },
        { frame: 123, x: 0, y: 0, zoom: 1.02 },
      ]}
    >
      <div style={stageBox}>
        <DepthLayer depth={0} style={{ width: "100%" }}>
          <div style={{ ...crystalShell, width: "100%", padding: 30 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 20,
                marginBottom: 22,
              }}
            >
              <div
                style={{
                  ...appIconGreen,
                  width: 110,
                  height: 110,
                  flexDirection: "column",
                  transform: `perspective(600px) rotateX(${(1 - dateFlip) * 75}deg) scale(${0.85 + 0.15 * dateFlip})`,
                }}
              >
                <span style={{ fontSize: 18, fontWeight: 800, color: "#D3F4E2" }}>RABU</span>
                <span style={{ fontSize: 48, fontWeight: 900, color: "#FFF", lineHeight: 1 }}>
                  23
                </span>
                <span style={{ fontSize: 15, fontWeight: 800, color: "#D3F4E2" }}>DES</span>
              </div>

              <div style={{ flex: 1 }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    marginBottom: 6,
                  }}
                >
                  <span
                    style={{
                      padding: "4px 12px",
                      borderRadius: 999,
                      background: "#FDE0E3",
                      color: "#B82A2A",
                      fontSize: 14,
                      fontWeight: 900,
                    }}
                  >
                    HIGH IMPACT • AS
                  </span>
                  <span style={{ fontSize: 15, fontWeight: 700, color: "#4D6357" }}>
                    20:30 WIB
                  </span>
                </div>
                <div style={{ fontSize: 32, fontWeight: 900, color: "#0E261A", lineHeight: 1.15 }}>
                  US PCE Inflation
                </div>
                <div style={{ fontSize: 17, fontWeight: 600, color: "#4D6357", marginTop: 4 }}>
                  Patokan Inflasi Utama The Fed
                </div>
              </div>
            </div>

            <div
              style={{
                ...crystalWell,
                padding: 18,
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 14,
              }}
            >
              <VoSyncedReveal triggerMs={39000} sceneStartMs={37867} durationFrames={12} direction="left">
                <div style={{ ...tileRose, padding: 18 }}>
                  <div style={{ fontSize: 16, fontWeight: 800, color: "#B82A2A" }}>
                    PCE PANAS ↑
                  </div>
                  <div style={{ fontSize: 21, fontWeight: 900, color: "#0E261A", marginTop: 6 }}>
                    Dolar Menguat → Emas Tertekan
                  </div>
                </div>
              </VoSyncedReveal>

              <VoSyncedReveal triggerMs={39600} sceneStartMs={37867} durationFrames={12} direction="right">
                <div style={{ ...tileMint, padding: 18 }}>
                  <div style={{ fontSize: 16, fontWeight: 800, color: "#11713C" }}>
                    PCE DINGIN ↓
                  </div>
                  <div style={{ fontSize: 21, fontWeight: 900, color: "#0E261A", marginTop: 6 }}>
                    Dolar Mereda → Emas Mantul
                  </div>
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
/* SCENE 5: VERTICAL PRICE RULER & DECISION TREE ($3,720 vs $3,643 -> $3,613) */
/* Range: 0 - 292f (sceneStartMs = 41567 -> hands off at 1525f / 50833ms)     */
/* -------------------------------------------------------------------------- */
export const D9E: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Line drop from 3,678 -> 3,643 ("waspadai support 3.643" ~44,280ms = 81f)
  const dropToSupport = easeStep(frame, 80, 140, "quintOut");
  // Arrow down to 3,613 ("Kalau jebol, siap-siap balik uji 3.613" ~47,060ms = 165f)
  const dropToTarget = easeStep(frame, 165, 225, "expoOut");
  const supportPop = spring({
    frame: Math.max(0, frame - 82),
    fps,
    config: STYLE_THEME.springs.pop,
  });
  const targetPop = spring({
    frame: Math.max(0, frame - 170),
    fps,
    config: STYLE_THEME.springs.pop,
  });

  return (
    <CameraRig
      autoMotionBlur={0.85}
      keyframes={[
        { frame: 0, x: 0, y: -16, zoom: 0.98, rotateX: -2.0 },
        { frame: 80, x: 0, y: 0, zoom: 1.04, rotateX: 0 },
        { frame: 180, x: 0, y: 24, zoom: 1.12, rotateX: 2.0 },
        { frame: 292, x: 0, y: 0, zoom: 1.02, rotateX: 0 },
      ]}
    >
      <div style={stageBox}>
        <DepthLayer depth={0} style={{ width: "100%" }}>
          <div style={{ ...crystalShell, width: "100%", padding: 28 }}>
            <svg width="100%" height="520" viewBox="0 0 880 520">
              {/* Vertical Price Ruler Spine */}
              <line
                x1="95"
                y1="40"
                x2="95"
                y2="480"
                stroke="rgba(14,38,26,0.18)"
                strokeWidth="5"
                strokeLinecap="round"
              />

              {/* Level 1: $3,720 Blocked */}
              <circle cx="95" cy="70" r="14" fill="#A6E4BF" stroke="#168649" strokeWidth="4" />
              <text x="58" y="77" textAnchor="end" fill="#4D6357" fontSize="22" fontWeight="800">
                3,720
              </text>
              <rect
                x="135"
                y="34"
                width="710"
                height="72"
                rx="20"
                fill="#EFFAF3"
                stroke="rgba(22,163,74,0.28)"
                strokeWidth="2"
              />
              <text x="165" y="78" fill="#11713C" fontSize="23" fontWeight="800">
                Belum Tembus $3,720 → Upside Tertahan
              </text>

              {/* Level 2: Active Price $3,678 */}
              <circle cx="95" cy="195" r="16" fill="#0E261A" stroke="#FFF" strokeWidth="4" />
              <rect
                x="135"
                y="156"
                width="390"
                height="76"
                rx="38"
                fill="#FFFFFF"
                stroke="rgba(14,38,26,0.15)"
                strokeWidth="2"
              />
              <text x="330" y="203" textAnchor="middle" fill="#0E261A" fontSize="25" fontWeight="900">
                POSISI SAAT INI: $3,678
              </text>

              {/* Downward Decision Path 3,678 -> 3,643 */}
              <line
                x1="95"
                y1="215"
                x2="95"
                y2={215 + 100 * dropToSupport}
                stroke="#C93636"
                strokeWidth="5"
                strokeDasharray="8 6"
              />

              {/* Level 3: Critical Support $3,643 */}
              <g opacity={Math.max(0.25, supportPop)}>
                <circle cx="95" cy="325" r="16" fill="#C93636" stroke="#FFF" strokeWidth="4" />
                <text x="58" y="332" textAnchor="end" fill="#B82A2A" fontSize="22" fontWeight="900">
                  3,643
                </text>
                <rect
                  x="135"
                  y="284"
                  width="710"
                  height="82"
                  rx="22"
                  fill="#FFF0F2"
                  stroke="#C93636"
                  strokeWidth="2.5"
                />
                <text x="165" y="320" fill="#B82A2A" fontSize="18" fontWeight="800">
                  SUPPORT KRUSIAL (PANTAU)
                </text>
                <text x="165" y="350" fill="#991B1B" fontSize="25" fontWeight="900">
                  Kalau Jebol $3,643 ↓
                </text>
              </g>

              {/* Arrow down to $3,613 */}
              {dropToTarget > 0.02 && (
                <line
                  x1="480"
                  y1="370"
                  x2="480"
                  y2={370 + 45 * dropToTarget}
                  stroke="#C93636"
                  strokeWidth="5"
                  strokeDasharray="6 6"
                />
              )}

              {/* Level 4: Target $3,613 */}
              <g opacity={Math.max(0.2, targetPop)}>
                <circle cx="95" cy="452" r="14" fill="#FDE0E3" stroke="#C93636" strokeWidth="4" />
                <text x="58" y="459" textAnchor="end" fill="#B82A2A" fontSize="22" fontWeight="800">
                  3,613
                </text>
                <rect
                  x="135"
                  y="416"
                  width="710"
                  height="72"
                  rx="20"
                  fill="#FDE0E3"
                  stroke="rgba(220,38,38,0.35)"
                  strokeWidth="2"
                />
                <text x="165" y="460" fill="#B82A2A" fontSize="24" fontWeight="900">
                  Target Lanjutan: Balik Uji Area $3,613
                </text>
              </g>
            </svg>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 6: PERMANENT DUPOIN JAKARTA 2 CTA ACCOUNT CARD                       */
/* Range: 0 - 169f (sceneStartMs = 50833 -> hands off at 1678f / 55933ms)     */
/* -------------------------------------------------------------------------- */
export const D9F: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardEnter = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: STYLE_THEME.springs.snappy,
  });

  // Cursor flies in cleanly (20..44f) -> press dip on Follow button (45..58f)
  const cursorGlide = easeStep(frame, 18, 44, "expoOut");
  const cursorX = interpolate(cursorGlide, [0, 1], [110, 0]);
  const cursorY = interpolate(cursorGlide, [0, 1], [95, 0]);
  const press =
    frame >= 44 && frame <= 62
      ? 1 - 0.14 * Math.sin(easeStep(frame, 44, 62, "backSoft") * Math.PI)
      : 1;
  const followed = frame >= 52;
  const btnPop = followed
    ? spring({ frame: frame - 52, fps, config: STYLE_THEME.springs.pop })
    : 0;

  return (
    <CameraRig
      autoMotionBlur={0.85}
      keyframes={[
        { frame: 0, x: 0, y: 12, zoom: 0.96 },
        { frame: 48, x: 0, y: 0, zoom: 1.05 },
        { frame: 169, x: 0, y: 0, zoom: 1.02 },
      ]}
    >
      <div style={stageBox}>
        <DepthLayer depth={0} style={{ width: "100%" }}>
          <div
            style={{
              ...crystalShell,
              width: "100%",
              padding: 34,
              opacity: cardEnter,
              transform: `scale(${0.94 + 0.06 * cardEnter})`,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 20,
                marginBottom: 24,
              }}
            >
              <div
                style={{
                  width: 86,
                  height: 86,
                  borderRadius: "50%",
                  background: "#0284C7",
                  padding: 8,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 10px 24px rgba(2,132,199,0.28)",
                }}
              >
                <Img
                  src={staticFile("brands/dupoin/logo.png")}
                  style={{ width: 70, height: 70, objectFit: "contain", borderRadius: "50%" }}
                />
              </div>
              <div>
                <div style={{ fontSize: 32, fontWeight: 900, color: "#0E261A" }}>
                  Dupoin Jakarta 2
                </div>
                <div style={{ fontSize: 19, fontWeight: 700, color: "#11713C" }}>
                  @dupoinjkt2 • Update Level Penting
                </div>
              </div>
            </div>

            <div
              style={{
                ...crystalWell,
                padding: "18px 22px",
                marginBottom: 22,
                fontSize: 21,
                fontWeight: 700,
                color: "#4D6357",
                textAlign: "center",
              }}
            >
              Biar selalu update level pentingnya setiap hari
            </div>

            <div
              style={{
                ...appIconGreen,
                width: "100%",
                padding: "22px 28px",
                borderRadius: 999,
                fontSize: 28,
                fontWeight: 900,
                color: "#FFF",
                position: "relative",
                transform: `scale(${press * (1 + 0.03 * Math.sin(btnPop * Math.PI))})`,
                background: followed
                  ? "linear-gradient(160deg, #168649 0%, #0A532B 100%)"
                  : appIconGreen.background,
              }}
            >
              {followed ? "Followed • Level Update Aktif ✓" : "Follow Sekarang"}

              {cursorGlide > 0.02 && (
                <svg
                  width="56"
                  height="56"
                  viewBox="0 0 24 24"
                  style={{
                    position: "absolute",
                    right: 44,
                    bottom: -24,
                    transform: `translate(${cursorX}px, ${cursorY}px) scale(${press})`,
                    opacity: cursorGlide,
                    filter: "drop-shadow(0 8px 14px rgba(0,0,0,0.24))",
                    pointerEvents: "none",
                  }}
                >
                  <path
                    d="M5 3l14 9-6 2-3 6z"
                    fill="#FFFFFF"
                    stroke="#0E261A"
                    strokeWidth="1.8"
                  />
                </svg>
              )}
            </div>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* OUTRO: OFFICIAL FULL-BLEED DUPOIN LOGO FADE-IN (50f, 0% -> 100%)           */
/* -------------------------------------------------------------------------- */
export const D9Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const logoOpacity = easeStep(frame, 0, 22, "appleFluid");

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        background: "#0284C7",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
      }}
    >
      <Img
        src={staticFile("brands/dupoin/logo.png")}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          opacity: logoOpacity,
        }}
      />
    </div>
  );
};
