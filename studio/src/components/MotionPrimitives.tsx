import React from "react";
import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  linearTiming,
  springTiming,
  TransitionPresentation,
} from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import { flip } from "@remotion/transitions/flip";
import { clockWipe } from "@remotion/transitions/clock-wipe";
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

  // Unhurried breathing tempo (0.4s - 0.6s entrance)
  const enterDur = immediateStart
    ? 1
    : Math.min(18, Math.max(12, Math.floor(durationInFrames * 0.24)));
  const exitStart = Math.max(enterDur + 6, durationInFrames - 9);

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

  const idleFloatY = Math.sin(frame / 21) * floatAmplitude;
  const idleTiltY = Math.cos(frame / 30) * 1.1;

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
  style?: React.CSSProperties;
}> = ({
  children,
  triggerMs,
  sceneStartMs = 0,
  durationFrames = 14,
  curve = "expoOut",
  direction = "up",
  distance = 26,
  blur = 5,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const triggerFrame = Math.max(
    0,
    Math.round(((triggerMs - sceneStartMs) / 1000) * fps),
  );

  const p = interpolate(
    frame,
    [triggerFrame, triggerFrame + durationFrames],
    [0, 1],
    {
      easing: getEasingFn(curve),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );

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
  const s = direction === "scale" ? 0.82 + 0.18 * p : 0.94 + 0.06 * p;
  const b = (1 - p) * blur;

  return (
    <div
      style={{
        transform: `translate3d(${tx}px, ${ty}px, 0) scale(${s})`,
        opacity: Math.min(1, p * 1.25),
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

  const p = curve
    ? interpolate(frame, [delay, delay + 14], [0, 1], {
        easing: getEasingFn(curve),
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : spring({
        frame: Math.max(0, frame - delay),
        fps,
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
  style?: React.CSSProperties;
}> = ({
  children,
  variant = "mint",
  accentTop,
  width = 840,
  padding = "34px 40px",
  borderRadius = 32,
  style,
}) => {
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
      <div style={{ position: "relative", zIndex: 1 }}>{children}</div>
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
 * Creative `<TransitionSeries>` preset selector so consecutive scene transitions never feel identical.
 */
export function getCreativeTransition(
  index: number,
  _width = 1080,
  _height = 1920,
) {
  const mode = index % 4;
  if (mode === 0) {
    return {
      presentation: slide({
        direction: "from-right",
      }) as unknown as TransitionPresentation<Record<string, unknown>>,
      timing: springTiming({
        config: { damping: 200 },
        durationInFrames: 10,
      }),
    };
  }
  if (mode === 1) {
    return {
      presentation: wipe({
        direction: "from-bottom-left",
      }) as unknown as TransitionPresentation<Record<string, unknown>>,
      timing: linearTiming({ durationInFrames: 10 }),
    };
  }
  if (mode === 2) {
    return {
      presentation: slide({
        direction: "from-bottom",
      }) as unknown as TransitionPresentation<Record<string, unknown>>,
      timing: springTiming({
        config: { damping: 200 },
        durationInFrames: 10,
      }),
    };
  }
  return {
    presentation: fade() as unknown as TransitionPresentation<
      Record<string, unknown>
    >,
    timing: linearTiming({ durationInFrames: 10 }),
  };
}

/** SaaS Virtual Cursor with click ripple. */
export const VirtualCursor: React.FC<{
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  startFrame: number;
  clickFrame: number;
}> = ({ fromX, fromY, toX, toY, startFrame, clickFrame }) => {
  const frame = useCurrentFrame();
  if (frame < startFrame) return null;

  const moveP = interpolate(frame, [startFrame, clickFrame - 4], [0, 1], {
    easing: getEasingFn("quintOut"),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const x = interpolate(moveP, [0, 1], [fromX, toX]);
  const y = interpolate(moveP, [0, 1], [fromY, toY]);

  const clickScale =
    frame >= clickFrame && frame <= clickFrame + 10
      ? interpolate(
          frame,
          [clickFrame, clickFrame + 4, clickFrame + 10],
          [1, 0.82, 1],
          {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          },
        )
      : 1;

  const rippleP = interpolate(frame, [clickFrame, clickFrame + 16], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        zIndex: 50,
        pointerEvents: "none",
      }}
    >
      {frame >= clickFrame && rippleP < 1 && (
        <div
          style={{
            position: "absolute",
            left: -18,
            top: -18,
            width: 44,
            height: 44,
            borderRadius: "50%",
            border: `3px solid ${STYLE_THEME.colors.mintBright}`,
            transform: `scale(${0.4 + rippleP * 1.4})`,
            opacity: 1 - rippleP,
          }}
        />
      )}
      <svg
        width="36"
        height="40"
        viewBox="0 0 28 32"
        style={{
          transform: `scale(${clickScale})`,
          filter: "drop-shadow(0 6px 12px rgba(15,23,42,0.28))",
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
