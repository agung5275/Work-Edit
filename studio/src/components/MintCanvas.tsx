import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { STYLE_THEME } from "../theme";
import { FontLoader } from "./FontLoader";

type MintCanvasProps = {
  children: React.ReactNode;
  showGrid?: boolean;
};

export const MintCanvas: React.FC<MintCanvasProps> = ({
  children,
  showGrid = true,
}) => {
  const frame = useCurrentFrame();
  const driftA = Math.sin(frame / 48) * 28;
  const driftB = Math.cos(frame / 55) * 24;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: STYLE_THEME.colors.canvasBase,
        fontFamily: `${STYLE_THEME.fonts.family}, system-ui, sans-serif`,
        overflow: "hidden",
      }}
    >
      <FontLoader />

      {/* Subtle diagonal soft base wash matching user's MyBank reference */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(135deg, rgba(251,255,252,1) 0%, rgba(242,253,246,0.7) 50%, rgba(251,255,252,1) 100%)",
        }}
      />

      {/* Top-right lush mint aura */}
      <div
        style={{
          position: "absolute",
          top: -280 + driftA,
          right: -240 - driftB * 0.5,
          width: 1180,
          height: 1180,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${STYLE_THEME.colors.canvasMintAuraA} 0%, ${STYLE_THEME.colors.canvasMintAuraB} 34%, rgba(209, 250, 229, 0.25) 58%, rgba(251, 255, 252, 0) 76%)`,
          filter: "blur(18px)",
          pointerEvents: "none",
        }}
      />

      {/* Bottom-left lush mint aura */}
      <div
        style={{
          position: "absolute",
          bottom: -300 - driftA,
          left: -260 + driftB * 0.6,
          width: 1120,
          height: 1120,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${STYLE_THEME.colors.canvasMintAuraC} 0%, rgba(207, 246, 221, 0.55) 38%, rgba(251, 255, 252, 0) 74%)`,
          filter: "blur(20px)",
          pointerEvents: "none",
        }}
      />

      {/* Subtle grid fading toward center */}
      {showGrid && (
        <AbsoluteFill
          style={{
            backgroundImage: `linear-gradient(${STYLE_THEME.colors.gridLine} 1.5px, transparent 1.5px), linear-gradient(90deg, ${STYLE_THEME.colors.gridLine} 1.5px, transparent 1.5px)`,
            backgroundSize: "54px 54px",
            maskImage:
              "radial-gradient(ellipse 90% 80% at 50% 45%, rgba(0,0,0,0.85) 20%, rgba(0,0,0,0.15) 85%, transparent 100%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 90% 80% at 50% 45%, rgba(0,0,0,0.85) 20%, rgba(0,0,0,0.15) 85%, transparent 100%)",
            pointerEvents: "none",
          }}
        />
      )}

      {/* Ambient floating subtle squares (echoing 'Your app is leaking' depth) */}
      {[
        { x: 110, y: 290, size: 22, speed: 0.035, phase: 0 },
        { x: 930, y: 420, size: 18, speed: 0.04, phase: 1.8 },
        { x: 160, y: 1320, size: 26, speed: 0.03, phase: 3.1 },
        { x: 910, y: 1210, size: 20, speed: 0.038, phase: 4.4 },
      ].map((dot, idx) => {
        const dy = Math.sin(frame * dot.speed + dot.phase) * 16;
        const rot = Math.cos(frame * dot.speed + dot.phase) * 12;
        return (
          <div
            key={idx}
            style={{
              position: "absolute",
              left: dot.x,
              top: dot.y + dy,
              width: dot.size,
              height: dot.size,
              borderRadius: 6,
              backgroundColor:
                idx % 2 === 0
                  ? "rgba(22, 163, 74, 0.14)"
                  : "rgba(134, 239, 172, 0.32)",
              transform: `rotate(${rot}deg)`,
              pointerEvents: "none",
            }}
          />
        );
      })}

      {children}
    </AbsoluteFill>
  );
};
