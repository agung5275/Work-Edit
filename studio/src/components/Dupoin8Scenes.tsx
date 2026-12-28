import React from "react";
import { Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { STYLE_THEME } from "../theme";
import { CameraRig, DepthLayer, ExplodeSatellite, NullParent } from "./CameraRig";
import { VoSyncedReveal } from "./MotionPrimitives";
import { CandleData, CandlestickChart } from "./CandlestickChart";

const easeExpo = Easing.bezier(...STYLE_THEME.easings.expoOut);
const easeQuint = Easing.bezier(...STYLE_THEME.easings.quintOut);
const easeBack = Easing.bezier(...STYLE_THEME.easings.backSoft);

/* -------------------------------------------------------------------------- */
/* USER TACTILE PORCELAIN-GLASS SURFACE PRIMITIVES + SYMMETRIC CENTER STAGE   */
/* -------------------------------------------------------------------------- */
const centeredStage: React.CSSProperties = {
  position: "absolute",
  top: 410,
  bottom: 350, // exact visual vertical center ~990px cleanly below caption (280-390px)
  left: 68,
  right: 68,
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  gap: 20,
};

const outerShell: React.CSSProperties = {
  background: "linear-gradient(165deg, rgba(250, 253, 251, 0.96) 0%, rgba(238, 246, 241, 0.92) 100%)",
  backdropFilter: "blur(24px) saturate(155%)",
  WebkitBackdropFilter: "blur(24px) saturate(155%)",
  borderRadius: 40,
  border: "1.5px solid rgba(255, 255, 255, 0.96)",
  boxShadow:
    "0 34px 72px rgba(17, 45, 32, 0.10), 0 10px 24px rgba(17, 45, 32, 0.05), inset 0 2.5px 4px rgba(255, 255, 255, 0.98)",
  position: "relative",
  overflow: "hidden",
};

const innerWell: React.CSSProperties = {
  background: "rgba(232, 241, 236, 0.60)",
  borderRadius: 28,
  border: "1px solid rgba(255, 255, 255, 0.80)",
  boxShadow: "inset 0 3px 10px rgba(17, 45, 32, 0.06), 0 1px 0 rgba(255, 255, 255, 0.92)",
};

const tileNeutral: React.CSSProperties = {
  background: "linear-gradient(180deg, #FFFFFF 0%, #F7FBF9 100%)",
  borderRadius: 22,
  border: "1.5px solid rgba(255, 255, 255, 0.96)",
  boxShadow:
    "0 10px 24px rgba(17, 45, 32, 0.06), 0 2px 6px rgba(17, 45, 32, 0.03), inset 0 2px 2px rgba(255, 255, 255, 0.98)",
};

const tileMint: React.CSSProperties = {
  background: "linear-gradient(180deg, #EAFBF1 0%, #D9F6E5 100%)",
  borderRadius: 22,
  border: "1.5px solid rgba(34, 197, 94, 0.25)",
  boxShadow: "0 10px 24px rgba(21, 128, 61, 0.08), inset 0 2px 2px rgba(255, 255, 255, 0.9)",
};

const tileRose: React.CSSProperties = {
  background: "linear-gradient(180deg, #FFF0F2 0%, #FDE0E3 100%)",
  borderRadius: 22,
  border: "1.5px solid rgba(220, 38, 38, 0.22)",
  boxShadow: "0 10px 24px rgba(185, 28, 28, 0.08), inset 0 2px 2px rgba(255, 255, 255, 0.9)",
};

const raisedPill: React.CSSProperties = {
  background: "linear-gradient(180deg, #FFFFFF 0%, #F5FAF7 100%)",
  borderRadius: 999,
  border: "1px solid rgba(255, 255, 255, 0.96)",
  boxShadow: "0 6px 16px rgba(17, 45, 32, 0.07), inset 0 2px 2px #FFFFFF",
};

const appIconGreen: React.CSSProperties = {
  background: "linear-gradient(160deg, #22A45D 0%, #11713C 100%)",
  borderRadius: 18,
  boxShadow: "0 8px 18px rgba(17, 113, 60, 0.28), inset 0 2px 3px rgba(255, 255, 255, 0.45)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  flexShrink: 0,
};

const appIconRose: React.CSSProperties = {
  background: "linear-gradient(160deg, #E25858 0%, #B82A2A 100%)",
  borderRadius: 18,
  boxShadow: "0 8px 18px rgba(184, 42, 42, 0.26), inset 0 2px 3px rgba(255, 255, 255, 0.42)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  flexShrink: 0,
};

const XAU_RANGE_28: CandleData[] = [
  { open: 3668.2, high: 3671.4, low: 3660.1, close: 3661.4 },
  { open: 3661.4, high: 3663.2, low: 3654.0, close: 3655.6 },
  { open: 3655.6, high: 3658.4, low: 3646.8, close: 3648.1 },
  { open: 3648.1, high: 3650.5, low: 3641.2, close: 3643.8 },
  { open: 3643.8, high: 3646.0, low: 3634.5, close: 3636.9 },
  { open: 3636.9, high: 3639.1, low: 3625.8, close: 3628.4 },
  { open: 3628.4, high: 3631.5, low: 3616.2, close: 3619.6 },
  { open: 3619.6, high: 3622.4, low: 3610.5, close: 3613.2 },
  { open: 3613.2, high: 3621.8, low: 3611.0, close: 3620.4 },
  { open: 3620.4, high: 3629.5, low: 3618.9, close: 3628.1 },
  { open: 3628.1, high: 3638.0, low: 3626.5, close: 3636.4 },
  { open: 3636.4, high: 3644.2, low: 3634.0, close: 3642.8 },
  { open: 3642.8, high: 3652.1, low: 3640.6, close: 3650.3 },
  { open: 3650.3, high: 3655.4, low: 3644.8, close: 3647.1 },
  { open: 3647.1, high: 3656.8, low: 3645.9, close: 3655.2 },
  { open: 3655.2, high: 3665.4, low: 3654.0, close: 3664.1 },
  { open: 3664.1, high: 3675.2, low: 3662.8, close: 3673.4 },
  { open: 3673.4, high: 3680.2, low: 3670.5, close: 3677.6 },
  { open: 3677.6, high: 3679.8, low: 3668.4, close: 3670.2 },
  { open: 3670.2, high: 3673.0, low: 3660.5, close: 3662.9 },
  { open: 3662.9, high: 3666.1, low: 3653.4, close: 3655.8 },
  { open: 3655.8, high: 3664.5, low: 3654.2, close: 3662.4 },
  { open: 3662.4, high: 3672.1, low: 3660.8, close: 3670.8 },
  { open: 3670.8, high: 3678.5, low: 3663.2, close: 3665.4 },
  { open: 3665.4, high: 3670.2, low: 3656.9, close: 3658.7 },
  { open: 3658.7, high: 3669.4, low: 3657.2, close: 3667.9 },
  { open: 3667.9, high: 3679.6, low: 3662.1, close: 3675.4 },
  { open: 3675.4, high: 3679.1, low: 3669.5, close: 3674.2 },
];

const ChartBadgeSvg: React.FC<{ size?: number }> = ({ size = 34 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 18v-5" />
    <path d="M10 18v-8" />
    <path d="M15 18v-6" />
    <path d="M4 11l6-5 4 3 6-5" />
  </svg>
);

/* -------------------------------------------------------------------------- */
/* SCENE 1 (0 - 239f, sceneStartMs = 0): SLEEK 9:19.5 TITANIUM IPHONE HOOK    */
/* -------------------------------------------------------------------------- */
export const D8A: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const arrive = spring({ frame, fps, config: { damping: 16, stiffness: 120 } });
  const rotY = interpolate(arrive, [0, 1], [-12, -3]);
  const rotX = interpolate(arrive, [0, 1], [5, 1.5]);
  const sheenX = interpolate(frame, [10, 85], [-160, 220], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeQuint });

  return (
    <CameraRig
      autoMotionBlur={0.95}
      drift={0.22}
      keyframes={[
        { frame: 0, x: 0, y: -40, zoom: 1.18, rotate: 0.5, curve: "expoOut" },
        { frame: 36, x: 0, y: 0, zoom: 1.0, rotate: 0, curve: "quintOut" },
        { frame: 185, x: 0, y: 0, zoom: 1.04, rotate: 0, curve: "appleFluid" },
        { frame: 239, x: 0, y: 20, zoom: 1.18, rotate: -0.6, curve: "expoOut" },
      ]}
    >
      <div style={centeredStage}>
        {/* Slim 9:19.5 Titanium iPhone 16 Pro (480 x 995) centered horizontally & vertically */}
        <div
          style={{
            position: "relative",
            width: 480,
            height: 995,
            transform: `perspective(1200px) rotateY(${rotY}deg) rotateX(${rotX}deg)`,
          }}
        >
          {/* Floating Satellite Pill anchored cleanly inside lower-right safe perimeter of iPhone */}
          <DepthLayer depth={1.18} style={{ position: "absolute", bottom: 130, right: -45, zIndex: 25 }}>
            <ExplodeSatellite triggerMs={5600} sceneStartMs={0} offsetX={8} offsetY={-10} durationFrames={15} floatAmp={5}>
              <div style={{ ...tileRose, padding: "13px 22px", borderRadius: 999, display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#C93636" }} />
                <span style={{ fontSize: 18, fontWeight: 800, color: "#991B1B" }}>18 DES • BOM JEPANG</span>
              </div>
            </ExplodeSatellite>
          </DepthLayer>

          {/* Hardware Side Buttons */}
          <div style={{ position: "absolute", left: -6, top: 175, width: 6, height: 40, borderRadius: "4px 0 0 4px", background: "#949A9E" }} />
          <div style={{ position: "absolute", left: -6, top: 238, width: 6, height: 70, borderRadius: "4px 0 0 4px", background: "#949A9E" }} />
          <div style={{ position: "absolute", left: -6, top: 325, width: 6, height: 70, borderRadius: "4px 0 0 4px", background: "#949A9E" }} />
          <div style={{ position: "absolute", right: -6, top: 260, width: 6, height: 102, borderRadius: "0 4px 4px 0", background: "#949A9E" }} />

          <div
            style={{
              width: "100%",
              height: "100%",
              borderRadius: 74,
              padding: 12,
              background: "linear-gradient(145deg, #E4E8EA 0%, #9CA2A6 35%, #585D61 75%, #C9CFD2 100%)",
              boxShadow: "0 44px 88px rgba(17, 45, 32, 0.20), 0 14px 32px rgba(17, 45, 32, 0.08)",
            }}
          >
            <div style={{ width: "100%", height: "100%", borderRadius: 62, background: "#141716", padding: 8 }}>
              <div
                style={{
                  width: "100%",
                  height: "100%",
                  borderRadius: 54,
                  background: "radial-gradient(circle at 50% 24%, #FFFFFF 0%, #E7F7EE 55%, #D3EFE0 100%)",
                  position: "relative",
                  overflow: "hidden",
                  padding: "24px 22px",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    top: "-25%",
                    left: `${sheenX}%`,
                    width: "75%",
                    height: "150%",
                    background: "linear-gradient(110deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.48) 50%, rgba(255,255,255,0) 100%)",
                    transform: "rotate(18deg)",
                    pointerEvents: "none",
                  }}
                />

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, padding: "0 12px" }}>
                  <span style={{ fontSize: 15, fontWeight: 700, color: "#111815" }}>09:30</span>
                  <div style={{ width: 124, height: 30, borderRadius: 999, background: "#111815" }} />
                  <div style={{ width: 30, height: 14, borderRadius: 4, border: "1.5px solid #111815", padding: 2 }}>
                    <div style={{ width: "84%", height: "100%", background: "#111815", borderRadius: 1 }} />
                  </div>
                </div>

                <div style={{ textAlign: "center", fontSize: 17, fontWeight: 600, color: "#5D6B63" }}>Jumat, 18 Desember</div>
                <div style={{ textAlign: "center", fontSize: 104, fontWeight: 800, color: "#111815", lineHeight: 1.0, letterSpacing: -3, marginBottom: 30 }}>
                  09:30
                </div>

                <VoSyncedReveal triggerMs={2800} sceneStartMs={0} direction="down" distance={34} durationFrames={15} curve="backSoft">
                  <div style={{ ...tileNeutral, padding: "15px 17px", marginBottom: 14, display: "flex", alignItems: "center", gap: 14 }}>
                    <div style={{ ...appIconRose, width: 44, height: 44 }}>
                      <span style={{ color: "#FFFFFF", fontSize: 21, fontWeight: 900 }}>!</span>
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, fontWeight: 800, color: "#B82A2A" }}>
                        <span>BoJ RATE • 09:30 WIB</span>
                        <span style={{ color: "#8C9690", fontWeight: 600 }}>now</span>
                      </div>
                      <div style={{ fontSize: 17, fontWeight: 700, color: "#111815", lineHeight: 1.28, marginTop: 2 }}>
                        Suku bunga terakhir Jepang
                      </div>
                    </div>
                  </div>
                </VoSyncedReveal>

                <VoSyncedReveal triggerMs={4500} sceneStartMs={0} direction="down" distance={34} durationFrames={15} curve="backSoft">
                  <div style={{ ...tileNeutral, padding: "15px 17px", display: "flex", alignItems: "center", gap: 14 }}>
                    <div style={{ ...appIconGreen, width: 44, height: 44 }}>
                      <ChartBadgeSvg size={23} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, fontWeight: 800, color: "#11713C" }}>
                        <span>UEDA SPEECH • 13:30</span>
                        <span style={{ color: "#8C9690", fontWeight: 600 }}>4j</span>
                      </div>
                      <div style={{ fontSize: 17, fontWeight: 700, color: "#111815", lineHeight: 1.28, marginTop: 2 }}>
                        Penentu arah Yen &amp; Emas
                      </div>
                    </div>
                  </div>
                </VoSyncedReveal>

                <div style={{ position: "absolute", bottom: 18, left: "50%", transform: "translateX(-50%)", width: 160, height: 5.5, borderRadius: 999, background: "rgba(17,24,21,0.28)" }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 2 (227 - 510f, sceneStartMs = 7567): SCULPTED EDGE-CROPPED DIAL      */
/* -------------------------------------------------------------------------- */
export const D8B: React.FC = () => {
  const frame = useCurrentFrame();

  const dialSweep = interpolate(frame, [16, 84], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeQuint,
  });
  const dialVal = 1.0 + 0.5 * dialSweep;
  const arcLen = 365;
  const knobAngleDeg = interpolate(dialSweep, [0, 1], [135, 182]);
  const rad = (knobAngleDeg * Math.PI) / 180;
  const knobX = 350 + 295 * Math.cos(rad);
  const knobY = 350 + 295 * Math.sin(rad);

  const dialSlide = interpolate(frame, [0, 26], [200, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeExpo,
  });

  return (
    <CameraRig
      autoMotionBlur={0.95}
      drift={0.22}
      keyframes={[
        { frame: 0, x: 75, y: 0, zoom: 0.95, rotateX: 5, curve: "expoOut" },
        { frame: 30, x: 0, y: 0, zoom: 1.0, rotateX: 0, curve: "quintOut" },
        { frame: 135, x: 0, y: 0, zoom: 1.10, rotate: -0.5, curve: "appleFluid" },
        { frame: 297, x: 0, y: 0, zoom: 1.02, rotate: 0, curve: "quintOut" },
      ]}
    >
      {/* Dial vertically centered at 990px */}
      <DepthLayer depth={1.12} style={{ position: "absolute", right: -385 + dialSlide, top: 550, width: 880, height: 880, zIndex: 6 }}>
        <div
          style={{
            width: "100%",
            height: "100%",
            borderRadius: "50%",
            background: "linear-gradient(155deg, #FFFFFF, #EAF2EE)",
            boxShadow: "-24px 28px 65px rgba(17, 45, 32, 0.12), inset 0 4px 6px #FFFFFF",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              width: 700,
              height: 700,
              borderRadius: "50%",
              background: "#E9F2ED",
              boxShadow: "inset 0 6px 18px rgba(17, 45, 32, 0.08), 0 2px 0 #FFFFFF",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              position: "relative",
            }}
          >
            <svg width="700" height="700" viewBox="0 0 700 700" style={{ position: "absolute", inset: 0 }}>
              <defs>
                <linearGradient id="tactileMintD8" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6CD49B" />
                  <stop offset="100%" stopColor="#147C43" />
                </linearGradient>
              </defs>
              <path
                d="M 102 190 A 295 295 0 0 0 112 520"
                fill="none"
                stroke="url(#tactileMintD8)"
                strokeWidth="58"
                strokeLinecap="round"
                strokeDasharray={arcLen}
                strokeDashoffset={arcLen * (1 - dialSweep)}
              />
            </svg>
            <div
              style={{
                position: "absolute",
                left: knobX - 28,
                top: knobY - 28,
                width: 56,
                height: 56,
                borderRadius: "50%",
                background: "#FFFFFF",
                boxShadow: "0 8px 18px rgba(17, 45, 32, 0.18), inset 0 2px 2px #FFFFFF",
                border: "6px solid #147C43",
              }}
            />
            <div
              style={{
                width: 460,
                height: 460,
                borderRadius: "50%",
                background: "linear-gradient(155deg, #FFFFFF, #F2F8F5)",
                boxShadow: "-12px 18px 40px rgba(17, 45, 32, 0.08), inset 0 3px 4px #FFFFFF",
              }}
            />
          </div>
        </div>
      </DepthLayer>

      <DepthLayer depth={1.2} style={{ position: "absolute", inset: 0, zIndex: 9, pointerEvents: "none" }}>
        <div style={{ position: "absolute", right: 455, top: 770, fontSize: 28, fontWeight: 700, color: "#8C9690" }}>1.00%</div>
        <div style={{ position: "absolute", right: 495, top: 875, fontSize: 30, fontWeight: 800, color: "#4C5751" }}>1.25%</div>
        <div style={{ ...raisedPill, position: "absolute", right: 468, top: 967, padding: "8px 20px", fontSize: 34, fontWeight: 900, color: "#11713C" }}>
          1.50%
        </div>
        <div style={{ position: "absolute", right: 465, top: 1090, fontSize: 28, fontWeight: 700, color: "#8C9690" }}>1.75%</div>
      </DepthLayer>

      {/* Left Typography & Forecast Chips centered vertically alongside the dial */}
      <div style={{ ...centeredStage, alignItems: "flex-start", zIndex: 12 }}>
        <div style={{ width: 410 }}>
          <VoSyncedReveal triggerMs={7880} sceneStartMs={7567} direction="left" distance={40} durationFrames={14}>
            <div style={{ fontSize: 21, fontWeight: 800, color: "#11713C", letterSpacing: 1.4 }}>BANK OF JAPAN</div>
            <div style={{ fontSize: 104, fontWeight: 900, color: "#111815", lineHeight: 1.04, margin: "8px 0" }}>
              {dialVal.toFixed(2)}%
            </div>
          </VoSyncedReveal>

          <VoSyncedReveal triggerMs={11360} sceneStartMs={7567} direction="scale" durationFrames={14} curve="backSoft">
            <div style={{ display: "inline-block", padding: "9px 22px", borderRadius: 999, background: "#A7E7C2", color: "#0E5A31", fontSize: 20, fontWeight: 800 }}>
              REKOR SEJAK 1995
            </div>
          </VoSyncedReveal>

          <div style={{ marginTop: 34, display: "flex", flexDirection: "column", gap: 14, width: 345 }}>
            <VoSyncedReveal triggerMs={14420} sceneStartMs={7567} direction="left" distance={34} durationFrames={14} curve="backSoft">
              <NullParent wiggle={{ ampY: 4, freq: 0.12 }}>
                <div style={{ ...tileRose, padding: "16px 22px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 24, fontWeight: 800, color: "#111815" }}>DXY Melemah</span>
                  <span style={{ fontSize: 26, fontWeight: 900, color: "#B82A2A" }}>↓</span>
                </div>
              </NullParent>
            </VoSyncedReveal>

            <VoSyncedReveal triggerMs={15800} sceneStartMs={7567} direction="left" distance={34} durationFrames={14} curve="backSoft">
              <NullParent wiggle={{ ampY: 4, freq: 0.11 }}>
                <div style={{ ...tileMint, padding: "16px 22px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 24, fontWeight: 800, color: "#111815" }}>Emas Terbang?</span>
                  <span style={{ fontSize: 26, fontWeight: 900, color: "#11713C" }}>↑</span>
                </div>
              </NullParent>
            </VoSyncedReveal>
          </div>
        </div>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 3 (510 - 1090f, sceneStartMs = 17000): SYMMETRIC CENTERED 3D STACK   */
/* -------------------------------------------------------------------------- */
export const D8C: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const stampFrame = Math.max(0, frame - 108);
  const stampPop = spring({ frame: stampFrame, fps, config: { damping: 12, stiffness: 210 } });
  const stampScale = interpolate(stampPop, [0, 1], [2.1, 1.0]);

  const sliderProg = interpolate(frame, [287, 415], [0.22, 0.84], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeQuint,
  });
  const usdjpyVal = interpolate(sliderProg, [0.22, 0.84], [160.15, 161.96]);
  const tremble = frame > 410 ? Math.sin(frame * 1.4) * 3.5 : 0;

  const eqBars = [0.45, 0.92, 0.62, 1.0, 0.52, 0.84, 0.68, 0.95, 0.55];

  return (
    <CameraRig
      autoMotionBlur={1.15}
      drift={0.22}
      keyframes={[
        { frame: 0, x: 0, y: -30, zoom: 1.24, rotate: -1.8, curve: "expoOut" },
        { frame: 26, x: 0, y: 0, zoom: 1.0, rotate: 0, curve: "quintOut" },
        { frame: 115, x: 0, y: -40, zoom: 1.12, rotate: 0.4, curve: "appleFluid" },
        { frame: 290, x: 0, y: 35, zoom: 1.10, rotate: -0.4, curve: "expoOut" },
        { frame: 445, x: 0, y: 0, zoom: 1.02, rotate: 0, curve: "appleFluid" },
        { frame: 592, x: 0, y: 0, zoom: 1.0, rotate: 0 },
      ]}
    >
      <div style={{ ...centeredStage, perspective: 1200, gap: 22 }}>
        {/* Layer 1 (Centered Top Card): BoJ 1.50% -> Stamp PRICED IN */}
        <DepthLayer depth={0.92} style={{ width: "84%", alignSelf: "flex-start" }}>
          <NullParent wiggle={{ ampY: 3.0, freq: 0.09 }}>
            <div style={{ ...outerShell, overflow: "visible", padding: "26px 32px", transform: "rotateY(6deg) rotateX(4deg)" }}>
              <div style={{ fontSize: 19, fontWeight: 700, color: "#6D7A73" }}>BoJ Rate 1.50%</div>
              <div style={{ fontSize: 38, fontWeight: 800, color: "#111815", marginTop: 4 }}>Sudah Di-Price In</div>
              {frame >= 106 && (
                <div
                  style={{
                    position: "absolute",
                    right: -20,
                    top: 22,
                    padding: "10px 24px",
                    borderRadius: 999,
                    background: "#FAC0C5",
                    border: "2px solid rgba(184, 42, 42, 0.42)",
                    color: "#991B1B",
                    fontSize: 23,
                    fontWeight: 900,
                    transform: `rotate(-9deg) scale(${stampScale})`,
                    opacity: Math.min(1, stampPop * 1.5),
                    boxShadow: "0 14px 28px rgba(184, 42, 42, 0.22)",
                  }}
                >
                  PRICED IN
                </div>
              )}
            </div>
          </NullParent>
        </DepthLayer>

        {/* Layer 2 (Centered Offset Right): 13:30 WIB Ueda Live Equalizer */}
        <DepthLayer depth={1.12} style={{ width: "76%", alignSelf: "flex-end" }}>
          <VoSyncedReveal triggerMs={21600} sceneStartMs={17000} direction="right" distance={45} durationFrames={15} curve="backSoft">
            <NullParent wiggle={{ ampY: 4.0, freq: 0.11 }}>
              <div style={{ ...outerShell, padding: "22px 26px", transform: "rotateY(-7deg) rotateX(4deg)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <span style={{ fontSize: 20, fontWeight: 800, color: "#111815" }}>Pidato Ueda • 13:30</span>
                  <span style={{ padding: "5px 14px", borderRadius: 999, background: "#A7E7C2", color: "#0E5A31", fontSize: 15, fontWeight: 800 }}>
                    PEMICU #1
                  </span>
                </div>
                <div style={{ ...innerWell, padding: "12px 16px", display: "flex", gap: 9, height: 58, alignItems: "center" }}>
                  {eqBars.map((base, idx) => {
                    const wave = 0.45 + 0.55 * Math.abs(Math.sin(frame * 0.26 + idx * 0.75));
                    const barH = Math.round(14 + 26 * base * wave);
                    const color = idx % 3 === 1 ? "#1B9150" : idx === 3 || idx === 7 ? "#E25858" : "#6CD49B";
                    return <div key={idx} style={{ flex: 1, height: barH, background: color, borderRadius: 99 }} />;
                  })}
                </div>
              </div>
            </NullParent>
          </VoSyncedReveal>
        </DepthLayer>

        {/* Layer 3 (Full Width Symmetric Hero Card): USD/JPY 161.96 Recessed Danger Slider */}
        <DepthLayer depth={1.22} style={{ width: "100%" }}>
          <VoSyncedReveal triggerMs={26580} sceneStartMs={17000} direction="up" distance={45} durationFrames={15} curve="expoOut">
            <NullParent wiggle={{ ampX: frame > 410 ? 2.5 : 0, ampY: frame > 410 ? 2.0 : 3.0, freq: frame > 410 ? 0.65 : 0.09 }}>
              <div style={{ ...outerShell, padding: 32, width: "100%" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                    <div style={{ ...appIconRose, width: 56, height: 56 }}>
                      <span style={{ color: "#FFFFFF", fontSize: 27, fontWeight: 900 }}>¥</span>
                    </div>
                    <div>
                      <div style={{ fontSize: 19, fontWeight: 700, color: "#6D7A73" }}>Pemicu #2 • Zona Intervensi</div>
                      <div style={{ fontSize: 52, fontWeight: 900, color: "#111815", lineHeight: 1.08 }}>
                        USD/JPY {usdjpyVal.toFixed(2)}
                      </div>
                    </div>
                  </div>
                  <div style={{ ...tileRose, padding: "12px 20px", textAlign: "center" }}>
                    <div style={{ fontSize: 24, fontWeight: 900, color: "#B82A2A" }}>161–162</div>
                    <div style={{ fontSize: 14, fontWeight: 800, color: "#991B1B" }}>ZONA BAHAYA</div>
                  </div>
                </div>

                <div style={{ ...innerWell, padding: "18px 22px" }}>
                  <div style={{ height: 20, borderRadius: 999, background: "#E2EAE5", position: "relative" }}>
                    <div
                      style={{
                        position: "absolute",
                        left: "64%",
                        right: 0,
                        top: 0,
                        bottom: 0,
                        borderRadius: "0 999px 999px 0",
                        background: "linear-gradient(90deg, #F9C2C7, #E25858)",
                      }}
                    />
                    <div
                      style={{
                        position: "absolute",
                        left: `calc(${Math.round(sliderProg * 100)}% - 21px + ${tremble}px)`,
                        top: -11,
                        width: 42,
                        height: 42,
                        borderRadius: "50%",
                        background: "#FFFFFF",
                        boxShadow: "0 6px 14px rgba(17, 45, 32, 0.22), inset 0 2px 2px #FFFFFF",
                        border: "5px solid #B82A2A",
                      }}
                    />
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 17, fontWeight: 700, color: "#6D7A73", marginTop: 12 }}>
                    <span>159.5</span>
                    <span>161.0</span>
                    <span style={{ color: "#B82A2A", fontWeight: 800 }}>Intervensi 162+</span>
                  </div>
                </div>

                <VoSyncedReveal triggerMs={32760} sceneStartMs={17000} direction="scale" durationFrames={14} curve="backSoft">
                  <div style={{ ...tileRose, marginTop: 16, padding: "14px 20px", borderRadius: 18, textAlign: "center", fontSize: 21, fontWeight: 800, color: "#991B1B" }}>
                    Carry Trade Dibongkar → Volatilitas Nyebar ke Mana-Mana
                  </div>
                </VoSyncedReveal>
              </div>
            </NullParent>
          </VoSyncedReveal>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 4 (1090 - 1293f, sceneStartMs = 36333): DEAD-CENTER NEWS TODAY UI    */
/* -------------------------------------------------------------------------- */
export const D8D: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const shellIn = spring({ frame, fps, config: { damping: 17, stiffness: 125 } });
  const shellY = interpolate(shellIn, [0, 1], [34, 0]);
  const sheen = interpolate(frame, [18, 95], [-130, 220], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeQuint });

  return (
    <CameraRig
      autoMotionBlur={0.95}
      drift={0.2}
      keyframes={[
        { frame: 0, x: -30, y: 0, zoom: 0.96, curve: "expoOut" },
        { frame: 24, x: 0, y: 0, zoom: 1.0, curve: "quintOut" },
        { frame: 105, x: 0, y: 0, zoom: 1.06, curve: "appleFluid" },
        { frame: 215, x: 0, y: 0, zoom: 1.01, curve: "quintOut" },
      ]}
    >
      <div style={centeredStage}>
        <div style={{ ...outerShell, width: "100%", padding: 34, transform: `translateY(${shellY}px)`, opacity: shellIn }}>
          <div
            style={{
              position: "absolute",
              top: "-25%",
              left: `${sheen}%`,
              width: "45%",
              height: "150%",
              background: "linear-gradient(110deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.42) 50%, rgba(255,255,255,0) 100%)",
              transform: "rotate(18deg)",
              pointerEvents: "none",
            }}
          />

          {/* Header: 3D Green Chart Badge + News Today + Raised Dropdown Pill */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
              <div style={{ ...appIconGreen, width: 66, height: 66 }}>
                <ChartBadgeSvg size={34} />
              </div>
              <span style={{ fontSize: 36, fontWeight: 800, color: "#111815", letterSpacing: -0.4 }}>News Today</span>
            </div>
            <div style={{ ...raisedPill, padding: "12px 24px", fontSize: 22, fontWeight: 700, color: "#111815", display: "flex", alignItems: "center", gap: 10 }}>
              <span>Desember 2026</span>
              <span style={{ fontSize: 18, color: "#5D6B63" }}>⌄</span>
            </div>
          </div>

          {/* Recessed Inner Well wrapping 4 Day Cards */}
          <div style={{ ...innerWell, padding: "22px 18px 18px", marginBottom: 22 }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, textAlign: "center", fontSize: 22, fontWeight: 600, color: "#5D6B63", marginBottom: 14 }}>
              <div>Rab</div>
              <div>Kam</div>
              <div>Jum</div>
              <div>Sab</div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
              <div style={{ ...tileNeutral, height: 242, padding: 18, fontSize: 34, fontWeight: 700, color: "#8C9690" }}>16</div>

              <VoSyncedReveal triggerMs={38400} sceneStartMs={36333} direction="scale" durationFrames={14} curve="backSoft">
                <div style={{ ...tileMint, height: 242, padding: "18px 16px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                  <div>
                    <div style={{ fontSize: 34, fontWeight: 800, color: "#111815", lineHeight: 1.1 }}>17</div>
                    <div style={{ fontSize: 17, fontWeight: 700, color: "#11713C", marginTop: 8 }}>ECB EROPA</div>
                    <div style={{ fontSize: 30, fontWeight: 800, color: "#111815", marginTop: 2 }}>2.75% ↑</div>
                  </div>
                  <div style={{ alignSelf: "flex-start", padding: "5px 12px", borderRadius: 999, background: "#A7E7C2", color: "#0E5A31", fontSize: 16, fontWeight: 800 }}>
                    +25 BPS
                  </div>
                </div>
              </VoSyncedReveal>

              <VoSyncedReveal triggerMs={40800} sceneStartMs={36333} direction="scale" durationFrames={14} curve="backSoft">
                <div style={{ ...tileRose, height: 242, padding: "18px 16px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                  <div>
                    <div style={{ fontSize: 34, fontWeight: 800, color: "#111815", lineHeight: 1.1 }}>18</div>
                    <div style={{ fontSize: 17, fontWeight: 700, color: "#B82A2A", marginTop: 8 }}>BoE HOLD</div>
                    <div style={{ fontSize: 30, fontWeight: 800, color: "#111815", marginTop: 2 }}>4.00%</div>
                  </div>
                  <div style={{ alignSelf: "flex-start", padding: "5px 12px", borderRadius: 999, background: "#FAC0C5", color: "#991B1B", fontSize: 15, fontWeight: 800 }}>
                    BoJ HARI INI
                  </div>
                </div>
              </VoSyncedReveal>

              <div style={{ ...tileNeutral, height: 242, padding: 18, fontSize: 34, fontWeight: 700, color: "#8C9690" }}>19</div>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <VoSyncedReveal triggerMs={38680} sceneStartMs={36333} direction="up" distance={26} durationFrames={14} curve="expoOut">
              <div style={{ ...tileNeutral, padding: "20px 22px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                  <svg width="52" height="52" viewBox="0 0 52 52">
                    <circle cx="26" cy="26" r="26" fill="#1E40AF" />
                    <circle cx="26" cy="11" r="2.1" fill="#FACC15" />
                    <circle cx="26" cy="41" r="2.1" fill="#FACC15" />
                    <circle cx="11" cy="26" r="2.1" fill="#FACC15" />
                    <circle cx="41" cy="26" r="2.1" fill="#FACC15" />
                    <circle cx="15" cy="15" r="2.1" fill="#FACC15" />
                    <circle cx="37" cy="15" r="2.1" fill="#FACC15" />
                    <circle cx="15" cy="37" r="2.1" fill="#FACC15" />
                    <circle cx="37" cy="37" r="2.1" fill="#FACC15" />
                  </svg>
                  <div>
                    <div style={{ fontSize: 16, fontWeight: 700, color: "#5D6B63" }}>EROPA (ECB) NAIK</div>
                    <div style={{ fontSize: 38, fontWeight: 900, color: "#111815", lineHeight: 1.1 }}>2.75%</div>
                  </div>
                </div>
                <div style={{ width: 42, height: 42, borderRadius: "50%", background: "#E5F6EC", color: "#11713C", fontSize: 24, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  ↗
                </div>
              </div>
            </VoSyncedReveal>

            <VoSyncedReveal triggerMs={41200} sceneStartMs={36333} direction="up" distance={26} durationFrames={14} curve="expoOut">
              <div style={{ ...tileNeutral, padding: "20px 22px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                  <svg width="52" height="52" viewBox="0 0 52 52">
                    <defs>
                      <clipPath id="ukFlagClipD8">
                        <circle cx="26" cy="26" r="26" />
                      </clipPath>
                    </defs>
                    <g clipPath="url(#ukFlagClipD8)">
                      <rect width="52" height="52" fill="#1E3A8A" />
                      <path d="M0 0 L52 52 M52 0 L0 52" stroke="#FFFFFF" strokeWidth="10" />
                      <path d="M0 0 L52 52 M52 0 L0 52" stroke="#DC2626" strokeWidth="5" />
                      <path d="M26 0 V52 M0 26 H52" stroke="#FFFFFF" strokeWidth="14" />
                      <path d="M26 0 V52 M0 26 H52" stroke="#DC2626" strokeWidth="8" />
                    </g>
                  </svg>
                  <div>
                    <div style={{ fontSize: 16, fontWeight: 700, color: "#5D6B63" }}>INGGRIS (BoE) TAHAN</div>
                    <div style={{ fontSize: 38, fontWeight: 900, color: "#111815", lineHeight: 1.1 }}>4.00%</div>
                  </div>
                </div>
                <div style={{ width: 42, height: 42, borderRadius: "50%", background: "#EBF2EE", color: "#5D6B63", fontSize: 24, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  —
                </div>
              </div>
            </VoSyncedReveal>
          </div>
        </div>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 5 (1293 - 1620f, sceneStartMs = 43100): CENTERED CANDLES + WITCHING  */
/* -------------------------------------------------------------------------- */
export const D8E: React.FC = () => {
  return (
    <CameraRig
      autoMotionBlur={0.95}
      drift={0.22}
      keyframes={[
        { frame: 0, x: -45, y: 0, zoom: 1.08, curve: "expoOut" },
        { frame: 185, x: 45, y: 0, zoom: 1.10, curve: "appleFluid" },
        { frame: 235, x: 0, y: 0, zoom: 0.99, curve: "backSoft" },
        { frame: 339, x: 0, y: 0, zoom: 1.0, curve: "quintOut" },
      ]}
    >
      {/* Background Parallax Giant Price Numbers */}
      <DepthLayer depth={0.75} style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 1 }}>
        <div style={{ position: "absolute", left: 24, top: 530, fontSize: 215, fontWeight: 900, color: "rgba(17, 24, 21, 0.045)", letterSpacing: -8, lineHeight: 1 }}>
          $3,680
        </div>
        <div style={{ position: "absolute", right: 24, top: 1210, fontSize: 215, fontWeight: 900, color: "rgba(17, 113, 60, 0.065)", letterSpacing: -8, lineHeight: 1 }}>
          $3,610
        </div>
      </DepthLayer>

      {/* Dead-Center Stage: Top Witching Chips -> 28-Candle Chart -> Bottom Witching Chips */}
      <div style={{ ...centeredStage, gap: 28 }}>
        <DepthLayer depth={1.2} style={{ width: "100%", display: "flex", justifyContent: "space-between" }}>
          <ExplodeSatellite triggerMs={50500} sceneStartMs={43100} offsetX={-10} offsetY={-8} durationFrames={14} floatAmp={4}>
            <div style={{ ...raisedPill, padding: "14px 26px", fontSize: 21, fontWeight: 800, color: "#111815" }}>Index Futures</div>
          </ExplodeSatellite>
          <ExplodeSatellite triggerMs={50800} sceneStartMs={43100} offsetX={10} offsetY={-8} durationFrames={14} floatAmp={4}>
            <div style={{ ...raisedPill, padding: "14px 26px", fontSize: 21, fontWeight: 800, color: "#111815" }}>Index Options</div>
          </ExplodeSatellite>
        </DepthLayer>

        <div style={{ ...outerShell, width: "100%", padding: "24px 22px" }}>
          <CandlestickChart
            candles={XAU_RANGE_28}
            width={900}
            height={430}
            theme="light"
            startFrame={0}
            framesPerCandle={7}
            symbol="XAU/USD • TARIK-MENARIK"
            timeframe="M15"
            levels={[
              { price: 3680.0, label: "RESISTANCE • $3,680", color: "#C93636" },
              { price: 3610.0, label: "SUPPORT • $3,610", color: "#11713C" },
            ]}
          />
        </div>

        <DepthLayer depth={1.2} style={{ width: "100%", display: "flex", justifyContent: "space-between" }}>
          <ExplodeSatellite triggerMs={51100} sceneStartMs={43100} offsetX={-10} offsetY={8} durationFrames={14} floatAmp={4}>
            <div style={{ ...tileRose, padding: "14px 26px", borderRadius: 999, fontSize: 21, fontWeight: 800, color: "#991B1B" }}>Stock Options</div>
          </ExplodeSatellite>
          <ExplodeSatellite triggerMs={51400} sceneStartMs={43100} offsetX={10} offsetY={8} durationFrames={14} floatAmp={4}>
            <div style={{ ...tileRose, padding: "14px 26px", borderRadius: 999, fontSize: 21, fontWeight: 800, color: "#991B1B" }}>Single-Stock</div>
          </ExplodeSatellite>
        </DepthLayer>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 6 (1620 - 1800f, sceneStartMs = 54000): CENTERED CTA + CURSOR PRESS  */
/* -------------------------------------------------------------------------- */
export const D8F: React.FC = () => {
  const frame = useCurrentFrame();

  const cursorGlide = interpolate(frame, [78, 114], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeExpo,
  });
  const cursorX = interpolate(cursorGlide, [0, 1], [180, -18]);
  const cursorY = interpolate(cursorGlide, [0, 1], [160, -16]) - Math.sin(cursorGlide * Math.PI) * 34;

  const press = interpolate(frame, [114, 121, 130], [1.0, 0.89, 1.04], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeBack,
  });
  const rippleProg = interpolate(frame, [118, 146], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeQuint });
  const sheen = interpolate(frame, [95, 160], [-140, 220], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeQuint });

  return (
    <CameraRig
      autoMotionBlur={0.9}
      drift={0.2}
      keyframes={[
        { frame: 0, x: 0, y: 20, zoom: 0.96, curve: "expoOut" },
        { frame: 24, x: 0, y: 0, zoom: 1.0, curve: "quintOut" },
        { frame: 118, x: 0, y: 0, zoom: 1.08, curve: "backSoft" },
        { frame: 180, x: 0, y: 0, zoom: 1.02, curve: "appleFluid" },
      ]}
    >
      <div style={{ ...centeredStage, gap: 30 }}>
        {/* Checklist row */}
        <div style={{ display: "flex", justifyContent: "center", gap: 16, flexWrap: "wrap" }}>
          {[
            { txt: "09:30 BoJ", trig: 54200 },
            { txt: "13:30 Ueda", trig: 54800 },
            { txt: "$3,610–$3,680", trig: 55400 },
          ].map((c) => (
            <VoSyncedReveal key={c.txt} triggerMs={c.trig} sceneStartMs={54000} direction="scale" durationFrames={12} curve="backSoft">
              <div style={{ ...tileMint, padding: "13px 24px", borderRadius: 999, fontSize: 20, fontWeight: 800, color: "#0E5A31" }}>
                ✓ {c.txt}
              </div>
            </VoSyncedReveal>
          ))}
        </div>

        {/* Main Spotlight Pill CTA */}
        <VoSyncedReveal triggerMs={56700} sceneStartMs={54000} direction="scale" durationFrames={14} curve="backSoft" style={{ width: "100%" }}>
          <div style={{ ...outerShell, width: "100%", padding: "26px 30px", borderRadius: 999, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div
              style={{
                position: "absolute",
                top: "-30%",
                left: `${sheen}%`,
                width: "45%",
                height: "160%",
                background: "linear-gradient(110deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.55) 50%, rgba(255,255,255,0) 100%)",
                transform: "rotate(18deg)",
                pointerEvents: "none",
              }}
            />

            <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
              <div style={{ ...appIconGreen, width: 84, height: 84, borderRadius: 24 }}>
                <ChartBadgeSvg size={42} />
              </div>
              <div>
                <div style={{ fontSize: 19, fontWeight: 700, color: "#11713C" }}>UPDATE LEVEL HARIAN</div>
                <div style={{ fontSize: 44, fontWeight: 800, color: "#111815", letterSpacing: -0.5 }}>Follow Dupoin</div>
              </div>
            </div>

            <div style={{ position: "relative" }}>
              {frame >= 118 && (
                <div
                  style={{
                    position: "absolute",
                    inset: -20 * rippleProg,
                    borderRadius: "50%",
                    border: "3px solid rgba(27, 145, 80, 0.5)",
                    opacity: 1 - rippleProg,
                    pointerEvents: "none",
                  }}
                />
              )}
              <div
                style={{
                  width: 94,
                  height: 94,
                  borderRadius: "50%",
                  background: "linear-gradient(160deg, #22A45D, #11713C)",
                  boxShadow: "0 16px 32px rgba(17, 113, 60, 0.32), inset 0 2px 3px rgba(255, 255, 255, 0.45)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#FFFFFF",
                  fontSize: 40,
                  fontWeight: 900,
                  transform: `scale(${press})`,
                }}
              >
                →
              </div>
              {frame >= 76 && (
                <svg
                  width="62"
                  height="62"
                  viewBox="0 0 24 24"
                  style={{
                    position: "absolute",
                    right: -14,
                    bottom: -22,
                    transform: `translate(${cursorX}px, ${cursorY}px) scale(${press})`,
                    opacity: Math.min(1, cursorGlide * 2.2),
                    filter: "drop-shadow(0 8px 14px rgba(17, 45, 32, 0.28))",
                  }}
                >
                  <path d="M5 3l14 9-6 2-3 6z" fill="#FFFFFF" stroke="#111815" strokeWidth="1.8" />
                </svg>
              )}
            </div>
          </div>
        </VoSyncedReveal>

        <div style={{ ...innerWell, padding: "16px 36px", textAlign: "center", fontSize: 23, fontWeight: 700, color: "#5D6B63" }}>
          Jangan asal entry sebelum konfirmasi
        </div>
      </div>
    </CameraRig>
  );
};

/* -------------------------------------------------------------------------- */
/* OUTRO (1800 - 1850f): CLEAN FULL-BLEED DUPOIN LOGO FADE-IN (0% -> 100%)    */
/* -------------------------------------------------------------------------- */
export const D8Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const logoOpacity = interpolate(frame, [0, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <div style={{ width: "100%", height: "100%", background: "#0284C7", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
      <Img src={staticFile("brands/dupoin/logo.png")} style={{ width: "100%", height: "100%", objectFit: "cover", opacity: logoOpacity }} />
    </div>
  );
};
