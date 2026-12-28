import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { noise2D } from "@remotion/noise";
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
  const { fps } = useVideoConfig();
  const tSec = frame / Math.max(1, fps);
  // Organic Simplex noise drift so canvas auras & particles never move in robotic sine loops
  const driftA = noise2D("aura-a-x", tSec * 0.14, 0) * 44;
  const driftB = noise2D("aura-b-y", 0, tSec * 0.14) * 38;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: STYLE_THEME.colors.canvasBase,
        fontFamily: `${STYLE_THEME.fonts.family}, system-ui, sans-serif`,
        overflow: "hidden",
      }}
    >
      <FontLoader />

      {/* Rich saturated mint base wash (prevents pale washed-out look on white cards) */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(145deg, rgba(247,254,250,1) 0%, rgba(226,251,237,0.92) 48%, rgba(244,253,248,1) 100%)",
        }}
      />

      {/* Top-right rich emerald-mint aura */}
      <div
        style={{
          position: "absolute",
          top: -240 + driftA,
          right: -210 - driftB * 0.5,
          width: 1240,
          height: 1240,
          borderRadius: "50%",
          background: `radial-gradient(circle, rgba(110, 231, 183, 0.88) 0%, ${STYLE_THEME.colors.canvasMintAuraA} 32%, rgba(184, 240, 205, 0.42) 58%, rgba(247, 254, 250, 0) 76%)`,
          filter: "blur(18px)",
          pointerEvents: "none",
        }}
      />

      {/* Bottom-left rich mint aura */}
      <div
        style={{
          position: "absolute",
          bottom: -260 - driftA,
          left: -220 + driftB * 0.6,
          width: 1180,
          height: 1180,
          borderRadius: "50%",
          background: `radial-gradient(circle, rgba(134, 239, 172, 0.85) 0%, ${STYLE_THEME.colors.canvasMintAuraC} 36%, rgba(184, 240, 205, 0.36) 60%, rgba(247, 254, 250, 0) 76%)`,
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

      {/* Ambient floating small rounded-square mint particles (subtle, not oversized) */}
      {[
        { x: 145, y: 315, size: 14, speed: 0.032, phase: 0.2, op: 0.22 },
        { x: 925, y: 455, size: 12, speed: 0.038, phase: 1.4, op: 0.28 },
        { x: 95, y: 740, size: 11, speed: 0.029, phase: 2.3, op: 0.18 },
        { x: 955, y: 960, size: 15, speed: 0.035, phase: 3.6, op: 0.24 },
        { x: 175, y: 1295, size: 17, speed: 0.028, phase: 4.1, op: 0.26 },
        { x: 875, y: 1410, size: 12, speed: 0.041, phase: 5.0, op: 0.20 },
        { x: 245, y: 1620, size: 13, speed: 0.033, phase: 1.1, op: 0.22 },
        { x: 785, y: 270, size: 11, speed: 0.037, phase: 2.9, op: 0.20 },
      ].map((dot, idx) => {
        const phaseT = tSec * (0.35 + dot.speed * 10);
        const dy = noise2D(`dot-y-${idx}`, phaseT, dot.phase) * 22;
        const dx = noise2D(`dot-x-${idx}`, dot.phase, phaseT) * 14;
        const rot = noise2D(`dot-r-${idx}`, phaseT * 0.7, idx) * 22;
        return (
          <div
            key={idx}
            style={{
              position: "absolute",
              left: dot.x + dx,
              top: dot.y + dy,
              width: dot.size,
              height: dot.size,
              borderRadius: Math.max(3, Math.round(dot.size * 0.28)),
              backgroundColor:
                idx % 2 === 0
                  ? `rgba(27, 145, 80, ${dot.op})`
                  : `rgba(116, 214, 158, ${dot.op + 0.12})`,
              boxShadow: "0 2px 6px rgba(27, 145, 80, 0.08)",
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
