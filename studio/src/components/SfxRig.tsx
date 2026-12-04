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
  | "page";

const SFX_VARIANTS: Record<SfxCategory, string[]> = {
  pop: ["sfx/pop_glass_1.wav", "sfx/pop_glass_2.wav", "sfx/pop_glass_3.wav"],
  tap: ["sfx/tap_soft_1.wav", "sfx/tap_soft_2.wav", "sfx/switch.wav"],
  tick: ["sfx/tick_counter_1.wav", "sfx/tick_counter_2.wav"],
  whoosh: ["sfx/whoosh_silk_1.wav", "sfx/whoosh_silk_2.wav", "sfx/whoosh.wav"],
  whip: ["sfx/whip_camera_1.wav", "sfx/whip_camera_2.wav", "sfx/whip.wav"],
  subImpact: ["sfx/sub_impact_soft.wav"],
  chime: ["sfx/chime_mint_1.wav", "sfx/chime_mint_2.wav", "sfx/ding.wav"],
  riser: ["sfx/riser_subtle.wav"],
  alert: ["sfx/alert_muted.wav"],
  page: ["sfx/page-turn.wav", "sfx/whoosh_silk_1.wav"],
};

const DEFAULT_VOLUME: Record<SfxCategory, number> = {
  pop: 0.19,
  tap: 0.17,
  tick: 0.11,
  whoosh: 0.18,
  whip: 0.21,
  subImpact: 0.23,
  chime: 0.16,
  riser: 0.15,
  alert: 0.18,
  page: 0.17,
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
  const list = SFX_VARIANTS[category];
  const file = list[Math.abs(variant) % list.length];
  const startFrame =
    typeof frame === "number"
      ? Math.max(0, Math.round(frame))
      : Math.max(0, Math.round(((triggerMs - sceneStartMs) / 1000) * fps));

  // Subtle deterministic pitch/volume breathing (+-5%)
  const pitchOffsets = [1.0, 0.96, 1.05, 0.93, 1.08];
  const resolvedRate =
    playbackRate ?? pitchOffsets[Math.abs(variant) % pitchOffsets.length];
  const resolvedVol = volume ?? DEFAULT_VOLUME[category];

  return (
    <Sequence from={startFrame} durationInFrames={durationInFrames}>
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
  const baseFrame = Math.max(
    0,
    Math.round(((startMs - sceneStartMs) / 1000) * fps),
  );

  return (
    <>
      {Array.from({ length: count }).map((_, idx) => {
        const pitchRamp = 0.94 + (idx / Math.max(1, count - 1)) * 0.16;
        return (
          <SfxCue
            key={idx}
            category={category}
            frame={baseFrame + idx * intervalFrames}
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
