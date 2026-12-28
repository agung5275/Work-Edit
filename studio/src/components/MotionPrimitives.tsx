import React from "react";
import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  springTiming,
  TransitionPresentation,
  TransitionPresentationComponentProps,
} from "@remotion/transitions";
import { noise2D } from "@remotion/noise";
import { EasingName, STYLE_THEME } from "../theme";

export type EnterDirection = "up" | "down" | "left" | "right" | "zoom";

function getEasingFn(curve: EasingName = "expoOut") {
  const [x1, y1, x2, y2] = STYLE_THEME.easings[curve];
  return Easing.bezier(x1, y1, x2, y2);
}

/**
 * Wraps each beat stage with Primary Entrance, Living Ambient Float, and Smooth Exit.
 * Supports varied easing curves & directional entrances so consecutive scenes don't feel monotonic.
 * Set `immediateStart` on frame 0 so the hook frame never ramps in from empty/blurred.
 */
export const SceneMotionWrapper: React.FC<{
  children: React.ReactNode;
  durationInFrames: number;
  floatAmplitude?: number;
  immediateStart?: boolean;
  curve?: EasingName;
  enterDirection?: EnterDirection;
}> = ({
  children,
  durationInFrames,
  floatAmplitude = 5,
  immediateStart = false,
  curve = "expoOut",
  enterDirection = "up",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const safeFps = Math.max(1, fps);
  const tSec = frame / safeFps;

  // Unhurried breathing tempo (fps-aware ~0.4s - 0.6s entrance)
  const enterDur = immediateStart
    ? 1
    : Math.min(Math.round((18 / 30) * safeFps), Math.max(Math.round((12 / 30) * safeFps), Math.floor(durationInFrames * 0.24)));
  const exitStart = Math.max(enterDur + 6, durationInFrames - Math.round((9 / 30) * safeFps));

  const enterProgress = immediateStart
    ? 1
    : interpolate(frame, [0, enterDur], [0, 1], {
        easing: getEasingFn(curve),
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });

  const exitProgress = interpolate(
    frame,
    [exitStart, durationInFrames],
    [0, 1],
    {
      easing: getEasingFn("easeInSmooth"),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );

  const idleFloatY = noise2D("scene-float-y", tSec * 0.55, 0) * floatAmplitude * 1.3;
  const idleTiltY = noise2D("scene-tilt-y", 0, tSec * 0.42) * 1.4;

  const enterOffsetX =
    enterDirection === "left"
      ? (1 - enterProgress) * -48
      : enterDirection === "right"
        ? (1 - enterProgress) * 48
        : 0;
  const enterOffsetY =
    enterDirection === "up"
      ? (1 - enterProgress) * 38
      : enterDirection === "down"
        ? (1 - enterProgress) * -38
        : 0;

  const translateX = enterOffsetX;
  const translateY = enterOffsetY - exitProgress * 22 + idleFloatY;
  const baseScale = enterDirection === "zoom" ? 0.86 : 0.93;
  const scale =
    baseScale + (1 - baseScale) * enterProgress - exitProgress * 0.04;
  const rotateX = (1 - enterProgress) * 5.5 + exitProgress * -3.5;
  const opacity = Math.min(enterProgress * 1.35, 1) * (1 - exitProgress);
  const blurPx = (1 - enterProgress) * 6 + exitProgress * 4.5;

  return (
    <div
      style={{
        width: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        transform: `perspective(1200px) translate3d(${translateX}px, ${translateY}px, 0) scale(${scale}) rotateX(${rotateX}deg) rotateY(${idleTiltY}deg)`,
        opacity,
        filter: blurPx > 0.25 ? `blur(${blurPx.toFixed(2)}px)` : "none",
      }}
    >
      {children}
    </div>
  );
};

/**
 * Syncs a visual element reveal directly to a spoken word timestamp (`triggerMs`)
 * from Whisper captions instead of uniform mechanical delays.
 */
export const VoSyncedReveal: React.FC<{
  children: React.ReactNode;
  triggerMs: number;
  sceneStartMs?: number;
  durationFrames?: number;
  curve?: EasingName;
  direction?: "up" | "down" | "left" | "right" | "scale";
  distance?: number;
  blur?: number;
  /** Gentle continuous micro-float so revealed cards never look frozen mid-scene. */
  floatAmp?: number;
  /** Optional VO timestamp (ms) after which this card recedes smoothly to spotlight the next beat. */
  focusEndMs?: number;
  style?: React.CSSProperties;
}> = ({
  children,
  triggerMs,
  sceneStartMs = 0,
  durationFrames = 14,
  curve,
  direction = "up",
  distance = 36,
  blur = 5,
  floatAmp = 2.8,
  focusEndMs,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const safeFps = Math.max(1, fps);
  const tSec = frame / safeFps;

  const triggerFrame = Math.max(
    0,
    Math.round(((triggerMs - sceneStartMs) / 1000) * safeFps),
  );
  const scaledDur = Math.max(6, Math.round((durationFrames / 30) * safeFps));

  // Default to physical spring momentum with natural overshoot unless an explicit bezier curve is requested.
  const p = curve
    ? interpolate(frame, [triggerFrame, triggerFrame + scaledDur], [0, 1], {
        easing: getEasingFn(curve),
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : spring({
        frame: Math.max(0, frame - triggerFrame),
        fps: safeFps,
        config: STYLE_THEME.springs.snappy,
      });

  const tx =
    direction === "left"
      ? (1 - p) * -distance
      : direction === "right"
        ? (1 - p) * distance
        : 0;
  const ty =
    direction === "up"
      ? (1 - p) * distance
      : direction === "down"
        ? (1 - p) * -distance
        : 0;

  // Living micro-float after entrance settles
  const liveY = p > 0.7 ? noise2D(`vo-live-${triggerMs}`, tSec * 0.65, 1.7) * floatAmp * p : 0;

  // Optional editorial spotlight dimming after beat completes
  let dimP = 0;
  if (typeof focusEndMs === "number") {
    const dimStartFrame = Math.round(((focusEndMs - sceneStartMs) / 1000) * safeFps);
    dimP = interpolate(frame, [dimStartFrame, dimStartFrame + Math.round(0.35 * safeFps)], [0, 1], {
      easing: getEasingFn("appleFluid"),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  }

  const baseScale = direction === "scale" ? 0.8 + 0.2 * p : 0.88 + 0.12 * p;
  const s = baseScale * (1 - dimP * 0.025);
  const b = Math.max(0, 1 - p) * blur;
  const opacity = Math.max(0, Math.min(1, p * 1.45)) * (1 - dimP * 0.28);

  return (
    <div
      style={{
        transform: `translate3d(${tx}px, ${ty + liveY}px, 0) scale(${s})`,
        opacity,
        filter: b > 0.25 ? `blur(${b.toFixed(1)}px)` : "none",
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export const StaggerItem: React.FC<{
  children: React.ReactNode;
  delay?: number;
  offsetY?: number;
  curve?: EasingName;
}> = ({ children, delay = 0, offsetY = 18, curve }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const safeFps = Math.max(1, fps);
  const scaledDur = Math.max(8, Math.round((14 / 30) * safeFps));

  const p = curve
    ? interpolate(frame, [delay, delay + scaledDur], [0, 1], {
        easing: getEasingFn(curve),
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : spring({
        frame: Math.max(0, frame - delay),
        fps: safeFps,
        config: STYLE_THEME.springs.snappy,
      });

  return (
    <div
      style={{
        transform: `translateY(${(1 - p) * offsetY}px) scale(${0.94 + 0.06 * p})`,
        opacity: Math.min(1, p * 1.15),
      }}
    >
      {children}
    </div>
  );
};

/** Apple Liquid Glass + SaaS Frosted Card with tinted glass fill, top accent strip & deep elevation shadow. */
export const FrostedCard: React.FC<{
  children: React.ReactNode;
  variant?: "mint" | "white" | "danger" | "dark";
  accentTop?: "mint" | "danger" | "slate" | "none";
  width?: number | string;
  padding?: string;
  borderRadius?: number;
  /** Animated diagonal specular glass sheen sweep across card surface. */
  sheenLoop?: boolean;
  style?: React.CSSProperties;
}> = ({
  children,
  variant = "mint",
  accentTop,
  width = 840,
  padding = "34px 40px",
  borderRadius = 32,
  sheenLoop = true,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tSec = frame / Math.max(1, fps);
  // Eased repeating 3.4s optical specular reflection sweep across glass pane (non-linear)
  const sweepRaw = Math.min(1, (tSec % 3.4) / 1.15);
  const sweepEase =
    (tSec % 3.4) <= 1.15
      ? Easing.bezier(...STYLE_THEME.easings.appleFluid)(sweepRaw)
      : 1;
  const sheenOffsetPct = (tSec % 3.4) <= 1.15 ? -120 + sweepEase * 280 : 200;
  const bg =
    variant === "dark"
      ? STYLE_THEME.colors.cardDarkBg
      : variant === "danger"
        ? STYLE_THEME.colors.cardDangerBg
        : variant === "white"
          ? STYLE_THEME.colors.cardWhiteBg
          : STYLE_THEME.colors.cardGlassBg;

  const border =
    variant === "dark"
      ? STYLE_THEME.colors.cardBorderDark
      : variant === "danger"
        ? STYLE_THEME.colors.cardBorderDanger
        : variant === "white"
          ? STYLE_THEME.colors.cardBorderWhite
          : STYLE_THEME.colors.cardBorderMint;

  const shadow =
    variant === "dark"
      ? STYLE_THEME.shadows.darkGlass
      : variant === "danger"
        ? STYLE_THEME.shadows.dangerCard
        : variant === "white"
          ? STYLE_THEME.shadows.whiteCard
          : STYLE_THEME.shadows.mintCard;

  const sheenGradient =
    variant === "dark"
      ? "linear-gradient(135deg, rgba(255,255,255,0.16) 0%, rgba(74,222,128,0.06) 38%, rgba(255,255,255,0) 70%)"
      : "linear-gradient(135deg, rgba(255,255,255,0.58) 0%, rgba(255,255,255,0.10) 42%, rgba(255,255,255,0) 72%)";

  const resolvedAccent =
    accentTop ??
    (variant === "danger" ? "danger" : variant === "mint" ? "mint" : "slate");

  const accentGradient =
    resolvedAccent === "danger"
      ? "linear-gradient(90deg, rgba(220,38,38,0.85) 0%, rgba(249,115,22,0.85) 100%)"
      : resolvedAccent === "mint"
        ? "linear-gradient(90deg, rgba(22,163,74,0.85) 0%, rgba(16,185,129,0.85) 100%)"
        : "linear-gradient(90deg, rgba(15,23,42,0.55) 0%, rgba(22,163,74,0.70) 100%)";

  return (
    <div
      style={{
        width,
        borderRadius,
        background: bg,
        backdropFilter: STYLE_THEME.glass.backdropFilter,
        WebkitBackdropFilter: STYLE_THEME.glass.backdropFilter,
        border: `1.5px solid ${border}`,
        boxShadow: shadow,
        padding,
        position: "relative",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        color: variant === "dark" ? "#F8FAFC" : STYLE_THEME.colors.primaryText,
        ...style,
      }}
    >
      {/* Subtle colored top accent hairline so cards never vanish against bright canvas */}
      {resolvedAccent !== "none" && (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 4,
            background: accentGradient,
            opacity: 0.72,
            pointerEvents: "none",
          }}
        />
      )}
      {/* Liquid Glass specular top-left highlight */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: sheenGradient,
          pointerEvents: "none",
        }}
      />
      {/* Moving diagonal optical light sheen across glass */}
      {sheenLoop && (
        <div
          style={{
            position: "absolute",
            top: "-25%",
            bottom: "-25%",
            left: `${sheenOffsetPct}%`,
            width: "42%",
            transform: "skewX(-22deg)",
            background:
              variant === "dark"
                ? "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.12) 50%, rgba(255,255,255,0) 100%)"
                : "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.48) 50%, rgba(255,255,255,0) 100%)",
            pointerEvents: "none",
          }}
        />
      )}
      {/* Crisp inner edge ring for glass thickness */}
      <div
        style={{
          position: "absolute",
          inset: 1,
          borderRadius: Math.max(0, borderRadius - 1),
          border:
            variant === "dark"
              ? "1px solid rgba(255,255,255,0.12)"
              : "1px solid rgba(255,255,255,0.72)",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "relative",
          zIndex: 1,
          flex: 1,
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: style?.justifyContent,
          alignItems: style?.alignItems,
        }}
      >
        {children}
      </div>
    </div>
  );
};

/** Figma-style blue selection box with corner anchor handles. */
export const SelectionBox: React.FC<{
  children: React.ReactNode;
  active?: boolean;
}> = ({ children, active = true }) => {
  if (!active) return <>{children}</>;
  const dotStyle: React.CSSProperties = {
    position: "absolute",
    width: 9,
    height: 9,
    borderRadius: "50%",
    backgroundColor: "#FFFFFF",
    border: `2px solid ${STYLE_THEME.colors.selectionBlue}`,
  };
  return (
    <span
      style={{
        position: "relative",
        display: "inline-block",
        padding: "0px 10px",
        border: `2px solid ${STYLE_THEME.colors.selectionBlue}`,
        borderRadius: 4,
      }}
    >
      {children}
      <span style={{ ...dotStyle, top: -5, left: -5 }} />
      <span style={{ ...dotStyle, top: -5, right: -5 }} />
      <span style={{ ...dotStyle, bottom: -5, left: -5 }} />
      <span style={{ ...dotStyle, bottom: -5, right: -5 }} />
    </span>
  );
};

function formatTimeSec(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem < 10 ? "0" : ""}${rem}`;
}

/**
 * Bottom Liquid-Glass Progress & Chapter Timeline Bar.
 * Placed BELOW the visual stage elements (`bottom: 395px`), NEVER above subtitles.
 */
export const BottomTimelineBar: React.FC<{
  chapters: Array<{ startFrame: number; label: string }>;
  totalFrames: number;
  bottomOffset?: number;
}> = ({
  chapters,
  totalFrames,
  bottomOffset = STYLE_THEME.safeZone.bottomTimeline,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const activeChapter =
    [...chapters].reverse().find((c) => frame >= c.startFrame) ?? chapters[0];
  const progress = Math.min(1, Math.max(0, frame / Math.max(1, totalFrames)));
  const pulse = 0.65 + 0.35 * Math.sin(frame * 0.2);

  return (
    <div
      style={{
        position: "absolute",
        bottom: bottomOffset,
        left: STYLE_THEME.safeZone.horizontal,
        right: STYLE_THEME.safeZone.horizontal,
        zIndex: 30,
        display: "flex",
        flexDirection: "column",
        gap: 10,
      }}
    >
      <div
        style={{
          height: 54,
          padding: "0 22px",
          borderRadius: 999,
          background:
            "linear-gradient(135deg, rgba(255, 255, 255, 0.86) 0%, rgba(232, 248, 239, 0.78) 100%)",
          backdropFilter: STYLE_THEME.glass.backdropFilter,
          WebkitBackdropFilter: STYLE_THEME.glass.backdropFilter,
          border: "1.5px solid rgba(15, 23, 42, 0.10)",
          boxShadow: STYLE_THEME.shadows.floatingPill,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 18,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            minWidth: 0,
          }}
        >
          <span
            style={{
              width: 10,
              height: 10,
              borderRadius: "50%",
              backgroundColor: STYLE_THEME.colors.mintBright,
              opacity: pulse,
              boxShadow: "0 0 10px rgba(22, 163, 74, 0.75)",
              flexShrink: 0,
            }}
          />
          <span
            style={{
              fontSize: 19,
              fontWeight: 700,
              color: STYLE_THEME.colors.primaryText,
              letterSpacing: -0.2,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {activeChapter?.label ?? "Overview"}
          </span>
        </div>

        {/* Continuous Timeline Track with chapter ticks */}
        <div
          style={{
            flex: 1,
            height: 8,
            borderRadius: 99,
            backgroundColor: "rgba(15, 23, 42, 0.10)",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${progress * 100}%`,
              height: "100%",
              borderRadius: 99,
              background: "linear-gradient(90deg, #16A34A 0%, #22C55E 100%)",
              boxShadow: "0 0 12px rgba(34, 197, 94, 0.45)",
            }}
          />
          {chapters.map((c, i) => {
            if (i === 0) return null;
            const leftPct = (c.startFrame / Math.max(1, totalFrames)) * 100;
            return (
              <div
                key={`${c.label}-${i}`}
                style={{
                  position: "absolute",
                  top: 0,
                  bottom: 0,
                  left: `${leftPct}%`,
                  width: 2,
                  backgroundColor: "rgba(255, 255, 255, 0.85)",
                }}
              />
            );
          })}
        </div>

        <span
          style={{
            fontSize: 17,
            fontWeight: 600,
            color: STYLE_THEME.colors.secondaryText,
            fontVariantNumeric: "tabular-nums",
            flexShrink: 0,
          }}
        >
          {formatTimeSec(frame / fps)} / {formatTimeSec(totalFrames / fps)}
        </span>
      </div>
    </div>
  );
};

/**
 * Legacy top Dynamic Island pill.
 * @deprecated For all new videos, use `BottomTimelineBar` placed BELOW visual elements.
 */
export const DynamicIslandPill: React.FC<{
  chapters: Array<{ startFrame: number; label: string }>;
  totalFrames: number;
}> = ({ chapters, totalFrames }) => {
  const frame = useCurrentFrame();
  const activeChapter =
    [...chapters].reverse().find((c) => frame >= c.startFrame) ?? chapters[0];
  const progress = Math.min(1, Math.max(0, frame / totalFrames));
  const pulse = 0.65 + 0.35 * Math.sin(frame * 0.22);

  return (
    <div
      style={{
        position: "absolute",
        top: STYLE_THEME.safeZone.top,
        left: "50%",
        transform: "translateX(-50%)",
        height: 52,
        minWidth: 360,
        padding: "0 24px",
        borderRadius: 999,
        backgroundColor: "rgba(15, 23, 42, 0.92)",
        boxShadow:
          "0 14px 36px rgba(15, 23, 42, 0.16), inset 0 1px 0 rgba(255,255,255,0.14)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 20,
        zIndex: 30,
        overflow: "hidden",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <span
          style={{
            width: 10,
            height: 10,
            borderRadius: "50%",
            backgroundColor: "#4ADE80",
            opacity: pulse,
            boxShadow: "0 0 10px #4ADE80",
          }}
        />
        <span
          style={{
            fontSize: 20,
            fontWeight: 600,
            color: "#FFFFFF",
            letterSpacing: -0.2,
          }}
        >
          {activeChapter.label}
        </span>
      </div>
      <div
        style={{
          width: 78,
          height: 6,
          borderRadius: 99,
          backgroundColor: "rgba(255,255,255,0.18)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${progress * 100}%`,
            height: "100%",
            borderRadius: 99,
            backgroundColor: "#4ADE80",
          }}
        />
      </div>
    </div>
  );
};

/**
 * After-Effects-style non-PPT custom Remotion transitions:
 * 1. zoomDive: Camera scale-through + depth blur dive
 * 2. whipPan: Fast directional camera whip with optical blur
 * 3. irisMorph: Radial liquid mask reveal + subtle scale settle
 * 4. rackFocus: Shallow-DOF rack-focus dissolve
 */
export function zoomDive(): TransitionPresentation<Record<string, unknown>> {
  const Component: React.FC<TransitionPresentationComponentProps<Record<string, unknown>>> = ({
    children,
    presentationProgress,
    presentationDirection,
  }) => {
    const p = interpolate(presentationProgress, [0, 1], [0, 1], {
      easing: Easing.bezier(0.22, 1, 0.36, 1),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const isEntering = presentationDirection === "entering";
    const scale = isEntering ? 0.68 + 0.32 * p : 1 + 0.55 * p;
    const opacity = isEntering ? Math.min(1, p * 1.35) : Math.max(0, 1 - p * 1.25);
    const blur = isEntering ? (1 - p) * 14 : p * 16;
    const rot = isEntering ? (1 - p) * 2.2 : -p * 2.4;

    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `scale(${scale}) rotate(${rot}deg)`,
          opacity,
          filter: blur > 0.4 ? `blur(${blur.toFixed(1)}px)` : "none",
          transformOrigin: "50% 50%",
        }}
      >
        {children}
      </div>
    );
  };
  return { component: Component, props: {} };
}

export function whipPan(
  axis: "x" | "y" = "x",
  dir: 1 | -1 = 1,
): TransitionPresentation<Record<string, unknown>> {
  const Component: React.FC<TransitionPresentationComponentProps<Record<string, unknown>>> = ({
    children,
    presentationProgress,
    presentationDirection,
  }) => {
    const p = interpolate(presentationProgress, [0, 1], [0, 1], {
      easing: Easing.bezier(0.85, 0, 0.15, 1),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const isEntering = presentationDirection === "entering";
    const span = axis === "x" ? 1080 : 1920;
    const offset = isEntering ? (1 - p) * span * dir : -p * span * dir;
    const blurAmt = Math.sin(p * Math.PI) * 15;
    const stretch = 1 + Math.sin(p * Math.PI) * 0.14;
    const scaleDip = 1 - Math.sin(p * Math.PI) * 0.06;

    const tf =
      axis === "x"
        ? `translate3d(${offset}px, 0, 0) scale(${(scaleDip * stretch).toFixed(3)}, ${scaleDip.toFixed(3)})`
        : `translate3d(0, ${offset}px, 0) scale(${scaleDip.toFixed(3)}, ${(scaleDip * stretch).toFixed(3)})`;

    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: tf,
          filter: blurAmt > 0.4 ? `blur(${blurAmt.toFixed(1)}px)` : "none",
        }}
      >
        {children}
      </div>
    );
  };
  return { component: Component, props: {} };
}

export function irisMorph(): TransitionPresentation<Record<string, unknown>> {
  const Component: React.FC<TransitionPresentationComponentProps<Record<string, unknown>>> = ({
    children,
    presentationProgress,
    presentationDirection,
  }) => {
    const p = interpolate(presentationProgress, [0, 1], [0, 1], {
      easing: Easing.bezier(0.16, 1, 0.3, 1),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const isEntering = presentationDirection === "entering";
    const radiusPct = p * 145;
    const scale = isEntering ? 0.90 + 0.10 * p : 1 - 0.06 * p;
    const opacity = isEntering ? 1 : Math.max(0, 1 - p * 1.15);

    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `scale(${scale})`,
          clipPath: isEntering ? `circle(${radiusPct.toFixed(1)}% at 50% 54%)` : undefined,
          opacity,
        }}
      >
        {children}
      </div>
    );
  };
  return { component: Component, props: {} };
}

export function rackFocus(): TransitionPresentation<Record<string, unknown>> {
  const Component: React.FC<TransitionPresentationComponentProps<Record<string, unknown>>> = ({
    children,
    presentationProgress,
    presentationDirection,
  }) => {
    const p = interpolate(presentationProgress, [0, 1], [0, 1], {
      easing: Easing.bezier(0.25, 0.1, 0.25, 1),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const isEntering = presentationDirection === "entering";
    const scale = isEntering ? 0.92 + 0.08 * p : 1 + 0.10 * p;
    const blur = isEntering ? (1 - p) * 14 : p * 16;
    const opacity = isEntering ? Math.min(1, p * 1.25) : Math.max(0, 1 - p * 1.2);

    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `scale(${scale})`,
          opacity,
          filter: blur > 0.4 ? `blur(${blur.toFixed(1)}px)` : "none",
        }}
      >
        {children}
      </div>
    );
  };
  return { component: Component, props: {} };
}

/**
 * Creative non-PPT `<TransitionSeries>` preset selector rotating AE-style camera/morph cuts
 * powered by springTiming physics instead of linear PPT timing.
 */
export function getCreativeTransition(
  index: number,
  fps = 30,
) {
  const scaleDur = (baseFrames30: number) => Math.max(8, Math.round((baseFrames30 / 30) * fps));
  const mode = index % 4;
  if (mode === 0) {
    return {
      presentation: zoomDive(),
      timing: springTiming({ config: { damping: 200 }, durationInFrames: scaleDur(14) }),
    };
  }
  if (mode === 1) {
    return {
      presentation: whipPan("x", 1),
      timing: springTiming({ config: { damping: 200 }, durationInFrames: scaleDur(11) }),
    };
  }
  if (mode === 2) {
    return {
      presentation: irisMorph(),
      timing: springTiming({ config: { damping: 200 }, durationInFrames: scaleDur(14) }),
    };
  }
  return {
    presentation: rackFocus(),
    timing: springTiming({ config: { damping: 200 }, durationInFrames: scaleDur(14) }),
  };
}

/** SaaS Virtual Cursor with organic curved Bezier trajectory, press tilt & eased click ripple. */
export const VirtualCursor: React.FC<{
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  startFrame: number;
  clickFrame: number;
  arcOffset?: number;
}> = ({ fromX, fromY, toX, toY, startFrame, clickFrame, arcOffset = 58 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const safeFps = Math.max(1, fps);
  const f = (n30: number) => Math.max(1, Math.round((n30 / 30) * safeFps));
  if (frame < startFrame) return null;

  const moveP = interpolate(frame, [startFrame, Math.max(startFrame + 1, clickFrame - f(4))], [0, 1], {
    easing: getEasingFn("quintOut"),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Quadratic Bezier curve with lateral arc so cursor glides like a real hand (zero linear path)
  const midX = (fromX + toX) / 2 - arcOffset;
  const midY = (fromY + toY) / 2 + arcOffset * 0.65;
  const inv = 1 - moveP;
  const x = inv * inv * fromX + 2 * inv * moveP * midX + moveP * moveP * toX;
  const y = inv * inv * fromY + 2 * inv * moveP * midY + moveP * moveP * toY;
  const travelTilt = Math.sin(moveP * Math.PI) * -9;

  const clickScale =
    frame >= clickFrame && frame <= clickFrame + f(10)
      ? interpolate(
          frame,
          [clickFrame, clickFrame + f(4), clickFrame + f(10)],
          [1, 0.78, 1],
          {
            easing: getEasingFn("backSoft"),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          },
        )
      : 1;

  const rippleP = interpolate(frame, [clickFrame, clickFrame + f(18)], [0, 1], {
    easing: getEasingFn("expoOut"),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        zIndex: 55,
        pointerEvents: "none",
      }}
    >
      {frame >= clickFrame && rippleP < 1 && (
        <div
          style={{
            position: "absolute",
            left: -20,
            top: -20,
            width: 48,
            height: 48,
            borderRadius: "50%",
            border: `3.5px solid ${STYLE_THEME.colors.mintBright}`,
            transform: `scale(${0.35 + rippleP * 1.55})`,
            opacity: Math.max(0, 1 - rippleP),
          }}
        />
      )}
      <svg
        width="38"
        height="42"
        viewBox="0 0 28 32"
        style={{
          transform: `rotate(${travelTilt.toFixed(1)}deg) scale(${clickScale})`,
          transformOrigin: "4px 4px",
          filter: "drop-shadow(0 6px 14px rgba(15,23,42,0.32))",
        }}
      >
        <path
          d="M3 2 L24 14 L14 17 L10 27 Z"
          fill="#0F172A"
          stroke="#FFFFFF"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};

/** SaaS Dashboard Zoom Corner Brackets (from motion-effects recipe 06). */
export const CornerBrackets: React.FC<{ progress: number; color?: string }> = ({
  progress,
  color = STYLE_THEME.colors.mintBright,
}) => {
  const len = 26;
  const offset = interpolate(progress, [0, 1], [18, -10]);
  const s: React.CSSProperties = {
    position: "absolute",
    width: len,
    height: len,
    opacity: progress,
    pointerEvents: "none",
  };
  return (
    <>
      <div
        style={{
          ...s,
          top: offset,
          left: offset,
          borderTop: `4px solid ${color}`,
          borderLeft: `4px solid ${color}`,
          borderTopLeftRadius: 10,
        }}
      />
      <div
        style={{
          ...s,
          top: offset,
          right: offset,
          borderTop: `4px solid ${color}`,
          borderRight: `4px solid ${color}`,
          borderTopRightRadius: 10,
        }}
      />
      <div
        style={{
          ...s,
          bottom: offset,
          left: offset,
          borderBottom: `4px solid ${color}`,
          borderLeft: `4px solid ${color}`,
          borderBottomLeftRadius: 10,
        }}
      />
      <div
        style={{
          ...s,
          bottom: offset,
          right: offset,
          borderBottom: `4px solid ${color}`,
          borderRight: `4px solid ${color}`,
          borderBottomRightRadius: 10,
        }}
      />
    </>
  );
};

/**
 * AE Speed-Graph S-curve step starting strictly at 0 with strong mid-motion acceleration/deceleration.
 * Prefer over flat multi-second expoOut/appleFluid slices so bars, needles, and lines carry punchy momentum.
 */
export function momentumStep(
  frame: number,
  startFrame: number,
  endFrame: number,
  curve: EasingName = "whipInOut",
): number {
  return interpolate(frame, [startFrame, Math.max(startFrame + 1, endFrame)], [0, 1], {
    easing: getEasingFn(curve),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
}

/**
 * Remotion physical spring starting strictly from 0 at `triggerFrame` with natural mass & overshoot.
 */
export function springStep(
  frame: number,
  triggerFrame: number,
  fps: number,
  config: { damping: number; stiffness: number; mass: number } = STYLE_THEME.springs.snappy,
): number {
  if (frame < triggerFrame) return 0;
  return spring({
    frame: frame - triggerFrame,
    fps: Math.max(1, fps),
    config,
  });
}

/**
 * Speed-Graph + Per-Item Spring stagger for charts, candles, and volume bars:
 * each item's onset follows `clusterCurve` across `durationFrames`, then pops via independent spring physics.
 */
export function graphStagger(
  frame: number,
  startFrame: number,
  durationFrames: number,
  index: number,
  count: number,
  fps: number,
  clusterCurve: EasingName = "snapInOut",
  springConfig: { damping: number; stiffness: number; mass: number } = STYLE_THEME.springs.pop,
): number {
  const safeCount = Math.max(1, count);
  const linearT = index / safeCount;
  const curvedT = getEasingFn(clusterCurve)(linearT);
  const itemStart = startFrame + curvedT * durationFrames;
  return springStep(frame, itemStart, fps, springConfig);
}

/**
 * Physical impact kick + damped spring settle when a spike, sweep, or critical alert hits.
 */
export function impactRecoil(
  frame: number,
  hitFrame: number,
  fps: number,
  strength = 1,
): { scale: number; y: number } {
  if (frame < hitFrame) return { scale: 1, y: 0 };
  const elapsed = (frame - hitFrame) / Math.max(1, fps);
  const decay = Math.exp(-elapsed * 8.5);
  const osc = Math.sin(elapsed * Math.PI * 7.5);
  return {
    scale: 1 + decay * osc * 0.032 * strength,
    y: decay * osc * 7 * strength,
  };
}
