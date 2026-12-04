import React, { createContext, useContext } from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { EasingName, STYLE_THEME } from "../theme";

function getEase(curve: EasingName = "expoOut") {
  const [x1, y1, x2, y2] = STYLE_THEME.easings[curve];
  return Easing.bezier(x1, y1, x2, y2);
}

export type CameraKeyframe = {
  /** Frame index (takes precedence if both frame and ms are provided). */
  frame?: number;
  /** Timestamp in milliseconds (converted via fps). */
  ms?: number;
  /** Camera horizontal position in px (+x moves camera right, content shifts left). */
  x?: number;
  /** Camera vertical position in px (+y moves camera down, content shifts up). */
  y?: number;
  /** Camera dolly/zoom scale (1 = 100%, 1.6 = zoomed in 160%). */
  zoom?: number;
  /** Camera Z-roll / Dutch tilt in degrees. */
  rotate?: number;
  /** 2.5D Camera pitch tilt X in degrees. */
  rotateX?: number;
  /** 2.5D Camera yaw tilt Y in degrees. */
  rotateY?: number;
  /** Explicit depth-of-field blur in px. */
  blur?: number;
  /** Easing curve used when interpolating INTO this keyframe from the previous one. */
  curve?: EasingName;
};

export type NullKeyframe = {
  frame?: number;
  ms?: number;
  x?: number;
  y?: number;
  scale?: number;
  rotate?: number;
  rotateX?: number;
  rotateY?: number;
  opacity?: number;
  curve?: EasingName;
};

type ResolvedCameraState = {
  x: number;
  y: number;
  zoom: number;
  rotate: number;
  rotateX: number;
  rotateY: number;
  velocity: number;
};

const CameraContext = createContext<ResolvedCameraState>({
  x: 0,
  y: 0,
  zoom: 1,
  rotate: 0,
  rotateX: 0,
  rotateY: 0,
  velocity: 0,
});

export const useCameraState = () => useContext(CameraContext);

function resolveFrame(kf: { frame?: number; ms?: number }, fps: number): number {
  if (typeof kf.frame === "number") return kf.frame;
  if (typeof kf.ms === "number") return (kf.ms / 1000) * fps;
  return 0;
}

function sampleKeyframes<
  T extends {
    frame?: number;
    ms?: number;
    curve?: EasingName;
  },
