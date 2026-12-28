import React from "react";
import { Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import {
  TransitionSeries,
  TransitionPresentation,
  linearTiming,
  springTiming,
} from "@remotion/transitions";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import { flip } from "@remotion/transitions/flip";
import { fade } from "@remotion/transitions/fade";
import { clockWipe } from "@remotion/transitions/clock-wipe";
import { MintCanvas } from "../components/MintCanvas";
import { ScalvexFullBleedOutro, ScalvexWatermark } from "../components/ScalvexBrandLayer";
import { SyncedPhraseBar, WhisperWord } from "../components/SyncedPhraseBar";
import { SfxCascade, SfxCue } from "../components/SfxRig";
import {
  Beat1TwoEventsCompass,
  Beat2Fomc95Ring,
  Beat3FedToneSeesaw,
  Beat4CpiThermometer,
  Beat5WibWatchDials,
  Beat6BookmarkAndSl,
} from "../components/Scalvex2Scenes";
import rawCaptions from "./Scalvex_2_captions.json";

const captions = rawCaptions as WhisperWord[];

export const SCALVEX_2_TOTAL_FRAMES = 1630; // 54.33s @ 30fps (53.2s + full-bleed fade outro)

function makeTransition(kind: "slideR" | "wipeBL" | "flip" | "clock" | "slideB") {
  if (kind === "slideR") {
    return {
      presentation: slide({ direction: "from-right" }) as unknown as TransitionPresentation<Record<string, unknown>>,
      timing: springTiming({ config: { damping: 200 }, durationInFrames: 10 }),
    };
  }
  if (kind === "wipeBL") {
    return {
      presentation: wipe({ direction: "from-bottom-left" }) as unknown as TransitionPresentation<Record<string, unknown>>,
      timing: linearTiming({ durationInFrames: 10 }),
    };
  }
  if (kind === "flip") {
    return {
      presentation: flip({ direction: "from-right" }) as unknown as TransitionPresentation<Record<string, unknown>>,
      timing: springTiming({ config: { damping: 180 }, durationInFrames: 10 }),
    };
  }
  if (kind === "clock") {
    return {
      presentation: clockWipe({ width: 1080, height: 1920 }) as unknown as TransitionPresentation<Record<string, unknown>>,
      timing: linearTiming({ durationInFrames: 10 }),
    };
  }
  return {
    presentation: slide({ direction: "from-bottom" }) as unknown as TransitionPresentation<Record<string, unknown>>,
    timing: springTiming({ config: { damping: 200 }, durationInFrames: 10 }),
  };
}

export const Scalvex_2: React.FC = () => {
  const frame = useCurrentFrame();
  const chromeOpacity = interpolate(frame, [1564, 1580], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const t1 = makeTransition("flip");
  const t2 = makeTransition("wipeBL");
  const t3 = makeTransition("clock");
  const t4 = makeTransition("slideR");
  const t5 = makeTransition("slideB");
  const tFadeOutro = {
    presentation: fade() as unknown as TransitionPresentation<Record<string, unknown>>,
    timing: linearTiming({ durationInFrames: 16 }),
  };

  return (
    <MintCanvas>
      {/* Clean Normalized Voice Over (-14 LUFS) */}
      <Audio src={staticFile("episodes/Scalvex_2/vo_clean.m4a")} />

      {/* Layered Non-Monotonous SFX */}
      <SfxCue category="subImpact" triggerMs={0} variant={0} />
      <SfxCue category="pop" triggerMs={1850} variant={0} />
      <SfxCue category="pop" triggerMs={2550} variant={1} />
      <SfxCue category="tap" triggerMs={3700} variant={0} />

      <SfxCue category="whip" triggerMs={5030} variant={0} />
      <SfxCue category="page" triggerMs={5300} variant={0} />
      <SfxCascade category="tick" startMs={10200} count={6} intervalFrames={7} />
      <SfxCue category="chime" triggerMs={12400} variant={0} />

      <SfxCue category="whoosh" triggerMs={13900} variant={0} />
      <SfxCue category="alert" triggerMs={17380} variant={0} />
      <SfxCue category="chime" triggerMs={21220} variant={1} />

      <SfxCue category="page" triggerMs={23460} variant={1} />
      <SfxCue category="alert" triggerMs={27860} variant={1} />
      <SfxCue category="riser" triggerMs={30700} variant={0} />
      <SfxCue category="chime" triggerMs={32380} variant={2} />

      <SfxCue category="whip" triggerMs={33900} variant={1} />
      <SfxCascade category="tick" startMs={34600} count={4} intervalFrames={5} />
      <SfxCue category="whoosh" triggerMs={39300} variant={1} />
      <SfxCascade category="tick" startMs={39500} count={4} intervalFrames={5} />

      <SfxCue category="whip" triggerMs={44060} variant={2} />
      <SfxCue category="pop" triggerMs={44780} variant={0} />
      <SfxCue category="pop" triggerMs={45380} variant={2} />
      <SfxCue category="tap" triggerMs={46700} variant={1} />
      <SfxCue category="tap" triggerMs={51200} variant={2} />
      <SfxCue category="chime" triggerMs={51350} variant={1} />

      {/* Main Stage with Diverse Transitions */}
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={161}>
          <Beat1TwoEventsCompass sceneStartMs={0} durationInFrames={161} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={t1.presentation}
          timing={t1.timing}
        />

        <TransitionSeries.Sequence durationInFrames={276}>
          <Beat2Fomc95Ring sceneStartMs={5033} durationInFrames={276} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={t2.presentation}
          timing={t2.timing}
        />

        <TransitionSeries.Sequence durationInFrames={297}>
          <Beat3FedToneSeesaw sceneStartMs={13900} durationInFrames={297} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={t3.presentation}
          timing={t3.timing}
        />

        <TransitionSeries.Sequence durationInFrames={323}>
          <Beat4CpiThermometer sceneStartMs={23467} durationInFrames={323} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={t4.presentation}
          timing={t4.timing}
        />

        <TransitionSeries.Sequence durationInFrames={315}>
          <Beat5WibWatchDials sceneStartMs={33900} durationInFrames={315} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={t5.presentation}
          timing={t5.timing}
        />

        <TransitionSeries.Sequence durationInFrames={274}>
          <Beat6BookmarkAndSl sceneStartMs={44067} durationInFrames={274} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={tFadeOutro.presentation}
          timing={tFadeOutro.timing}
        />
        <TransitionSeries.Sequence durationInFrames={50}>
          <ScalvexFullBleedOutro />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      <ScalvexWatermark opacity={chromeOpacity} />

      {/* Clean Kinetic Captions */}
      <div style={{ opacity: chromeOpacity }}>
        <SyncedPhraseBar words={captions} variant="auto" />
      </div>
    </MintCanvas>
  );
};
