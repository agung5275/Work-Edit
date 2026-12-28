import React from "react";
import { Audio, Sequence, staticFile, useVideoConfig } from "remotion";

export type SfxCategory =
  | "pop"
  | "tap"
  | "tick"
  | "whoosh"
  | "whip"
  | "subImpact"
  | "chime"
  | "riser"
  | "alert"
  | "page"
  | "cash"
  | "shutter"
  | "glitch"
  | "paperTear"
  | "typing"
  | "sparkle"
  | "boom"
  | "snap"
  | "success"
  | "impactSlam"
  | "glassShatter"
  | "bassWhoosh"
  | "swoosh"
  | "riserSciFi"
  | "swordWhoosh"
  | "zap"
  | "bell"
  | "bloop"
  | "scrollClicks"
  | "wheelClicks"
  | "mouseClick"
  | "softNotif";

const SFX_VARIANTS: Record<SfxCategory, string[]> = {
  pop: ["sfx/Crisp Single Pop.mp3", "sfx/Bouncy Liquid Pop.mp3", "sfx/pop_glass_1.wav", "sfx/pop_glass_2.wav"],
  tap: ["sfx/Crisp Mouse Click.mp3", "sfx/tap_soft_1.wav", "sfx/tap_soft_2.wav", "sfx/switch.wav"],
  tick: ["sfx/tick_counter_1.wav", "sfx/tick_counter_2.wav"],
  whoosh: ["sfx/Fast Transition Whoosh.mp3", "sfx/Deep Cinematic Whoosh.mp3", "sfx/whoosh_silk_1.wav"],
  whip: ["sfx/Quick Whip Snap.mp3", "sfx/whip_camera_1.wav", "sfx/whip_camera_2.wav"],
  subImpact: ["sfx/Cinematic Sub Boom.mp3", "sfx/sub_impact_soft.wav"],
  chime: ["sfx/Two-Tone Magic Ding.mp3", "sfx/chime_mint_1.wav", "sfx/chime_mint_2.wav", "sfx/ding.wav"],
  riser: ["sfx/Sci-Fi Rising Whoosh.mp3", "sfx/riser_subtle.wav"],
  alert: ["sfx/alert_muted.wav"],
  page: ["sfx/Paper Page Flip.mp3", "sfx/page-turn.wav"],
  cash: ["sfx/Cash Register Cha Ching.mp3"],
  shutter: ["sfx/Camera Shutter Click.mp3", "sfx/Camera Flash Charge.mp3"],
  glitch: ["sfx/Digital Data Glitch.mp3", "sfx/Digital Glitch Burst.mp3", "sfx/Electric Zap Crackle.mp3"],
  paperTear: ["sfx/Paper Tear Rip.mp3", "sfx/Paper Page Flip.mp3", "sfx/Paper Crumple Crinkle.mp3"],
  typing: ["sfx/Mechanical Keyboard Typing.mp3", "sfx/Fast Keyboard Typing.mp3", "sfx/Rapid Mechanical Clicks.mp3"],
  sparkle: ["sfx/Ascending Magic Sparkle.mp3", "sfx/Fairy Dust Sparkle.mp3", "sfx/Magic Sparkle Chime.mp3"],
  boom: ["sfx/Cinematic Bass Boom.mp3", "sfx/Cinematic Sub Boom.mp3", "sfx/Deep Bass Drop.mp3", "sfx/Heavy Cinematic Boom.mp3"],
  snap: ["sfx/Crisp Finger Snap.mp3", "sfx/Snappy Wood Tap.mp3", "sfx/Crisp Mouse Click.mp3"],
  success: ["sfx/Success Arpeggio Chime.mp3", "sfx/Success Chime Ding.mp3", "sfx/Ascending UI Chime.mp3"],
  impactSlam: ["sfx/Heavy Impact Slam.mp3", "sfx/Heavy Punch Impact.mp3"],
  glassShatter: ["sfx/Glass Shatter Crash.mp3", "sfx/Glass Shatter.mp3"],
  bassWhoosh: ["sfx/Cinematic Bass Whoosh.mp3", "sfx/Deep Cinematic Whoosh.mp3"],
  swoosh: ["sfx/Fast Transition Swoosh.mp3", "sfx/Fast Transition Whoosh.mp3"],
  riserSciFi: ["sfx/Sci-Fi Rising Whoosh.mp3"],
  swordWhoosh: ["sfx/Sword Slash Whoosh.mp3"],
  zap: ["sfx/Electric Zap Crackle.mp3"],
  bell: ["sfx/Notification Bell Ding.mp3", "sfx/Crisp Bell Ding.mp3"],
  bloop: ["sfx/Digital UI Bloop.mp3", "sfx/Bouncy Liquid Pop.mp3"],
  scrollClicks: ["sfx/Rapid Scroll Clicks.mp3", "sfx/Rapid Mechanical Clicks.mp3"],
  wheelClicks: ["sfx/Spinning Wheel Clicks.mp3"],
  mouseClick: ["sfx/Double UI Click.mp3", "sfx/Crisp Mouse Click.mp3"],
  softNotif: ["sfx/Soft UI Notification.mp3"],
};

const DEFAULT_VOLUME: Record<SfxCategory, number> = {
  pop: 0.17,
  tap: 0.16,
  tick: 0.11,
  whoosh: 0.15,
  whip: 0.18,
  subImpact: 0.20,
  chime: 0.15,
  riser: 0.14,
  alert: 0.16,
  page: 0.16,
  cash: 0.16,
  shutter: 0.16,
  glitch: 0.14,
  paperTear: 0.16,
  typing: 0.13,
  sparkle: 0.15,
  boom: 0.19,
  snap: 0.17,
  success: 0.16,
  impactSlam: 0.18,
  glassShatter: 0.16,
  bassWhoosh: 0.16,
  swoosh: 0.15,
  riserSciFi: 0.14,
  swordWhoosh: 0.15,
  zap: 0.14,
  bell: 0.15,
  bloop: 0.15,
  scrollClicks: 0.13,
  wheelClicks: 0.14,
  mouseClick: 0.16,
  softNotif: 0.15,
};

