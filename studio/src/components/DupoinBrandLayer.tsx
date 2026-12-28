import React from "react";
import { Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { STYLE_THEME } from "../theme";

export const DupoinWatermark: React.FC<{ opacity?: number }> = ({
  opacity = 1,
}) => (
  <div
    style={{
      position: "absolute",
      top: "50%",
      left: "50%",
      transform: "translate(-50%, -50%)",
      fontFamily: "'DupoinWatermark', Arial, sans-serif",
      fontWeight: 700,
      fontSize: 48,
      color: "rgba(15, 23, 42, 0.11)",
      letterSpacing: 0.8,
      pointerEvents: "none",
      userSelect: "none",
      zIndex: 60,
      whiteSpace: "nowrap",
      opacity,
    }}
  >
    <style>{`@font-face { font-family: 'DupoinWatermark'; src: url('${staticFile("brands/Dupoin/ARIALBD.TTF")}') format('truetype'); }`}</style>
    www.dupoinjkt2.com
  </div>
);

export const DupoinFullBleedOutro: React.FC<{ fadeBgFrames?: number }> = ({
  fadeBgFrames = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const safeFps = Math.max(1, fps);
  const bgOpacity =
    fadeBgFrames > 0
      ? interpolate(frame, [0, fadeBgFrames], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;
  const logoStart = fadeBgFrames > 0 ? Math.floor(fadeBgFrames * 0.4) : 0;
  const fadeDur = Math.max(12, Math.round((22 / 30) * safeFps));
  const [x1, y1, x2, y2] = STYLE_THEME.easings.appleFluid;
  const logoOpacity = interpolate(frame, [logoStart, logoStart + fadeDur], [0, 1], {
    easing: Easing.bezier(x1, y1, x2, y2),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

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
        opacity: bgOpacity,
      }}
    >
      <Img
        src={staticFile("brands/Dupoin/logo.png")}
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
