import React from "react";
import { Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { STYLE_THEME } from "../theme";

export const ScalvexWatermark: React.FC<{
  opacity?: number;
  color?: string;
}> = ({ opacity = 1, color = "rgba(15, 23, 42, 0.12)" }) => (
  <div
    style={{
      position: "absolute",
      top: "50%",
      left: "50%",
      transform: "translate(-50%, -50%)",
      fontFamily: "'ScalvexWatermark', Arial, sans-serif",
      fontWeight: 700,
      fontSize: 48,
      color,
      letterSpacing: 0.8,
      pointerEvents: "none",
      userSelect: "none",
      zIndex: 60,
      whiteSpace: "nowrap",
      opacity,
    }}
  >
    <style>{`@font-face { font-family: 'ScalvexWatermark'; src: url('${staticFile("brands/scalvex/ARIALBD.TTF")}') format('truetype'); }`}</style>
    www.ea925.com
  </div>
);

export const ScalvexFullBleedOutro: React.FC<{
  fadeBgFrames?: number;
  background?: string;
}> = ({ fadeBgFrames = 0, background = "#000000" }) => {
  const frame = useCurrentFrame();
  const bgOpacity =
    fadeBgFrames > 0
      ? interpolate(frame, [0, fadeBgFrames], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;
  const logoStart = fadeBgFrames > 0 ? Math.floor(fadeBgFrames * 0.4) : 0;
  const [x1, y1, x2, y2] = STYLE_THEME.easings.appleFluid;
  const logoOpacity = interpolate(frame, [logoStart, logoStart + 26], [0, 1], {
    easing: Easing.bezier(x1, y1, x2, y2),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        background,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        opacity: bgOpacity,
      }}
    >
      <Img
        src={staticFile("brands/scalvex/logo.png")}
        style={{
          width: 720,
          height: "auto",
          opacity: logoOpacity,
        }}
      />
    </div>
  );
};