/**
 * Plays an organic, non-monotonous SFX cue synced to either `frame` or VO `triggerMs`.
 * Automatically rotates through multi-variant studio SFX files and applies subtle
 * pitch (`playbackRate`) micro-variation so repeated UI interactions never sound robotic.
 */
export const SfxCue: React.FC<{
  category: SfxCategory;
  /** Exact frame (overrides triggerMs if set). */
  frame?: number;
  /** Spoken VO timestamp in milliseconds. */
  triggerMs?: number;
  /** Offset in ms when nested inside a Sequence starting at `sceneStartMs`. */
  sceneStartMs?: number;
  /** Pick a deterministic variant index so consecutive cues alternate naturally. */
  variant?: number;
  /** Override base volume (kept conservative ~0.11 - 0.24 so VO stays dominant). */
  volume?: number;
  /** Subtle playbackRate override; defaults to micro-variation based on variant. */
  playbackRate?: number;
  durationInFrames?: number;
}> = ({
  category,
  frame,
  triggerMs = 0,
  sceneStartMs = 0,
  variant = 0,
  volume,
  playbackRate,
  durationInFrames = 30,
}) => {
  const { fps } = useVideoConfig();
  const safeFps = Math.max(1, fps);
  const scaleFrames = (f30: number) => Math.max(1, Math.round((f30 / 30) * safeFps));
  const list = SFX_VARIANTS[category];
  const file = list[Math.abs(variant) % list.length];
  const startFrame =
    typeof frame === "number"
      ? Math.max(0, Math.round(frame))
      : Math.max(0, Math.round(((triggerMs - sceneStartMs) / 1000) * safeFps));

  // Subtle deterministic pitch/volume breathing (+-5%)
  const pitchOffsets = [1.0, 0.96, 1.05, 0.93, 1.08];
  const resolvedRate =
    playbackRate ?? pitchOffsets[Math.abs(variant) % pitchOffsets.length];
  const resolvedVol = volume ?? DEFAULT_VOLUME[category];

  return (
    <Sequence from={startFrame} durationInFrames={scaleFrames(durationInFrames)}>
      <Audio
        src={staticFile(file)}
        volume={resolvedVol}
        playbackRate={resolvedRate}
      />
    </Sequence>
  );
};

/**
 * Emits a rhythmic ascending tick/pop burst (great for calendar ripples, counters, or chart steps).
 */
export const SfxCascade: React.FC<{
  category?: "tick" | "pop" | "tap";
  startMs: number;
  sceneStartMs?: number;
  count: number;
  intervalFrames?: number;
  volume?: number;
}> = ({
  category = "tick",
  startMs,
  sceneStartMs = 0,
  count,
  intervalFrames = 3,
  volume,
}) => {
  const { fps } = useVideoConfig();
  const safeFps = Math.max(1, fps);
  const scaledInterval = Math.max(1, Math.round((intervalFrames / 30) * safeFps));
  const baseFrame = Math.max(
    0,
    Math.round(((startMs - sceneStartMs) / 1000) * safeFps),
  );

  return (
    <>
      {Array.from({ length: count }).map((_, idx) => {
        const pitchRamp = 0.94 + (idx / Math.max(1, count - 1)) * 0.16;
        return (
          <SfxCue
            key={idx}
            category={category}
            frame={baseFrame + idx * scaledInterval}
            variant={idx}
            playbackRate={pitchRamp}
            volume={volume}
            durationInFrames={12}
          />
        );
      })}
    </>
  );
};

export type SfxComboLayer = {
  category: SfxCategory;
  offsetFrames?: number;
  variant?: number;
  volume?: number;
  playbackRate?: number;
  durationInFrames?: number;
};

/**
 * Plays a stacked multi-layer SFX combo (e.g. Whoosh + Impact + Snap/Sparkle)
 * with slightly lowered per-layer gain so stacked SFX sound rich without masking VO.
 */
export const SfxCombo: React.FC<{
  triggerMs: number;
  sceneStartMs?: number;
  layers: SfxComboLayer[];
}> = ({ triggerMs, sceneStartMs = 0, layers }) => {
  const { fps } = useVideoConfig();
  const safeFps = Math.max(1, fps);
  const baseFrame = Math.max(
    0,
    Math.round(((triggerMs - sceneStartMs) / 1000) * safeFps),
  );
  // Attenuate slightly per layer count so 3-layer combos stay balanced under -14 LUFS VO
  const atten = layers.length >= 3 ? 0.78 : layers.length === 2 ? 0.88 : 1;

  return (
    <>
      {layers.map((layer, idx) => {
        const defaultVol = DEFAULT_VOLUME[layer.category];
        const vol = (layer.volume ?? defaultVol) * atten;
        const scaledOffset = Math.round(((layer.offsetFrames ?? 0) / 30) * safeFps);
        return (
          <SfxCue
            key={idx}
            category={layer.category}
            frame={Math.max(0, baseFrame + scaledOffset)}
            variant={layer.variant ?? idx}
            volume={vol}
            playbackRate={layer.playbackRate}
            durationInFrames={layer.durationInFrames ?? 48}
          />
        );
      })}
    </>
  );
};
