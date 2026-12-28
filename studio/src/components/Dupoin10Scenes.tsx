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

const appIconRose: React.CSSProperties = {
  background: "linear-gradient(160deg, #E25858 0%, #B82A2A 100%)",
  borderRadius: 20,
  boxShadow:
    "0 10px 22px rgba(184, 42, 42, 0.26), inset 0 2px 3px rgba(255, 255, 255, 0.45)",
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
/* SCENE 1: WEEKLY LOSS STREAK & BEARISH SENTIMENT                            */
/* Range: 0 - 244f (hands off at 232f / 7733ms)                               */
/* -------------------------------------------------------------------------- */
export const D10A: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const shellPop = spring({
    frame: frame + 3,
    fps,
    config: STYLE_THEME.springs.snappy,
  });

  // Strict 1:1 synced drop progress ("turun 1,4 persen ke 3.653" ~30..135f)
  const dropP = easeStep(frame, 28, 136, "expoOut");
  const prevP = easeStep(frame, 10, 40, "quintOut");
  const prevPct = -0.9 * prevP;
  const curPrice = interpolate(dropP, [0, 1], [3705, 3653]);
  const curPct = -1.4 * dropP;
  // Sparkline strictly slopes downward proportional to dropP (same source of truth!)
  const streakPop = spring({
    frame: Math.max(0, frame - 178),
    fps,
    config: STYLE_THEME.springs.pop,
  });

  const sparkY2 = 22 + 34 * dropP;

  return (
    <CameraRig
      autoMotionBlur={0.85}
      keyframes={[
        { frame: 0, x: 0, y: 14, zoom: 0.98, rotateX: 2.0 },
        { frame: 80, x: 12, y: 0, zoom: 1.04, rotateX: 0 },
        { frame: 185, x: 0, y: 8, zoom: 1.09, rotateY: -1.5 },
        { frame: 244, x: 0, y: 0, zoom: 1.02, rotateY: 0 },
      ]}
    >
      <div style={stageBox}>
        <DepthLayer depth={0} style={{ width: "100%" }}>
          <div
            style={{
              ...crystalShell,
              width: "100%",
              padding: 30,
              transform: `scale(${0.95 + 0.05 * shellPop})`,
            }}
          >
            {/* Header */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 20,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <div style={{ ...appIconRose, width: 60, height: 60 }}>
                  <span style={{ color: "#FFF", fontSize: 24, fontWeight: 900 }}>Au</span>
                </div>
                <div>
                  <div style={{ fontSize: 29, fontWeight: 900, color: "#0E261A" }}>
                    XAU/USD Spot
                  </div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: "#4D6357" }}>
                    Market Brief Sesi Amerika
                  </div>
                </div>
              </div>

              <div
                style={{
                  ...tileRose,
                  padding: "8px 18px",
                  fontSize: 18,
                  fontWeight: 900,
                  color: "#B82A2A",
                  border: "2px solid #C93636",
                  transform: `scale(${1 + 0.06 * Math.sin(streakPop * Math.PI)})`,
                }}
              >
                BEARISH
              </div>
            </div>

            {/* Twin Weekly Cards */}
            <div
              style={{
                ...crystalWell,
                padding: 18,
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 16,
                marginBottom: 18,
              }}
            >
              <div style={{ ...crystalTile, padding: 20, opacity: 0.55 + 0.25 * prevP }}>
                <div style={{ fontSize: 15, fontWeight: 800, color: "#6D7A73" }}>
                  PEKAN LALU
                </div>
                <div
                  style={{
                    fontSize: 38,
                    fontWeight: 900,
                    color: "#B82A2A",
                    margin: "6px 0",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {prevPct.toFixed(2)}%
                </div>
                <div
                  style={{
                    ...tileRose,
                    display: "inline-block",
                    padding: "4px 12px",
                    fontSize: 14,
                    fontWeight: 800,
                    color: "#991B1B",
                  }}
                >
                  Tutup Merah #1
                </div>
              </div>

              <div
                style={{
                  ...tileRose,
                  padding: 20,
                  border: "2px solid #C93636",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 15, fontWeight: 800, color: "#B82A2A" }}>
                    PEKAN INI (NOW)
                  </span>
                  {/* Micro sparkline strictly bound to dropP */}
                  <svg width="68" height="36" viewBox="0 0 68 64">
                    <path
                      d={`M 4 18 L 24 22 L 44 ${(20 + 18 * dropP).toFixed(1)} L 64 ${sparkY2.toFixed(1)}`}
                      fill="none"
                      stroke="#C93636"
                      strokeWidth="5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <div
                  style={{
                    fontSize: 38,
                    fontWeight: 900,
                    color: "#B82A2A",
                    margin: "4px 0",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  ${Math.round(curPrice).toLocaleString("en-US")}
                </div>
                <div
                  style={{
                    fontSize: 17,
                    fontWeight: 900,
                    color: "#991B1B",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  ↘ {curPct.toFixed(2)}% • Merah #2
                </div>
              </div>
            </div>

            <div
              style={{
                ...crystalTile,
                padding: "16px 22px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span style={{ fontSize: 18, fontWeight: 700, color: "#4D6357" }}>
                Sentimen Pasar Resmi
              </span>
              <span style={{ fontSize: 21, fontWeight: 900, color: "#B82A2A" }}>
                TEKANAN JUAL DOMINAN ↓
              </span>
            </div>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 2: FOMC HAWKISH SPEAKERS (RAPAT 8-9 DESEMBER)                        */
/* Range: 0 - 180f (sceneStartMs = 7733 -> hands off at 398f / 13267ms)       */
/* -------------------------------------------------------------------------- */
const SPEAKERS = [
  { name: "John Williams", role: "Presiden Fed NY", tag: "HAWKISH • HIKE 2027", hawk: true },
  { name: "Alberto Musalem", role: "Presiden Fed St. Louis", tag: "HAWKISH • HIKE 2027", hawk: true },
  { name: "Beth Hammack", role: "Presiden Fed Cleveland", tag: "HAWKISH • HIKE 2027", hawk: true },
  { name: "Michelle Bowman", role: "Gubernur The Fed", tag: "MINTA WAKTU EVALUASI", hawk: false },
];

export const D10B: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const shellIn = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: STYLE_THEME.springs.snappy,
  });

  return (
    <CameraRig
      autoMotionBlur={0.85}
      keyframes={[
        { frame: 0, x: 18, y: 0, zoom: 0.96, rotateY: 2.0 },
        { frame: 48, x: 0, y: 0, zoom: 1.03, rotateY: 0 },
        { frame: 132, x: 0, y: 12, zoom: 1.08, rotateX: 1.5 },
        { frame: 180, x: 0, y: 0, zoom: 1.02, rotateX: 0 },
      ]}
    >
      <div style={stageBox}>
        <DepthLayer depth={0} style={{ width: "100%" }}>
          <div
            style={{
              ...crystalShell,
              width: "100%",
              padding: 28,
              opacity: shellIn,
              transform: `scale(${0.95 + 0.05 * shellIn})`,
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
              <div>
                <div style={{ fontSize: 27, fontWeight: 900, color: "#0E261A" }}>
                  Nada Pejabat The Fed
                </div>
                <div style={{ fontSize: 16, fontWeight: 700, color: "#4D6357" }}>
                  Sejak Pertemuan 8–9 Desember
                </div>
              </div>
              <div
                style={{
                  ...pillFrost,
                  padding: "8px 18px",
                  fontSize: 17,
                  fontWeight: 800,
                  color: "#B82A2A",
                }}
              >
                Inflasi Masih Tinggi
              </div>
            </div>

            <div
              style={{
                ...crystalWell,
                padding: 16,
                display: "flex",
                flexDirection: "column",
                gap: 12,
              }}
            >
              {SPEAKERS.map((sp, idx) => {
                const p = spring({
                  frame: Math.max(0, frame - (16 + idx * 14)),
                  fps,
                  config: STYLE_THEME.springs.pop,
                });
                return (
                  <div
                    key={sp.name}
                    style={{
                      ...(sp.hawk ? tileRose : crystalTile),
                      padding: "15px 20px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      opacity: Math.min(1, p * 1.4),
                      transform: `translateY(${(1 - p) * 16}px) scale(${0.92 + 0.08 * p})`,
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 21, fontWeight: 900, color: "#0E261A" }}>
                        {sp.name}
                      </div>
                      <div
                        style={{
                          fontSize: 14,
                          fontWeight: 700,
                          color: sp.hawk ? "#991B1B" : "#4D6357",
                        }}
                      >
                        {sp.role}
                      </div>
                    </div>
                    <span
                      style={{
                        padding: "6px 14px",
                        borderRadius: 999,
                        background: sp.hawk ? "#FAC0C5" : "#DFF6E9",
                        color: sp.hawk ? "#991B1B" : "#11713C",
                        fontSize: 15,
                        fontWeight: 900,
                      }}
                    >
                      {sp.tag}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 3: HEAD FAKE — MITOS JEDA BUNGA VS 3 VS 1 & SENTIMEN UoM 56.4        */
/* Range: 0 - 684f (sceneStartMs = 13267 -> hands off at 1070f / 35667ms)     */
/* -------------------------------------------------------------------------- */
export const D10C: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Strike + Stamp on "Salah besar." (~18,540ms = 158f)
  const strikeP = easeStep(frame, 154, 170, "expoOut");
  const stampPop = spring({
    frame: Math.max(0, frame - 160),
    fps,
    config: STYLE_THEME.springs.pop,
  });
  const stampScale = interpolate(stampPop, [0, 1], [1.9, 1.0]);

  // "Williams, Musalem, Hammack ... buka peluang naikkan bunga" (~23,700..28,700ms = 313..463f)
  const fed3CountP = easeStep(frame, 310, 395, "quintOut");
  const fedVotes = Math.round(3 * fed3CountP);

  // "sentimen konsumen AS yang baru rilis naik ke 56,4" (~30,200..33,500ms = 508..607f)
  // Strict single progress driving BOTH numeric value (55.7 -> 56.4) AND upward meter!
  const uomP = easeStep(frame, 520, 595, "expoOut");
  const uomVal = (55.7 + 0.7 * uomP).toFixed(1);
  const uomBarWidth = 58 + 30 * uomP; // rises cleanly alongside 55.7 -> 56.4!

  return (
    <CameraRig
      autoMotionBlur={0.9}
      keyframes={[
        { frame: 0, x: 0, y: 0, zoom: 1.0 },
        { frame: 155, x: 0, y: -12, zoom: 1.04 },
        { frame: 175, x: 0, y: -20, zoom: 1.12, rotateX: -2.0 },
        { frame: 365, x: -16, y: 6, zoom: 1.08, rotateY: 2.0 },
        { frame: 555, x: 16, y: 6, zoom: 1.08, rotateY: -2.0 },
        { frame: 684, x: 0, y: 0, zoom: 1.02, rotateX: 0, rotateY: 0 },
      ]}
    >
      <div style={{ ...stageBox, gap: 18 }}>
        {/* Myth Banner */}
        <DepthLayer depth={0.2} style={{ width: "100%" }}>
          <div
            style={{
              ...crystalTile,
              width: "100%",
              padding: "20px 24px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div>
              <div style={{ fontSize: 15, fontWeight: 700, color: "#7C8B83" }}>
                HARAPAN TRADER
              </div>
              <div
                style={{
                  fontSize: 24,
                  fontWeight: 800,
                  color: strikeP > 0.3 ? "#6D7A73" : "#0E261A",
                  position: "relative",
                  display: "inline-block",
                }}
              >
                Bunga Berhenti → Emas Rebound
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
                  fontSize: 19,
                  fontWeight: 900,
                  transform: `rotate(-4deg) scale(${stampScale})`,
                  opacity: Math.min(1, stampPop * 1.5),
                }}
              >
                SALAH BESAR!
              </div>
            )}
          </div>
        </DepthLayer>

        {/* Two Concrete Macro Drivers */}
        <DepthLayer depth={0} style={{ width: "100%" }}>
          <div style={{ ...crystalShell, width: "100%", padding: 28 }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 16,
                marginBottom: 18,
              }}
            >
              <div style={{ ...tileRose, padding: "22px 18px" }}>
                <div style={{ fontSize: 15, fontWeight: 800, color: "#B82A2A" }}>
                  SINYAL FED 2027
                </div>
                <div
                  style={{
                    fontSize: 40,
                    fontWeight: 900,
                    color: "#0E261A",
                    margin: "6px 0",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {fedVotes} vs 1
                </div>
                <div style={{ fontSize: 16, fontWeight: 700, color: "#991B1B" }}>
                  Opsi Naik Bunga Lagi
                </div>
              </div>

              <div style={{ ...tileMint, padding: "22px 18px" }}>
                <div style={{ fontSize: 15, fontWeight: 800, color: "#11713C" }}>
                  DATA SENTIMEN UoM AS
                </div>
                <div
                  style={{
                    fontSize: 40,
                    fontWeight: 900,
                    color: "#0E261A",
                    margin: "6px 0",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {uomVal} ↑
                </div>
                {/* Upward gauge synced 1:1 with uomVal 55.7 -> 56.4 */}
                <div
                  style={{
                    height: 8,
                    borderRadius: 999,
                    background: "rgba(14,38,26,0.10)",
                    marginBottom: 8,
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${uomBarWidth}%`,
                      height: "100%",
                      borderRadius: 999,
                      background: "linear-gradient(90deg, #3BB27B, #11713C)",
                    }}
                  />
                </div>
                <div style={{ fontSize: 15, fontWeight: 700, color: "#0E5A31" }}>
                  Naik dari 55.7 (10-Mo High)
                </div>
              </div>
            </div>

            <VoSyncedReveal triggerMs={33900} sceneStartMs={13267} durationFrames={12} distance={10}>
              <div
                style={{
                  ...crystalWell,
                  padding: "16px 22px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span style={{ fontSize: 19, fontWeight: 700, color: "#4D6357" }}>
                  Dampak ke Emas:
                </span>
                <span style={{ fontSize: 21, fontWeight: 900, color: "#B82A2A" }}>
                  Dolar Kuat → Minat Beli Lesu ↓
                </span>
              </div>
            </VoSyncedReveal>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 4 (ORDERED TO VO): CIRCULAR PCE RADAR & SPLIT PATHS (35.67s - 40.30s)*/
/* Range: 0 - 151f (sceneStartMs = 35667 -> hands off at 1209f / 40300ms)     */
/* -------------------------------------------------------------------------- */
export const D10D: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const radarRingP = easeStep(frame, 8, 56, "expoOut");
  const branchP = easeStep(frame, 48, 92, "quintOut");
  const leftPillPop =
    branchP >= 0.99
      ? spring({ frame: Math.max(0, frame - 92), fps, config: STYLE_THEME.springs.pop })
      : 0;
  const rightPillPop =
    branchP >= 0.99
      ? spring({ frame: Math.max(0, frame - 96), fps, config: STYLE_THEME.springs.pop })
      : 0;

  return (
    <CameraRig
      autoMotionBlur={0.85}
      keyframes={[
        { frame: 0, x: 0, y: 10, zoom: 0.96 },
        { frame: 65, x: 0, y: 0, zoom: 1.04 },
        { frame: 151, x: 0, y: 0, zoom: 1.02 },
      ]}
    >
      <div style={{ ...stageBox, gap: 10 }}>
        {/* Giant Circular Catalyst Ring */}
        <DepthLayer depth={0}>
          <div
            style={{
              width: 430,
              height: 430,
              borderRadius: "50%",
              background: "linear-gradient(155deg,#F7FDFA,#CBEFD9)",
              border: "3px solid #FFF",
              boxShadow:
                "0 30px 70px rgba(15,58,36,0.14), inset 0 4px 10px #FFF",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              position: "relative",
            }}
          >
            <svg width="400" height="400" viewBox="0 0 400 400" style={{ position: "absolute", transform: "rotate(-90deg)" }}>
              <circle
                cx="200"
                cy="200"
                r="175"
                fill="none"
                stroke="rgba(22,163,74,0.20)"
                strokeWidth="14"
                strokeDasharray="18 10"
              />
              <circle
                cx="200"
                cy="200"
                r="175"
                fill="none"
                stroke="#168649"
                strokeWidth="14"
                strokeDasharray={1100}
                strokeDashoffset={1100 * (1 - 0.72 * radarRingP)}
                strokeLinecap="round"
              />
            </svg>

            <div
              style={{
                ...crystalTile,
                width: 280,
                height: 280,
                borderRadius: "50%",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                padding: 16,
              }}
            >
              <div style={{ fontSize: 17, fontWeight: 800, color: "#11713C" }}>
                RABU • 23 DES
              </div>
              <div
                style={{
                  fontSize: 40,
                  fontWeight: 900,
                  color: "#0E261A",
                  lineHeight: 1.08,
                  margin: "6px 0",
                }}
              >
                INFLASI
                <br />
                PCE AS
              </div>
              <div style={{ fontSize: 15, fontWeight: 800, color: "#B82A2A" }}>
                HIGH IMPACT
              </div>
            </div>
          </div>
        </DepthLayer>

        {/* Dual Split Bezier Connector SVG strictly drawing to capsules */}
        <svg width="780" height="110" viewBox="0 0 780 110">
          <path
            d="M 390 0 C 390 55, 195 45, 195 105"
            fill="none"
            stroke="#C93636"
            strokeWidth="5"
            strokeDasharray={260}
            strokeDashoffset={260 * (1 - branchP)}
          />
          <path
            d="M 390 0 C 390 55, 585 45, 585 105"
            fill="none"
            stroke="#168649"
            strokeWidth="5"
            strokeDasharray={260}
            strokeDashoffset={260 * (1 - branchP)}
          />
        </svg>

        {/* Split Outcome Pills (Appear ONLY when bezier tip lands!) */}
        <div
          style={{
            width: "100%",
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 18,
          }}
        >
          <div
            style={{
              ...tileRose,
              padding: 22,
              textAlign: "center",
              borderRadius: 999,
              opacity: Math.min(1, leftPillPop * 1.4),
              transform: `scale(${0.7 + 0.3 * leftPillPop})`,
            }}
          >
            <div style={{ fontSize: 16, fontWeight: 800, color: "#991B1B" }}>
              Di Bawah 3,678
            </div>
            <div style={{ fontSize: 24, fontWeight: 900, color: "#B82A2A" }}>
              Uji 3,624 ↓
            </div>
          </div>

          <div
            style={{
              ...tileMint,
              padding: 22,
              textAlign: "center",
              borderRadius: 999,
              opacity: Math.min(1, rightPillPop * 1.4),
              transform: `scale(${0.7 + 0.3 * rightPillPop})`,
            }}
          >
            <div style={{ fontSize: 16, fontWeight: 800, color: "#0E5A31" }}>
              Tembus 3,690
            </div>
            <div style={{ fontSize: 24, fontWeight: 900, color: "#11713C" }}>
              Bidik 3,723 ↑
            </div>
          </div>
        </div>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 5 (ORDERED TO VO): PETA LEVEL XAU/USD (S3-R3 BRIEF, 40.30s - 56.67s)*/
/* Range: 0 - 505f (sceneStartMs = 40300 -> hands off at 1700f / 56667ms)     */
/* -------------------------------------------------------------------------- */
export const D10E: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Spoken timestamps:
  // pivot 3.678 (~41,260ms = 29f)
  // S1 3.657 (~43,940ms = 109f), S2 3.644 (~45,900ms = 168f), S3 3.624 (~48,020ms = 232f)
  // R1 3.690 (~52,080ms = 353f), R3 3.723 (~54,320ms = 421f)
  const popPP = spring({ frame: Math.max(0, frame - 24), fps, config: STYLE_THEME.springs.pop });
  const popS1 = spring({ frame: Math.max(0, frame - 104), fps, config: STYLE_THEME.springs.pop });
  const popS2 = spring({ frame: Math.max(0, frame - 164), fps, config: STYLE_THEME.springs.pop });
  const popS3 = spring({ frame: Math.max(0, frame - 228), fps, config: STYLE_THEME.springs.pop });

  const popR1 = spring({ frame: Math.max(0, frame - 348), fps, config: STYLE_THEME.springs.pop });
  const popR2 = spring({ frame: Math.max(0, frame - 380), fps, config: STYLE_THEME.springs.pop });
  const popR3 = spring({ frame: Math.max(0, frame - 414), fps, config: STYLE_THEME.springs.pop });

  return (
    <CameraRig
      autoMotionBlur={0.85}
      keyframes={[
        { frame: 0, x: 0, y: 0, zoom: 0.98 },
        { frame: 45, x: 0, y: 0, zoom: 1.04 },
        { frame: 185, x: 0, y: 24, zoom: 1.11, rotateX: 2.0 },
        { frame: 380, x: 0, y: -24, zoom: 1.11, rotateX: -2.0 },
        { frame: 505, x: 0, y: 0, zoom: 1.02, rotateX: 0 },
      ]}
    >
      <div style={stageBox}>
        <DepthLayer depth={0} style={{ width: "100%" }}>
          <div style={{ ...crystalShell, width: "100%", padding: 28 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 16,
              }}
            >
              <span style={{ fontSize: 23, fontWeight: 900, color: "#0E261A" }}>
                Support &amp; Resistance XAU/USD
              </span>
              <span
                style={{
                  ...pillFrost,
                  padding: "6px 16px",
                  fontSize: 16,
                  fontWeight: 800,
                  color: "#B82A2A",
                }}
              >
                Now: $3,653
              </span>
            </div>

            {/* Resistance Row */}
            <div style={{ fontSize: 15, fontWeight: 800, color: "#11713C", marginBottom: 8 }}>
              ZONA RESISTEN (ATAS PIVOT)
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                gap: 12,
                marginBottom: 16,
              }}
            >
              {[
                { lbl: "R1", val: "3,690", p: popR1 },
                { lbl: "R2", val: "3,711", p: popR2 },
                { lbl: "R3", val: "3,723", p: popR3 },
              ].map((item) => (
                <div
                  key={item.lbl}
                  style={{
                    ...tileMint,
                    padding: 14,
                    textAlign: "center",
                    opacity: Math.max(0.28, item.p),
                    transform: `scale(${0.92 + 0.08 * item.p})`,
                    border: item.p > 0.7 ? "2px solid #168649" : tileMint.border,
                  }}
                >
                  <div style={{ fontSize: 14, fontWeight: 800, color: "#11713C" }}>
                    {item.lbl}
                  </div>
                  <div style={{ fontSize: 26, fontWeight: 900, color: "#0E261A" }}>
                    {item.val}
                  </div>
                </div>
              ))}
            </div>

            {/* Pivot Point */}
            <div
              style={{
                ...crystalTile,
                padding: "14px 22px",
                marginBottom: 16,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                border: "2px solid rgba(14,38,26,0.22)",
                transform: `scale(${0.96 + 0.04 * popPP})`,
              }}
            >
              <span style={{ fontSize: 18, fontWeight: 900, color: "#0E261A" }}>
                PIVOT POINT (PP) — BATAS PENENTU
              </span>
              <span style={{ fontSize: 28, fontWeight: 900, color: "#0E261A" }}>
                3,678.00
              </span>
            </div>

            {/* Support Row */}
            <div style={{ fontSize: 15, fontWeight: 800, color: "#B82A2A", marginBottom: 8 }}>
              ZONA SUPPORT (WASPADA TEKANAN)
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                gap: 12,
              }}
            >
              {[
                { lbl: "S1", val: "3,657", p: popS1 },
                { lbl: "S2", val: "3,644", p: popS2 },
                { lbl: "S3", val: "3,624", p: popS3 },
              ].map((item) => (
                <div
                  key={item.lbl}
                  style={{
                    ...tileRose,
                    padding: 14,
                    textAlign: "center",
                    opacity: Math.max(0.28, item.p),
                    transform: `scale(${0.92 + 0.08 * item.p})`,
                    border: item.p > 0.7 ? "2px solid #C93636" : tileRose.border,
                  }}
                >
                  <div style={{ fontSize: 14, fontWeight: 800, color: "#B82A2A" }}>
                    {item.lbl}
                  </div>
                  <div style={{ fontSize: 26, fontWeight: 900, color: "#B82A2A" }}>
                    {item.val}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 6: PERMANENT CTA WITHOUT PFP (56.67s - 61.60s)                       */
/* Range: 0 - 164f (sceneStartMs = 56667 -> hands off at 1848f / 61600ms)     */
/* -------------------------------------------------------------------------- */
export const D10F: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardEnter = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: STYLE_THEME.springs.snappy,
  });

  // Cursor glides cleanly (18..42f) -> press dip (43..58f) -> followed flips at click midpoint (50f)
  const cursorGlide = easeStep(frame, 18, 42, "expoOut");
  const cursorX = interpolate(cursorGlide, [0, 1], [110, 0]);
  const cursorY = interpolate(cursorGlide, [0, 1], [95, 0]);
  const press =
    frame >= 42 && frame <= 58
      ? 1 - 0.14 * Math.sin(easeStep(frame, 42, 58, "backSoft") * Math.PI)
      : 1;
  const followed = frame >= 50;
  const btnPop = followed
    ? spring({ frame: frame - 50, fps, config: STYLE_THEME.springs.pop })
    : 0;

  return (
    <CameraRig
      autoMotionBlur={0.85}
      keyframes={[
        { frame: 0, x: 0, y: 12, zoom: 0.96 },
        { frame: 48, x: 0, y: 0, zoom: 1.05 },
        { frame: 164, x: 0, y: 0, zoom: 1.02 },
      ]}
    >
      <div style={stageBox}>
        <DepthLayer depth={0} style={{ width: "100%" }}>
          <div
            style={{
              ...crystalShell,
              width: "100%",
              padding: 34,
              textAlign: "center",
              opacity: cardEnter,
              transform: `scale(${0.94 + 0.06 * cardEnter})`,
            }}
          >
            {/* NO PFP / NO AVATAR — Clean Typographic Badge + Title */}
            <div
              style={{
                display: "inline-block",
                padding: "7px 20px",
                borderRadius: 999,
                background: "#DFF6E9",
                color: "#0E5A31",
                fontSize: 16,
                fontWeight: 900,
                marginBottom: 14,
              }}
            >
              @dupoinjkt2 • OFFICIAL UPDATE
            </div>

            <div style={{ fontSize: 38, fontWeight: 900, color: "#0E261A", marginBottom: 6 }}>
              Dupoin Jakarta 2
            </div>
            <div style={{ fontSize: 20, fontWeight: 700, color: "#4D6357", marginBottom: 22 }}>
              Biar selalu update level pentingnya
            </div>

            <div
              style={{
                ...crystalWell,
                padding: "14px 18px",
                marginBottom: 22,
                display: "flex",
                justifyContent: "space-around",
                fontSize: 18,
                fontWeight: 800,
              }}
            >
              <span style={{ color: "#B82A2A" }}>S2: 3,644</span>
              <span style={{ color: "#0E261A" }}>PP: 3,678</span>
              <span style={{ color: "#11713C" }}>R1: 3,690</span>
            </div>

            <div
              style={{
                ...appIconGreen,
                width: "100%",
                padding: "22px 28px",
                borderRadius: 999,
                fontSize: 27,
                fontWeight: 900,
                color: "#FFF",
                position: "relative",
                transform: `scale(${press * (1 + 0.03 * Math.sin(btnPop * Math.PI))})`,
                background: followed
                  ? "linear-gradient(160deg, #168649 0%, #0A532B 100%)"
                  : appIconGreen.background,
              }}
            >
              {followed ? "Followed • Update Aktif ✓" : "Follow Sekarang"}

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
export const D10Outro: React.FC = () => {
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