>(
  keyframes: T[],
  currentFrame: number,
  fps: number,
  defaults: Record<string, number>,
): Record<string, number> {
  if (keyframes.length === 0) return { ...defaults };

  const sorted = [...keyframes].sort(
    (a, b) => resolveFrame(a, fps) - resolveFrame(b, fps),
  );

  // Build cumulative state at each keyframe so partial keyframes carry forward previous values
  const states: Array<{ f: number; curve: EasingName; vals: Record<string, number> }> = [];
  const running = { ...defaults };
  for (const kf of sorted) {
    const f = resolveFrame(kf, fps);
    for (const k of Object.keys(defaults)) {
      const raw = (kf as Record<string, unknown>)[k];
      if (typeof raw === "number") {
        running[k] = raw;
      }
    }
    states.push({ f, curve: kf.curve ?? "appleFluid", vals: { ...running } });
  }

  if (currentFrame <= states[0].f) return states[0].vals;
  if (currentFrame >= states[states.length - 1].f) {
    return states[states.length - 1].vals;
  }

  for (let i = 0; i < states.length - 1; i++) {
    const a = states[i];
    const b = states[i + 1];
    if (currentFrame >= a.f && currentFrame <= b.f) {
      const span = Math.max(0.001, b.f - a.f);
      const t = interpolate(currentFrame, [a.f, a.f + span], [0, 1], {
        easing: getEase(b.curve),
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      const out: Record<string, number> = {};
      for (const k of Object.keys(defaults)) {
        out[k] = a.vals[k] + (b.vals[k] - a.vals[k]) * t;
      }
      return out;
    }
  }

  return states[states.length - 1].vals;
}

/**
 * After Effects-style 2.5D Camera Rig.
 * Animates global pan (x, y), dolly zoom, Dutch roll/orbit (rotate, rotateX, rotateY),
 * organic handheld drift, and velocity-based motion blur across everything inside it.
 */
export const CameraRig: React.FC<{
  children: React.ReactNode;
  keyframes?: CameraKeyframe[];
  /** Organic AE wiggle intensity (0 = locked tripod, 0.35 = subtle cinema drift, 1 = handheld). */
  drift?: number;
  /** Automatically applies subtle motion blur proportional to fast pan/zoom whip speed. */
  autoMotionBlur?: number;
  perspectivePx?: number;
  origin?: string;
  style?: React.CSSProperties;
}> = ({
  children,
  keyframes = [],
  drift = 0.28,
  autoMotionBlur = 0.35,
  perspectivePx = 1400,
  origin = "50% 50%",
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const camDefaults = {
    x: 0,
    y: 0,
    zoom: 1,
    rotate: 0,
    rotateX: 0,
    rotateY: 0,
    blur: 0,
  };

  const curr = sampleKeyframes(keyframes, frame, fps, camDefaults);
  const prev = sampleKeyframes(keyframes, Math.max(0, frame - 1), fps, camDefaults);

  const dx = curr.x - prev.x;
  const dy = curr.y - prev.y;
  const dz = (curr.zoom - prev.zoom) * 420;
  const velocity = Math.sqrt(dx * dx + dy * dy + dz * dz);

  // Multi-frequency organic camera drift (AE wiggle equivalent)
  const driftX = drift * (Math.sin(frame / 29) * 6 + Math.cos(frame / 47) * 3.5);
  const driftY = drift * (Math.cos(frame / 33) * 5 + Math.sin(frame / 53) * 3);
  const driftRot = drift * Math.sin(frame / 41) * 0.45;

  const finalX = curr.x + driftX;
  const finalY = curr.y + driftY;
  const finalRotate = curr.rotate + driftRot;
  const motionBlurPx = Math.min(7, velocity * 0.085 * autoMotionBlur);
  const totalBlur = Math.max(curr.blur, motionBlurPx);

  const ctxValue: ResolvedCameraState = {
    x: finalX,
    y: finalY,
    zoom: curr.zoom,
    rotate: finalRotate,
    rotateX: curr.rotateX,
    rotateY: curr.rotateY,
    velocity,
  };

  return (
    <CameraContext.Provider value={ctxValue}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transformOrigin: origin,
          // Moving camera by (+x, +y) shifts world by (-x, -y)
          transform: `perspective(${perspectivePx}px) scale(${curr.zoom}) translate3d(${-finalX}px, ${-finalY}px, 0) rotate(${finalRotate}deg) rotateX(${curr.rotateX}deg) rotateY(${curr.rotateY}deg)`,
          filter: totalBlur > 0.25 ? `blur(${totalBlur.toFixed(2)}px)` : "none",
          willChange: "transform",
          ...style,
        }}
      >
        {children}
      </div>
    </CameraContext.Provider>
  );
};

/**
 * After Effects-style Null Object Parent.
 * Groups child objects under a single animated transform pivot (position, scale, rotation, opacity)
 * with optional continuous AE wiggle micro-motion. Can be nested to build parent-child hierarchies.
 */
export const NullParent: React.FC<{
  children: React.ReactNode;
  keyframes?: NullKeyframe[];
  anchor?: string;
  wiggle?: {
    freq?: number;
    ampX?: number;
    ampY?: number;
    ampRotate?: number;
  };
  style?: React.CSSProperties;
}> = ({
  children,
  keyframes = [],
  anchor = "50% 50%",
  wiggle,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const defaults = {
    x: 0,
    y: 0,
    scale: 1,
    rotate: 0,
    rotateX: 0,
    rotateY: 0,
    opacity: 1,
  };

  const s = sampleKeyframes(keyframes, frame, fps, defaults);

  const f = wiggle?.freq ?? 0.14;
  const wx = wiggle?.ampX ? Math.sin(frame * f) * wiggle.ampX : 0;
  const wy = wiggle?.ampY ? Math.cos(frame * (f * 0.83)) * wiggle.ampY : 0;
  const wr = wiggle?.ampRotate ? Math.sin(frame * (f * 0.71)) * wiggle.ampRotate : 0;

  return (
    <div
      style={{
        transformOrigin: anchor,
        transform: `perspective(1100px) translate3d(${s.x + wx}px, ${s.y + wy}px, 0) scale(${s.scale}) rotate(${s.rotate + wr}deg) rotateX(${s.rotateX}deg) rotateY(${s.rotateY}deg)`,
        opacity: s.opacity,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/**
 * 2.5D Depth & Rack Focus Layer (inspired by 3D Wallet pop-out reference).
 * - `depth < 1`: recedes behind focal plane, shifts slower than camera, softens on push-in.
 * - `depth === 1`: focal plane (crisp).
 * - `depth > 1`: foreground satellite layer, moves faster with parallax pop.
 */
export const DepthLayer: React.FC<{
  children: React.ReactNode;
  depth?: number;
  rackFocusBlur?: number;
  style?: React.CSSProperties;
}> = ({ children, depth = 1, rackFocusBlur = 0, style }) => {
  const cam = useCameraState();
  const parallaxFactor = depth - 1;
  const px = -cam.x * parallaxFactor * 0.45;
  const py = -cam.y * parallaxFactor * 0.45;
  const pScale = 1 + (cam.zoom - 1) * parallaxFactor * 0.18;

  return (
    <div
      style={{
        transform: `translate3d(${px}px, ${py}px, 0) scale(${pScale})`,
        filter:
          rackFocusBlur > 0.25 ? `blur(${rackFocusBlur.toFixed(2)}px)` : "none",
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/**
 * Pop-out satellite widget preset (AE burst from behind primary card into foreground depth).
 */
export const ExplodeSatellite: React.FC<{
  children: React.ReactNode;
  triggerMs: number;
  sceneStartMs?: number;
  offsetX: number;
  offsetY: number;
  durationFrames?: number;
  curve?: EasingName;
  floatAmp?: number;
  style?: React.CSSProperties;
}> = ({
  children,
  triggerMs,
  sceneStartMs = 0,
  offsetX,
  offsetY,
  durationFrames = 16,
  curve = "backSoft",
  floatAmp = 5,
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
      easing: getEase(curve),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );

  const idleY = Math.sin((frame + triggerFrame) / 20) * floatAmp;
  const x = offsetX * p;
  const y = offsetY * p + idleY;
  const scale = 0.55 + 0.45 * p;

  return (
    <div
      style={{
        transform: `translate3d(${x}px, ${y}px, 0) scale(${scale})`,
        opacity: Math.min(1, p * 1.6),
        filter: p < 0.85 ? `blur(${((1 - p) * 4).toFixed(1)}px)` : "none",
        ...style,
      }}
    >
      {children}
    </div>
  );
};
