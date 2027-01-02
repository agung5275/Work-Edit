import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import {
  AlertTriangle,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  Clock,
  Flame,
  Landmark,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { CameraParallaxBackdrop, CameraRig, DepthLayer } from "./CameraRig";
import {
  graphStagger,
  momentumStep,
  springStep,
  VirtualCursor,
  VoSyncedReveal,
} from "./MotionPrimitives";
import { STYLE_THEME } from "../theme";

const crystalShell: React.CSSProperties = {
  background:
    "linear-gradient(148deg, rgba(255, 255, 255, 0.97) 0%, rgba(235, 251, 242, 0.95) 60%, rgba(220, 247, 232, 0.95) 100%)",
  backdropFilter: "blur(24px) saturate(155%)",
  WebkitBackdropFilter: "blur(24px) saturate(155%)",
  borderRadius: 34,
  border: "2px solid rgba(255, 255, 255, 0.98)",
  boxShadow:
    "0 28px 64px rgba(17, 45, 32, 0.10), 0 8px 20px rgba(17, 45, 32, 0.05), inset 0 3px 5px #FFFFFF",
  position: "relative",
  overflow: "hidden",
};

const crystalWell: React.CSSProperties = {
  background: "rgba(229, 243, 235, 0.72)",
  borderRadius: 24,
  border: "1.5px solid rgba(255, 255, 255, 0.92)",
  boxShadow: "inset 0 2px 9px rgba(17, 45, 32, 0.06), 0 2px 0 rgba(255, 255, 255, 0.92)",
  overflow: "hidden",
};

const tileNeutral: React.CSSProperties = {
  background: "linear-gradient(180deg, #FFFFFF 0%, #F7FBF9 100%)",
  borderRadius: 24,
  border: "1.5px solid rgba(17, 45, 32, 0.07)",
  boxShadow: "0 14px 32px rgba(17, 45, 32, 0.07), inset 0 2px 2px #FFFFFF",
};

const tileMint: React.CSSProperties = {
  background: "linear-gradient(180deg, #EEFCF3 0%, #DCFCE7 100%)",
  borderRadius: 24,
  border: "1.5px solid rgba(34, 197, 94, 0.30)",
  boxShadow: "0 16px 34px rgba(15, 108, 58, 0.09), inset 0 2px 2px rgba(255, 255, 255, 0.95)",
};

const tileRose: React.CSSProperties = {
  background: "linear-gradient(180deg, #FFF2F3 0%, #FFE4E6 100%)",
  borderRadius: 24,
  border: "1.5px solid rgba(239, 68, 68, 0.28)",
  boxShadow: "0 16px 34px rgba(220, 38, 38, 0.09), inset 0 2px 2px rgba(255, 255, 255, 0.95)",
};

type Candle = { o: number; h: number; l: number; c: number };

// S1: Organic CLOSE -> GAP -> OPEN Senin swing (15 candles + gap zone)
const S1_PRE_CANDLES: Candle[] = [
  { o: 45, h: 52, l: 41, c: 49 },
  { o: 49, h: 54, l: 44, c: 46 },
  { o: 46, h: 57, l: 45, c: 54 },
  { o: 54, h: 59, l: 48, c: 51 },
  { o: 51, h: 53, l: 42, c: 44 },
  { o: 44, h: 51, l: 40, c: 48 },
  { o: 48, h: 55, l: 46, c: 52 },
  { o: 52, h: 54, l: 43, c: 47 },
  { o: 47, h: 52, l: 44, c: 50 },
];

const S1_POST_CANDLES: Candle[] = [
  { o: 32, h: 36, l: 19, c: 24 },
  { o: 24, h: 34, l: 21, c: 31 },
  { o: 31, h: 39, l: 28, c: 36 },
  { o: 36, h: 38, l: 26, c: 29 },
  { o: 29, h: 42, l: 27, c: 38 },
  { o: 38, h: 45, l: 35, c: 41 },
];

// S3: 16-candle organic non-linear rally with pullback, doji, & breakout
const S3_CANDLES: Candle[] = [
  { o: 22, h: 30, l: 18, c: 27 },
  { o: 27, h: 35, l: 24, c: 32 },
  { o: 32, h: 34, l: 25, c: 28 },
  { o: 28, h: 31, l: 23, c: 26 },
  { o: 26, h: 39, l: 25, c: 36 },
  { o: 36, h: 44, l: 33, c: 41 },
  { o: 41, h: 45, l: 38, c: 42 },
  { o: 42, h: 43, l: 34, c: 36 },
  { o: 36, h: 49, l: 35, c: 46 },
  { o: 46, h: 58, l: 44, c: 55 },
  { o: 55, h: 61, l: 50, c: 52 },
  { o: 52, h: 55, l: 46, c: 49 },
  { o: 49, h: 64, l: 48, c: 61 },
  { o: 61, h: 72, l: 58, c: 69 },
  { o: 69, h: 74, l: 64, c: 67 },
  { o: 67, h: 86, l: 66, c: 82 },
];

// S8: Mini 10-candle chart inside iPhone
const S8_CANDLES: Candle[] = [
  { o: 56, h: 61, l: 51, c: 54 },
  { o: 54, h: 57, l: 46, c: 48 },
  { o: 48, h: 52, l: 43, c: 50 },
  { o: 50, h: 53, l: 40, c: 42 },
  { o: 42, h: 46, l: 35, c: 38 },
  { o: 38, h: 44, l: 34, c: 41 },
  { o: 41, h: 43, l: 29, c: 32 },
  { o: 32, h: 39, l: 28, c: 37 },
  { o: 37, h: 45, l: 35, c: 43 },
  { o: 43, h: 51, l: 40, c: 48 },
];

function renderCandleList(
  candles: Candle[],
  startX: number,
  stepX: number,
  bodyW: number,
  plotTop: number,
  plotH: number,
  frame: number,
  fps: number,
  startFrame: number,
  durationFrames: number,
  pulseLast = false,
) {
  const yOf = (v: number) => plotTop + plotH - (v / 100) * plotH;
  return candles.map((c, idx) => {
    const p = graphStagger(frame, startFrame, durationFrames, idx, candles.length, fps, "snapInOut");
    if (p <= 0.005) return null;
    const isUp = c.c >= c.o;
    const color = isUp ? "#15803D" : "#DC2626";
    const fill = isUp ? "#22C55E" : "#EF4444";
    const cx = startX + idx * stepX;
    const yHigh = yOf(c.h);
    const yLow = yOf(c.l);
    const yTop = yOf(Math.max(c.o, c.c));
    const yBot = yOf(Math.min(c.o, c.c));
    const midY = (yTop + yBot) / 2;
    const animH = Math.max(2.5, (yBot - yTop) * p);
    const animY = midY - animH / 2;
    const animHigh = midY - (midY - yHigh) * p;
    const animLow = midY + (yLow - midY) * p;

    return (
      <g key={idx} opacity={Math.min(1, p * 1.4)}>
        <line
          x1={cx}
          y1={animHigh}
          x2={cx}
          y2={animLow}
          stroke={color}
          strokeWidth={1.6}
          strokeLinecap="round"
        />
        <rect
          x={cx - bodyW / 2}
          y={animY}
          width={bodyW}
          height={animH}
          rx={1.5}
          fill={fill}
          stroke={color}
          strokeWidth={0.8}
        />
        {pulseLast && idx === candles.length - 1 && p > 0.9 && (
          <circle
            cx={cx}
            cy={yOf(c.c)}
            r={3.5 + Math.sin(frame * 0.25) * 1.5}
            fill="none"
            stroke={color}
            strokeWidth={1.2}
            opacity={0.7}
          />
        )}
      </g>
    );
  });
}

/* =========================================================================
 * SCENE 1 (0ms – 9467ms): Hero 1 JAN 2027 • LIBUR + Edge-to-Edge Gap Chart
 * ========================================================================= */
export const B2D05A: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const gapFlash = springStep(frame, 208, fps, STYLE_THEME.springs.snappy);
  const gapBadgeP = momentumStep(frame, 208, 222, "whipInOut");
  const openTagP = springStep(frame, 246, fps, STYLE_THEME.springs.pop);

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.98, y: 10, curve: "snapInOut" },
        { frame: 140, zoom: 1.02, y: 0, curve: "snapInOut" },
        { frame: 284, zoom: 1.05, y: -6, curve: "snapInOut" },
      ]}
      drift={0}
      autoMotionBlur={0}
    >
      <CameraParallaxBackdrop />
      <div
        style={{
          position: "absolute",
          top: 410,
          bottom: 390,
          left: 84,
          right: 84,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 24,
        }}
      >
        <DepthLayer depth={0.25}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 10,
                padding: "10px 22px",
                borderRadius: 999,
                background: "rgba(220, 252, 231, 0.92)",
                border: "1.5px solid rgba(34, 197, 94, 0.35)",
                color: "#0E5A31",
                fontWeight: 800,
                fontSize: 22,
                letterSpacing: "0.06em",
              }}
            >
              <Calendar size={22} />
              JUMAT • 1 JAN 2027 • BURSA LIBUR
            </div>
            <div
              style={{
                fontSize: 64,
                fontWeight: 900,
                color: STYLE_THEME.colors.primaryText,
                letterSpacing: "-0.03em",
                lineHeight: 1.05,
                textAlign: "center",
              }}
            >
              AWAS LOMPATAN GAP
            </div>
          </div>
        </DepthLayer>

        <DepthLayer depth={0.55}>
          <VoSyncedReveal triggerMs={2800} sceneStartMs={0} direction="up" distance={34}>
            <div style={{ ...crystalShell, padding: 26 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 16,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 14,
                      background: "linear-gradient(135deg, #16A34A, #0E5A31)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#FFF",
                    }}
                  >
                    <TrendingDown size={24} />
                  </div>
                  <div>
                    <div style={{ fontSize: 24, fontWeight: 800, color: "#111815" }}>
                      POSISI TERBUKA WEEKEND
                    </div>
                    <div style={{ fontSize: 18, fontWeight: 600, color: "#52635A" }}>
                      31 Des Close → 4 Jan Open
                    </div>
                  </div>
                </div>
                <div
                  style={{
                    padding: "8px 16px",
                    borderRadius: 999,
                    background: "#FEE2E2",
                    border: "1.5px solid rgba(220,38,38,0.3)",
                    color: "#B91C1C",
                    fontSize: 18,
                    fontWeight: 800,
                    transform: `scale(${0.92 + gapFlash * 0.08})`,
                  }}
                >
                  RISIKO GAP
                </div>
              </div>

              <div style={{ ...crystalWell, padding: "14px 12px" }}>
                <svg viewBox="0 0 210 108" style={{ width: "100%", height: 340, display: "block" }}>
                  {[22, 46, 70, 92].map((gy) => (
                    <line
                      key={gy}
                      x1={2}
                      y1={gy}
                      x2={208}
                      y2={gy}
                      stroke="rgba(17,45,32,0.08)"
                      strokeWidth={0.7}
                      strokeDasharray="3 3"
                    />
                  ))}
                  <rect
                    x={95}
                    y={10}
                    width={38}
                    height={88}
                    rx={4}
                    fill={`rgba(239, 68, 68, ${(0.12 * gapBadgeP).toFixed(3)})`}
                    stroke="rgba(220, 38, 38, 0.35)"
                    strokeWidth={0.9}
                    strokeDasharray="3 2"
                  />
                  {renderCandleList(S1_PRE_CANDLES, 8, 9.8, 5.8, 12, 82, frame, fps, 95, 72, false)}
                  {renderCandleList(S1_POST_CANDLES, 142, 10.8, 6.2, 12, 82, frame, fps, 205, 50, true)}

                  {gapBadgeP > 0.05 && (
                    <g opacity={gapBadgeP}>
                      <line
                        x1={90}
                        y1={51}
                        x2={90 + 48 * gapBadgeP}
                        y2={51 + 19 * gapBadgeP}
                        stroke="#DC2626"
                        strokeWidth={2}
                        strokeDasharray="3 2"
                      />
                      <rect x={97} y={18} width={34} height={16} rx={5} fill="#DC2626" />
                      <text
                        x={114}
                        y={28.5}
                        textAnchor="middle"
                        fontSize={8.5}
                        fontWeight={900}
                        fill="#FFF"
                      >
                        GAP!
                      </text>
                    </g>
                  )}

                  <g opacity={openTagP} transform={`translate(0, ${(1 - openTagP) * 8})`}>
                    <rect x={144} y={84} width={58} height={15} rx={4} fill="#111815" />
                    <text x={173} y={94} textAnchor="middle" fontSize={7.8} fontWeight={800} fill="#FFF">
                      OPEN SENIN
                    </text>
                  </g>
                </svg>
              </div>
            </div>
          </VoSyncedReveal>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* =========================================================================
 * SCENE 2 (9467ms – 14867ms): Vertical 72-Hour Timeline Spine + ?
 * ========================================================================= */
