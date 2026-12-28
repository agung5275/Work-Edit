import React, { createContext, useContext } from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CameraMotionBlur } from "@remotion/motion-blur";
import { noise2D } from "@remotion/noise";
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
  vx: number;
  vy: number;
};

const CameraContext = createContext<ResolvedCameraState>({
  x: 0,
  y: 0,
  zoom: 1,
  rotate: 0,
  rotateX: 0,
  rotateY: 0,
  velocity: 0,
  vx: 0,
  vy: 0,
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
    states.push({ f, curve: kf.curve ?? "snapInOut", vals: { ...running } });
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
  /** Gentle continuous zoom creep after the final keyframe so shots never freeze dead mid-hold. */
  continuousPush?: number;
  perspectivePx?: number;
  origin?: string;
  style?: React.CSSProperties;
}> = ({
  children,
  keyframes = [],
  drift = 0.28,
  autoMotionBlur = 0.45,
  continuousPush = 0.018,
  perspectivePx = 1400,
  origin = "50% 50%",
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const safeFps = Math.max(1, fps);
  const tSec = frame / safeFps;

  const camDefaults = {
    x: 0,
    y: 0,
    zoom: 1,
    rotate: 0,
    rotateX: 0,
    rotateY: 0,
    blur: 0,
  };

  const curr = sampleKeyframes(keyframes, frame, safeFps, camDefaults);
  const prev = sampleKeyframes(keyframes, Math.max(0, frame - 1), safeFps, camDefaults);

  // Prevent dead freeze after final keyframe by adding smooth cinematic dolly creep
  const lastKfFrame =
    keyframes.length > 0
      ? Math.max(...keyframes.map((k) => resolveFrame(k, safeFps)))
      : 0;
  const tailSpan = Math.max(1, durationInFrames - lastKfFrame);
  const tailT =
    frame > lastKfFrame && continuousPush !== 0
      ? interpolate(frame, [lastKfFrame, lastKfFrame + tailSpan], [0, 1], {
          easing: getEase("snapInOut"),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;
  const prevTailT =
    frame - 1 > lastKfFrame && continuousPush !== 0
      ? interpolate(frame - 1, [lastKfFrame, lastKfFrame + tailSpan], [0, 1], {
          easing: getEase("snapInOut"),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;
  const zoomCreep = tailT * Math.min(0.035, continuousPush * (tailSpan / safeFps) * 0.45);
  const prevZoomCreep = prevTailT * Math.min(0.035, continuousPush * (tailSpan / safeFps) * 0.45);

  const effZoom = curr.zoom + zoomCreep;
  const prevZoom = prev.zoom + prevZoomCreep;

  // Normalize velocity to a 30fps baseline so 60fps & 30fps produce consistent motion blur
  const fpsNorm = safeFps / 30;
  const vx = (curr.x - prev.x) * fpsNorm;
  const vy = (curr.y - prev.y) * fpsNorm;
  const dz = (effZoom - prevZoom) * 420 * fpsNorm;
  const velocity = Math.sqrt(vx * vx + vy * vy + dz * dz);

  // Organic non-repeating Simplex noise camera breathing (fps-independent)
  const driftX = drift * (noise2D("cam-x", tSec * 0.55, 0) * 9);
  const driftY = drift * (noise2D("cam-y", 0, tSec * 0.48) * 7.5);
  const driftRot = drift * noise2D("cam-r", tSec * 0.4, 3.1) * 0.55;

  const finalX = curr.x + driftX;
  const finalY = curr.y + driftY;
  const finalRotate = curr.rotate + driftRot;
  const motionBlurPx = Math.min(6, velocity * 0.08 * autoMotionBlur);
  const totalBlur = Math.max(curr.blur, motionBlurPx);

  // Subtle directional velocity stretch on fast whip moves (AE smear feel)
  const smearX = 1 + Math.min(0.025, Math.abs(vx) * 0.0008);
  const smearY = 1 + Math.min(0.025, Math.abs(vy) * 0.0008);

  const ctxValue: ResolvedCameraState = {
    x: finalX,
    y: finalY,
    zoom: effZoom,
    rotate: finalRotate,
    rotateX: curr.rotateX,
    rotateY: curr.rotateY,
    velocity,
    vx,
    vy,
  };

  return (
    <CameraContext.Provider value={ctxValue}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transformOrigin: origin,
          // Moving camera by (+x, +y) shifts world by (-x, -y)
          transform: `perspective(${perspectivePx}px) scale(${(effZoom * smearX).toFixed(4)}, ${(effZoom * smearY).toFixed(4)}) translate3d(${-finalX}px, ${-finalY}px, 0) rotate(${finalRotate}deg) rotateX(${curr.rotateX}deg) rotateY(${curr.rotateY}deg)`,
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
 * True multi-subframe shutter motion blur wrapper powered by @remotion/motion-blur.
 * Use selectively on fast hero whip/kinetic scenes so render speed stays practical while
 * delivering genuine After Effects 180-degree shutter blur.
 */
export const ShutterMotionBlur: React.FC<{
  children: React.ReactNode;
  shutterAngle?: number;
  samples?: number;
}> = ({ children, shutterAngle = 180, samples = 5 }) => (
  <CameraMotionBlur shutterAngle={shutterAngle} samples={samples}>
    {children}
  </CameraMotionBlur>
);

/**
 * Deep parallax grid/bokeh plane placed INSIDE CameraRig so background depth reacts
 * dynamically to camera pan & zoom instead of staying flat behind slides.
 */
export const CameraParallaxBackdrop: React.FC<{
  depth?: number;
  tint?: string;
}> = ({ depth = 0.62, tint = "rgba(16, 185, 129, 0.14)" }) => {
  const cam = useCameraState();
  const px = -cam.x * (depth - 1) * 0.75;
  const py = -cam.y * (depth - 1) * 0.75;
  const pScale = 1 + (cam.zoom - 1) * (depth - 1) * 0.35;

  return (
    <div
      style={{
        position: "absolute",
        inset: -120,
        pointerEvents: "none",
        transform: `translate3d(${px}px, ${py}px, 0) scale(${pScale})`,
        backgroundImage: `radial-gradient(circle at 22% 28%, ${tint} 0%, transparent 42%), radial-gradient(circle at 80% 72%, ${tint} 0%, transparent 45%)`,
      }}
    />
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

  const safeFps = Math.max(1, fps);
  const tSec = frame / safeFps;
  const s = sampleKeyframes(keyframes, frame, safeFps, defaults);

  const f = (wiggle?.freq ?? 0.14) * 30;
  const wx = wiggle?.ampX ? noise2D("null-x", tSec * f * 0.18, 1) * wiggle.ampX : 0;
  const wy = wiggle?.ampY ? noise2D("null-y", 2, tSec * f * 0.16) * wiggle.ampY : 0;
  const wr = wiggle?.ampRotate ? noise2D("null-r", tSec * f * 0.14, 3) * wiggle.ampRotate : 0;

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
  const safeFps = Math.max(1, fps);
  const triggerFrame = Math.max(
    0,
    Math.round(((triggerMs - sceneStartMs) / 1000) * safeFps),
  );
  const scaledDur = Math.max(6, Math.round((durationFrames / 30) * safeFps));

  const p = interpolate(
    frame,
    [triggerFrame, triggerFrame + scaledDur],
    [0, 1],
    {
      easing: getEase(curve),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );

  const idleY = noise2D("sat-y", (frame + triggerFrame) / safeFps * 0.75, 0) * floatAmp;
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