export const B2D05B: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();

  const spineP = momentumStep(frame, 6, 36, "snapInOut");

  const milestones = [
    {
      time: "31 DES • CLOSE",
      title: "Penutupan Tahun",
      desc: "Likuiditas & orderbook menipis",
      tile: tileNeutral,
      badgeBg: "#E2E8F0",
      badgeColor: "#1E293B",
      triggerMs: 10800,
    },
    {
      time: "1–3 JAN • LIBUR",
      title: "72 Jam Bursa Tutup",
      desc: "Berita menumpuk tanpa eksekusi",
      tile: tileMint,
      badgeBg: "#BBF7D0",
      badgeColor: "#0E5A31",
      triggerMs: 12200,
    },
    {
      time: "4 JAN • SENIN PAGI",
      title: "Risiko Gap 4× Lipat",
      desc: "Harga buka bisa loncat ekstrem",
      tile: tileRose,
      badgeBg: "#FECACA",
      badgeColor: "#991B1B",
      triggerMs: 13600,
    },
  ];

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.98, y: 10, curve: "snapInOut" },
        { frame: 85, zoom: 1.02, y: 0, curve: "snapInOut" },
        { frame: 173, zoom: 1.04, y: -4, curve: "snapInOut" },
      ]}
      drift={0}
      autoMotionBlur={0}
    >
      <CameraParallaxBackdrop />
      <div
        style={{
          position: "absolute",
          top: 410,
          bottom: 390,
          left: 84,
          right: 84,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 28,
        }}
      >
        <DepthLayer depth={0.2}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div>
              <div style={{ fontSize: 22, fontWeight: 800, color: "#0E5A31", letterSpacing: "0.06em" }}>
                KENAPA SANGAT RAWAN?
              </div>
              <div style={{ fontSize: 50, fontWeight: 900, color: "#111815", lineHeight: 1.08 }}>
                Jeda 72 Jam Penentu
              </div>
            </div>
            <div
              style={{
                width: 82,
                height: 82,
                borderRadius: 24,
                background: "linear-gradient(145deg, #22C55E, #15803D)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#FFF",
                fontSize: 48,
                fontWeight: 900,
                boxShadow: "0 18px 34px rgba(21, 128, 61, 0.25)",
              }}
            >
              ?
            </div>
          </div>
        </DepthLayer>

        <DepthLayer depth={0.55}>
          <div style={{ position: "relative", paddingLeft: 44, display: "flex", flexDirection: "column", gap: 20 }}>
            <div
              style={{
                position: "absolute",
                left: 16,
                top: 18,
                width: 6,
                height: `${spineP * 88}%`,
                borderRadius: 99,
                background: "linear-gradient(180deg, #16A34A 0%, #EF4444 100%)",
              }}
            />
            {milestones.map((m, idx) => (
              <VoSyncedReveal
                key={idx}
                triggerMs={m.triggerMs}
                sceneStartMs={sceneStartMs}
                direction="left"
                distance={36}
              >
                <div style={{ position: "relative" }}>
                  <div
                    style={{
                      position: "absolute",
                      left: -38,
                      top: 28,
                      width: 24,
                      height: 24,
                      borderRadius: 999,
                      background: idx === 2 ? "#DC2626" : "#16A34A",
                      border: "4px solid #F7FCF9",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.12)",
                    }}
                  />
                  <div style={{ ...m.tile, padding: "22px 26px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <div
                        style={{
                          display: "inline-block",
                          padding: "5px 12px",
                          borderRadius: 999,
                          background: m.badgeBg,
                          color: m.badgeColor,
                          fontSize: 16,
                          fontWeight: 800,
                          marginBottom: 8,
                        }}
                      >
                        {m.time}
                      </div>
                      <div style={{ fontSize: 28, fontWeight: 900, color: "#111815" }}>{m.title}</div>
                      <div style={{ fontSize: 20, fontWeight: 600, color: "#52635A", marginTop: 4 }}>{m.desc}</div>
                    </div>
                    <Clock size={32} color={idx === 2 ? "#DC2626" : "#15803D"} />
                  </div>
                </div>
              </VoSyncedReveal>
            ))}
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* =========================================================================
 * SCENE 3 (14867ms – 21767ms): Head Fake Setup — 16-Candle Organic Rally
 * ========================================================================= */
export const B2D05C: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const arrowP = momentumStep(frame, 132, 160, "whipInOut");

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.98, y: 10, curve: "snapInOut" },
        { frame: 110, zoom: 1.03, y: 0, curve: "snapInOut" },
        { frame: 221, zoom: 1.05, y: -4, curve: "snapInOut" },
      ]}
      drift={0}
      autoMotionBlur={0}
    >
      <CameraParallaxBackdrop />
      <div
        style={{
          position: "absolute",
          top: 410,
          bottom: 390,
          left: 84,
          right: 84,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 22,
        }}
      >
        <DepthLayer depth={0.25}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
            <div>
              <div style={{ fontSize: 22, fontWeight: 800, color: "#0E5A31", letterSpacing: "0.06em" }}>
                ASUMSI BANYAK TRADER
              </div>
              <div style={{ fontSize: 48, fontWeight: 900, color: "#111815", lineHeight: 1.08 }}>
                Lanjut Naik Mulus?
              </div>
            </div>
            <div
              style={{
                padding: "10px 18px",
                borderRadius: 16,
                background: "#DCFCE7",
                border: "1.5px solid rgba(34,197,94,0.35)",
                color: "#0E5A31",
                fontSize: 20,
                fontWeight: 800,
                display: "flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              <TrendingUp size={22} /> PEKAN 1 JAN
            </div>
          </div>
        </DepthLayer>

        <DepthLayer depth={0.55}>
          <VoSyncedReveal triggerMs={15400} sceneStartMs={sceneStartMs} direction="up" distance={30}>
            <div style={{ ...crystalShell, padding: 24 }}>
              <div style={{ ...crystalWell, padding: "14px 12px" }}>
                <svg viewBox="0 0 212 112" style={{ width: "100%", height: 390, display: "block" }}>
                  {[22, 46, 70, 94].map((gy) => (
                    <line
                      key={gy}
                      x1={2}
                      y1={gy}
                      x2={210}
                      y2={gy}
                      stroke="rgba(17,45,32,0.08)"
                      strokeWidth={0.7}
                      strokeDasharray="3 3"
                    />
                  ))}
                  {renderCandleList(S3_CANDLES, 8, 12.6, 7.6, 12, 88, frame, fps, 28, 118, true)}

                  {arrowP > 0.05 && (
                    <g opacity={arrowP}>
                      <path
                        d={`M 18 86 Q 92 70 ${18 + 178 * arrowP} ${86 - 68 * arrowP}`}
                        fill="none"
                        stroke="#15803D"
                        strokeWidth={2.2}
                        strokeDasharray="4 3"
                      />
                      <rect x={128} y={14} width={72} height={18} rx={6} fill="#15803D" />
                      <text x={164} y={26} textAnchor="middle" fontSize={8.5} fontWeight={800} fill="#FFF">
                        EKSPEKTASI NAIK
                      </text>
                    </g>
                  )}
                </svg>
              </div>
              <div
                style={{
                  marginTop: 16,
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: 20,
                  fontWeight: 700,
                  color: "#52635A",
                }}
              >
                <span>Grafik Tenang Tutup Tahun</span>
                <span style={{ color: "#15803D", fontWeight: 800 }}>Januari Effect?</span>
              </div>
            </div>
          </VoSyncedReveal>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* =========================================================================
 * SCENE 4 (21767ms – 34000ms): Head Fake Contrast — Twin 3D Tilted Cards
 * ========================================================================= */
export const B2D05D: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const spBars = [92, 76, 60, 44];
  const goldBars = [86, 68, 50, 32, 46];

  const spVal = Math.round(
    interpolate(momentumStep(frame, 64, 118, "snapInOut"), [0, 1], [7410, 7265]),
  );
  const goldVal = Math.round(
    interpolate(momentumStep(frame, 210, 270, "snapInOut"), [0, 1], [3480, 3596]),
  );
  const shockImpact = springStep(frame, 8, fps, STYLE_THEME.springs.snappy);

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.98, y: 8, curve: "snapInOut" },
        { frame: 190, zoom: 1.02, y: 0, curve: "snapInOut" },
        { frame: 381, zoom: 1.04, y: -4, curve: "snapInOut" },
      ]}
      drift={0}
      autoMotionBlur={0}
    >
      <CameraParallaxBackdrop />
      <div
        style={{
          position: "absolute",
          top: 410,
          bottom: 390,
          left: 84,
          right: 84,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 24,
        }}
      >
        <DepthLayer depth={0.25}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div
              style={{
                padding: "10px 22px",
                borderRadius: 999,
                background: "#DC2626",
                color: "#FFF",
                fontSize: 22,
                fontWeight: 900,
                letterSpacing: "0.06em",
                transform: `scale(${0.92 + shockImpact * 0.08})`,
                boxShadow: "0 12px 26px rgba(220, 38, 38, 0.25)",
              }}
            >
              FAKTANYA • REKAP 31 DES
            </div>
            <div style={{ fontSize: 22, fontWeight: 800, color: "#52635A" }}>DATA NYATA</div>
          </div>
        </DepthLayer>

        <DepthLayer depth={0.55}>
          <div style={{ display: "flex", gap: 22, perspective: 1100 }}>
            <VoSyncedReveal
              triggerMs={22800}
              sceneStartMs={sceneStartMs}
              direction="left"
              distance={40}
              style={{ flex: 1 }}
            >
              <div
                style={{
                  ...tileRose,
                  padding: 24,
                  transform: "rotateY(6deg)",
                  display: "flex",
                  flexDirection: "column",
                  gap: 14,
                }}
              >
                <div style={{ fontSize: 20, fontWeight: 800, color: "#991B1B" }}>S&P 500</div>
                <div style={{ fontSize: 48, fontWeight: 900, color: "#111815", lineHeight: 1 }}>
                  {spVal.toLocaleString("id-ID")}
                </div>
                <div
                  style={{
                    padding: "6px 12px",
                    borderRadius: 999,
                    background: "#FECACA",
                    color: "#991B1B",
                    fontSize: 16,
                    fontWeight: 800,
                    alignSelf: "flex-start",
                  }}
                >
                  TURUN 4 HARI BERUNTUN
                </div>
                <div
                  style={{
                    height: 170,
                    display: "flex",
                    alignItems: "flex-end",
                    gap: 14,
                    padding: "12px 8px 4px",
                    background: "rgba(255,255,255,0.65)",
                    borderRadius: 18,
                  }}
                >
                  {spBars.map((h, i) => {
                    const p = graphStagger(frame, 66, 48, i, spBars.length, fps, "snapInOut");
                    return (
                      <div key={i} style={{ flex: 1, height: "100%", display: "flex", alignItems: "flex-end" }}>
                        <div
                          style={{
                            width: "100%",
                            height: `${h * p}%`,
                            borderRadius: 10,
                            background: "linear-gradient(180deg, #EF4444 0%, #B91C1C 100%)",
                          }}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </VoSyncedReveal>

            <VoSyncedReveal
              triggerMs={27680}
              sceneStartMs={sceneStartMs}
              direction="right"
              distance={40}
              style={{ flex: 1 }}
            >
              <div
                style={{
                  ...tileMint,
                  padding: 24,
                  transform: "rotateY(-6deg)",
                  display: "flex",
                  flexDirection: "column",
                  gap: 14,
                }}
              >
                <div style={{ fontSize: 20, fontWeight: 800, color: "#0E5A31" }}>EMAS (XAU)</div>
                <div style={{ fontSize: 48, fontWeight: 900, color: "#111815", lineHeight: 1 }}>
                  -17,1%
                </div>
                <div
                  style={{
                    padding: "6px 12px",
                    borderRadius: 999,
                    background: "#BBF7D0",
                    color: "#0E5A31",
                    fontSize: 16,
                    fontWeight: 800,
                    alignSelf: "flex-start",
                  }}
                >
                  PANTUL KE ${goldVal.toLocaleString("id-ID")}
                </div>
                <div
                  style={{
                    height: 170,
                    display: "flex",
                    alignItems: "flex-end",
                    gap: 10,
                    padding: "12px 8px 4px",
                    background: "rgba(255,255,255,0.65)",
                    borderRadius: 18,
                  }}
                >
                  {goldBars.map((h, i) => {
                    const p = graphStagger(frame, 195, 58, i, goldBars.length, fps, "snapInOut");
                    const isBounce = i === goldBars.length - 1;
                    return (
                      <div key={i} style={{ flex: 1, height: "100%", display: "flex", alignItems: "flex-end" }}>
                        <div
                          style={{
                            width: "100%",
                            height: `${h * p}%`,
                            borderRadius: 10,
                            background: isBounce
                              ? "linear-gradient(180deg, #22C55E 0%, #15803D 100%)"
                              : "linear-gradient(180deg, #FCA5A5 0%, #DC2626 100%)",
                          }}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </VoSyncedReveal>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* =========================================================================
 * SCENE 5 (34000ms – 38300ms): Twin Vertical Pillars (The Fed & Geopolitik)
 * ========================================================================= */
export const B2D05E: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();

  const fedMeter = momentumStep(frame, 12, 46, "whipInOut");
  const geoMeter = momentumStep(frame, 64, 98, "whipInOut");

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.98, y: 10, curve: "snapInOut" },
        { frame: 75, zoom: 1.02, y: 0, curve: "snapInOut" },
        { frame: 140, zoom: 1.04, y: -4, curve: "snapInOut" },
      ]}
      drift={0}
      autoMotionBlur={0}
    >
      <CameraParallaxBackdrop />
      <div
        style={{
          position: "absolute",
          top: 410,
          bottom: 390,
          left: 84,
          right: 84,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 24,
        }}
      >
        <DepthLayer depth={0.2}>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 22, fontWeight: 800, color: "#B91C1C", letterSpacing: "0.06em" }}>
              DUA TEKANAN EKSTERNAL
            </div>
            <div style={{ fontSize: 48, fontWeight: 900, color: "#111815" }}>
              Katalis Akhir Pekan
            </div>
          </div>
        </DepthLayer>

        <DepthLayer depth={0.55}>
          <div style={{ display: "flex", gap: 22, height: 470 }}>
            <VoSyncedReveal
              triggerMs={34200}
              sceneStartMs={sceneStartMs}
              direction="up"
              distance={44}
              style={{ flex: 1 }}
            >
              <div
                style={{
                  ...tileNeutral,
                  height: "100%",
                  padding: 26,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div
                    style={{
                      width: 52,
                      height: 52,
                      borderRadius: 16,
                      background: "#DCFCE7",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#15803D",
                    }}
                  >
                    <Landmark size={28} />
                  </div>
                  <div style={{ fontSize: 24, fontWeight: 900, color: "#111815" }}>THE FED</div>
                </div>
                <div>
                  <div style={{ fontSize: 48, fontWeight: 900, color: "#0E5A31" }}>&gt;5,00%</div>
                  <div style={{ fontSize: 20, fontWeight: 700, color: "#52635A", marginTop: 4 }}>
                    Risalah Masih Keras
                  </div>
                </div>
                <div style={{ ...crystalWell, height: 22, padding: 4 }}>
                  <div
                    style={{
                      width: `${82 * fedMeter}%`,
                      height: "100%",
                      borderRadius: 99,
                      background: "linear-gradient(90deg, #22C55E, #15803D)",
                    }}
                  />
                </div>
              </div>
            </VoSyncedReveal>

            <VoSyncedReveal
              triggerMs={36200}
              sceneStartMs={sceneStartMs}
              direction="up"
              distance={44}
              style={{ flex: 1 }}
            >
              <div
                style={{
                  ...tileRose,
                  height: "100%",
                  padding: 26,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div
                    style={{
                      width: 52,
                      height: 52,
                      borderRadius: 16,
                      background: "#FECACA",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#B91C1C",
                    }}
                  >
                    <Flame size={28} />
                  </div>
                  <div style={{ fontSize: 24, fontWeight: 900, color: "#111815" }}>GEOPOLITIK</div>
                </div>
                <div>
                  <div style={{ fontSize: 48, fontWeight: 900, color: "#B91C1C" }}>SIAGA</div>
                  <div style={{ fontSize: 20, fontWeight: 700, color: "#991B1B", marginTop: 4 }}>
                    Tensi Akhir Pekan
                  </div>
                </div>
                <div style={{ ...crystalWell, height: 22, padding: 4 }}>
                  <div
                    style={{
                      width: `${88 * geoMeter}%`,
                      height: "100%",
                      borderRadius: 99,
                      background: "linear-gradient(90deg, #F87171, #DC2626)",
                    }}
                  />
                </div>
              </div>
            </VoSyncedReveal>
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* =========================================================================
 * SCENE 6 (38300ms – 40300ms): 3 Floating Risk-Step Cards on Mint Canvas
 * ========================================================================= */
export const B2D05F: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const steps = [
    { num: "01", title: "Kecilkan Lot & Pasang SL", sub: "Hindari slippage gap pembukaan", triggerMs: 38400 },
    { num: "02", title: "Siapkan Margin Cadangan", sub: "Tahan fluktuasi awal Senin", triggerMs: 38850 },
    { num: "03", title: "Tunggu 15 Menit Pertama", sub: "Biarkan spread kembali normal", triggerMs: 39300 },
  ];

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.98, y: 8, curve: "snapInOut" },
        { frame: 45, zoom: 1.02, y: 0, curve: "snapInOut" },
        { frame: 74, zoom: 1.04, y: -4, curve: "snapInOut" },
      ]}
      drift={0}
      autoMotionBlur={0}
    >
      <CameraParallaxBackdrop />
      <div
        style={{
          position: "absolute",
          top: 410,
          bottom: 390,
          left: 84,
          right: 84,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 20,
        }}
      >
        <DepthLayer depth={0.2}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <ShieldCheck size={38} color="#15803D" />
            <div style={{ fontSize: 42, fontWeight: 900, color: "#111815" }}>
              Rencana Batas Risiko
            </div>
          </div>
        </DepthLayer>

        <DepthLayer depth={0.55}>
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            {steps.map((s, idx) => (
              <VoSyncedReveal
                key={idx}
                triggerMs={s.triggerMs}
                sceneStartMs={sceneStartMs}
                direction="right"
                distance={36}
              >
                <div
                  style={{
                    ...(idx === 0 ? tileMint : tileNeutral),
                    padding: "24px 26px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                    <div
                      style={{
                        width: 56,
                        height: 56,
                        borderRadius: 18,
                        background: "#15803D",
                        color: "#FFF",
                        fontSize: 24,
                        fontWeight: 900,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {s.num}
                    </div>
                    <div>
                      <div style={{ fontSize: 28, fontWeight: 900, color: "#111815" }}>{s.title}</div>
                      <div style={{ fontSize: 20, fontWeight: 600, color: "#52635A", marginTop: 2 }}>{s.sub}</div>
                    </div>
                  </div>
                  <CheckCircle2 size={32} color="#16A34A" />
                </div>
              </VoSyncedReveal>
            ))}
          </div>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* =========================================================================
 * SCENE 7 (40300ms – 44133ms): Liquidity 24% Trig Gauge + Spread Table
 * ========================================================================= */
export const B2D05G: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const sweepP = momentumStep(frame, 6, 36, "whipInOut");
  const spreadP = momentumStep(frame, 36, 72, "snapInOut");
  const impact = springStep(frame, 42, fps, STYLE_THEME.springs.snappy);

  const curPct = Math.round(24 * sweepP);
  const angleDeg = -210 + (curPct / 100) * 240;
  const rad = (angleDeg * Math.PI) / 180;
  const cx = 60;
  const cy = 58;
  const r = 40;
  const nx = cx + 30 * Math.cos(rad);
  const ny = cy + 30 * Math.sin(rad);
  const ax = cx + r * Math.cos(rad);
  const ay = cy + r * Math.sin(rad);

  const startRad = (-210 * Math.PI) / 180;
  const sx = cx + r * Math.cos(startRad);
  const sy = cy + r * Math.sin(startRad);

  const endRad = (30 * Math.PI) / 180;
  const ex = cx + r * Math.cos(endRad);
  const ey = cy + r * Math.sin(endRad);

  const largeArc = (curPct / 100) * 240 > 180 ? 1 : 0;

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.98, y: 8, curve: "snapInOut" },
        { frame: 65, zoom: 1.02, y: 0, curve: "snapInOut" },
        { frame: 129, zoom: 1.04, y: -4, curve: "snapInOut" },
      ]}
      drift={0}
      autoMotionBlur={0}
    >
      <CameraParallaxBackdrop />
      <div
        style={{
          position: "absolute",
          top: 410,
          bottom: 390,
          left: 84,
          right: 84,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 22,
        }}
      >
        <DepthLayer depth={0.25}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontSize: 44, fontWeight: 900, color: "#111815" }}>
              Likuiditas & Spread
            </div>
            <div
              style={{
                padding: "8px 16px",
                borderRadius: 999,
                background: "#FEE2E2",
                color: "#B91C1C",
                fontSize: 18,
                fontWeight: 800,
                display: "flex",
                alignItems: "center",
                gap: 6,
                transform: `scale(${0.92 + impact * 0.08})`,
              }}
            >
              <AlertTriangle size={18} /> PASAR BUKA
            </div>
          </div>
        </DepthLayer>

        <DepthLayer depth={0.55}>
          <VoSyncedReveal triggerMs={40350} sceneStartMs={sceneStartMs} direction="up" distance={30}>
            <div style={{ ...crystalShell, padding: 26, display: "flex", flexDirection: "column", gap: 20 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
                <svg viewBox="0 0 120 96" style={{ width: 250, height: 200, flexShrink: 0 }}>
                  <path
                    d={`M ${sx.toFixed(1)} ${sy.toFixed(1)} A ${r} ${r} 0 1 1 ${ex.toFixed(1)} ${ey.toFixed(1)}`}
                    fill="none"
                    stroke="rgba(17,45,32,0.10)"
                    strokeWidth={10}
                    strokeLinecap="round"
                  />
                  {curPct > 0 && (
                    <path
                      d={`M ${sx.toFixed(1)} ${sy.toFixed(1)} A ${r} ${r} 0 ${largeArc} 1 ${ax.toFixed(1)} ${ay.toFixed(1)}`}
                      fill="none"
                      stroke="#DC2626"
                      strokeWidth={10}
                      strokeLinecap="round"
                    />
                  )}
                  <line
                    x1={cx}
                    y1={cy}
                    x2={nx}
                    y2={ny}
                    stroke="#111815"
                    strokeWidth={3}
                    strokeLinecap="round"
                  />
                  <circle cx={cx} cy={cy} r={5} fill="#111815" />
                  <text x={cx} y={84} textAnchor="middle" fontSize={18} fontWeight={900} fill="#B91C1C">
                    {curPct}%
                  </text>
                </svg>

                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 20, fontWeight: 800, color: "#B91C1C" }}>LIKUIDITAS TIPIS</div>
                  <div style={{ fontSize: 34, fontWeight: 900, color: "#111815", lineHeight: 1.15 }}>
                    Orderbook Dangkal
                  </div>
                  <div style={{ fontSize: 20, fontWeight: 600, color: "#52635A", marginTop: 6 }}>
                    Hanya 24% dari volume normal harian
                  </div>
                </div>
              </div>

              <div style={{ ...crystalWell, padding: 20, display: "flex", flexDirection: "column", gap: 14 }}>
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 20, fontWeight: 800, marginBottom: 6 }}>
                    <span style={{ color: "#0E5A31" }}>SPREAD NORMAL</span>
                    <span style={{ color: "#0E5A31" }}>1,2 pip</span>
                  </div>
                  <div style={{ height: 18, borderRadius: 99, background: "rgba(17,45,32,0.08)" }}>
                    <div
                      style={{
                        width: `${18 * spreadP}%`,
                        height: "100%",
                        borderRadius: 99,
                        background: "#16A34A",
                      }}
                    />
                  </div>
                </div>

                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 20, fontWeight: 800, marginBottom: 6 }}>
                    <span style={{ color: "#B91C1C" }}>SPREAD PEMBUKAAN</span>
                    <span style={{ color: "#B91C1C" }}>{(1.2 + 6.6 * spreadP).toFixed(1).replace(".", ",")} pip</span>
                  </div>
                  <div style={{ height: 18, borderRadius: 99, background: "rgba(17,45,32,0.08)" }}>
                    <div
                      style={{
                        width: `${88 * spreadP}%`,
                        height: "100%",
                        borderRadius: 99,
                        background: "linear-gradient(90deg, #F87171, #DC2626)",
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </VoSyncedReveal>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* =========================================================================
 * SCENE 8 (44133ms – 49100ms): iPhone 9:19.5 @dupoinjkt2 CTA
 * ========================================================================= */
export const B2D05H: React.FC<{ sceneStartMs: number }> = ({ sceneStartMs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const clickPulse = springStep(frame, 65, fps, STYLE_THEME.springs.pop);

  return (
    <CameraRig
      keyframes={[
        { frame: 0, zoom: 0.98, y: 10, curve: "snapInOut" },
        { frame: 85, zoom: 1.02, y: 0, curve: "snapInOut" },
        { frame: 165, zoom: 1.04, y: -4, curve: "snapInOut" },
      ]}
      drift={0}
      autoMotionBlur={0}
    >
      <CameraParallaxBackdrop />
      <div
        style={{
          position: "absolute",
          top: 400,
          bottom: 350,
          left: 84,
          right: 84,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <VoSyncedReveal triggerMs={44200} sceneStartMs={sceneStartMs} direction="up" distance={36}>
          <div
            style={{
              width: 500,
              aspectRatio: "9 / 19.5",
              borderRadius: 56,
              background: "#111815",
              padding: 14,
              boxShadow: "0 36px 80px rgba(17, 45, 32, 0.24)",
              position: "relative",
            }}
          >
            <div
              style={{
                width: "100%",
                height: "100%",
                borderRadius: 44,
                background: "linear-gradient(180deg, #F7FCF9 0%, #E6F8EE 100%)",
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                padding: "20px 22px 24px",
              }}
            >
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 16, fontWeight: 800, color: "#111815" }}>
                  <span>09:41</span>
                  <div style={{ width: 118, height: 28, borderRadius: 99, background: "#111815" }} />
                  <span>5G • 98%</span>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 28 }}>
                  <div
                    style={{
                      width: 58,
                      height: 58,
                      borderRadius: 18,
                      background: "linear-gradient(135deg, #22C55E, #0E5A31)",
                      color: "#FFF",
                      fontWeight: 900,
                      fontSize: 22,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    D2
                  </div>
                  <div>
                    <div style={{ fontSize: 24, fontWeight: 900, color: "#111815" }}>@dupoinjkt2</div>
                    <div style={{ fontSize: 16, fontWeight: 700, color: "#0E5A31" }}>Dupoin Jakarta 2 • Watchlist 2027</div>
                  </div>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div style={{ ...tileRose, padding: 16, borderRadius: 18 }}>
                  <div style={{ fontSize: 15, fontWeight: 800, color: "#991B1B" }}>S&P 500</div>
                  <div style={{ fontSize: 28, fontWeight: 900, color: "#111815" }}>7.265</div>
                </div>
                <div style={{ ...tileMint, padding: 16, borderRadius: 18 }}>
                  <div style={{ fontSize: 15, fontWeight: 800, color: "#0E5A31" }}>EMAS</div>
                  <div style={{ fontSize: 28, fontWeight: 900, color: "#111815" }}>$3.596</div>
                </div>
              </div>

              <div style={{ ...crystalWell, padding: "12px 10px", borderRadius: 20 }}>
                <div style={{ fontSize: 15, fontWeight: 800, color: "#0E5A31", marginBottom: 6 }}>
                  OPEN 2027: SENIN 4 JAN
                </div>
                <svg viewBox="0 0 180 78" style={{ width: "100%", height: 155, display: "block" }}>
                  {renderCandleList(S8_CANDLES, 10, 17, 9, 8, 62, frame, fps, 8, 36, true)}
                </svg>
              </div>

              <div style={{ position: "relative" }}>
                <div
                  style={{
                    width: "100%",
                    padding: "18px 20px",
                    borderRadius: 20,
                    background: "linear-gradient(135deg, #16A34A, #0E5A31)",
                    color: "#FFF",
                    fontSize: 22,
                    fontWeight: 900,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 10,
                    transform: `scale(${1 - (clickPulse > 0 && clickPulse < 0.85 ? 0.04 : 0)})`,
                    boxShadow: "0 14px 30px rgba(21, 128, 61, 0.28)",
                  }}
                >
                  Follow Sekarang <ArrowUpRight size={24} />
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-around",
                  paddingTop: 10,
                  borderTop: "1px solid rgba(17,45,32,0.08)",
                  fontSize: 14,
                  fontWeight: 800,
                  color: "#52635A",
                }}
              >
                <span style={{ color: "#15803D" }}>Market</span>
                <span>Level</span>
                <span>Kalender</span>
              </div>
            </div>

            <VirtualCursor
              fromX={380}
              fromY={920}
              toX={250}
              toY={840}
              startFrame={10}
              clickFrame={65}
            />
          </div>
        </VoSyncedReveal>
      </div>
    </CameraRig>
  );
};
