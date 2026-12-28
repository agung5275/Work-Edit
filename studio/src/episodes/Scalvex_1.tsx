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
  Beat1HookGap,
  Beat2AiZeroFee,
  Beat3GlobalTrust,
  Beat4OrderLevels3Sec,
  Beat5BullBear3Sec,
  Beat6RealtimeScanner,
  Beat7ThreeEngines,
  Beat8NoPanic24H,
  Beat9Proof5Days,
} from "../components/Scalvex1Scenes";
import rawCaptions from "./Scalvex_1_captions.json";

const captions = rawCaptions as WhisperWord[];

export const SCALVEX_1_TOTAL_FRAMES = 1804; // 60.13s @ 30fps (59.0s + full-bleed fade outro)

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

export const Scalvex_1: React.FC = () => {
  const frame = useCurrentFrame();
  const chromeOpacity = interpolate(frame, [1738, 1754], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const t1 = makeTransition("flip");
  const t2 = makeTransition("wipeBL");
  const t3 = makeTransition("slideB");
  const t4 = makeTransition("clock");
  const t5 = makeTransition("slideR");
  const t6 = makeTransition("flip");
  const t7 = makeTransition("wipeBL");
  const t8 = makeTransition("slideB");
  const tFadeOutro = {
    presentation: fade() as unknown as TransitionPresentation<Record<string, unknown>>,
    timing: linearTiming({ durationInFrames: 16 }),
  };

  return (
    <MintCanvas>
      {/* Clean Normalized Voice Over (-14 LUFS) */}
      <Audio src={staticFile("episodes/Scalvex_1/vo_clean.m4a")} />

      {/* Layered Non-Monotonous SFX */}
      <SfxCue category="subImpact" triggerMs={0} variant={0} />
      <SfxCue category="alert" triggerMs={1440} variant={0} />
      <SfxCue category="pop" triggerMs={3660} variant={0} />

      <SfxCue category="whip" triggerMs={6030} variant={0} />
      <SfxCue category="pop" triggerMs={6200} variant={1} />
      <SfxCue category="chime" triggerMs={12100} variant={0} />
      <SfxCue category="chime" triggerMs={13300} variant={1} />

      <SfxCue category="page" triggerMs={14630} variant={0} />
      <SfxCascade category="tick" startMs={15800} count={6} intervalFrames={7} />

      <SfxCue category="whoosh" triggerMs={19730} variant={0} />
      <SfxCue category="pop" triggerMs={21100} variant={0} />
      <SfxCue category="pop" triggerMs={22000} variant={1} />
      <SfxCue category="pop" triggerMs={22740} variant={2} />
      <SfxCue category="chime" triggerMs={23500} variant={2} />
      <SfxCascade category="tick" startMs={24100} count={5} intervalFrames={6} />

      <SfxCue category="whip" triggerMs={26300} variant={1} />
      <SfxCue category="riser" triggerMs={27600} variant={0} />
      <SfxCue category="pop" triggerMs={29900} variant={1} />
      <SfxCue category="alert" triggerMs={30900} variant={1} />

      <SfxCue category="page" triggerMs={31900} variant={1} />
      <SfxCue category="tap" triggerMs={34600} variant={0} />

      <SfxCue category="whoosh" triggerMs={36360} variant={1} />
      <SfxCue category="tap" triggerMs={36500} variant={1} />
      <SfxCue category="pop" triggerMs={39800} variant={2} />
      <SfxCue category="pop" triggerMs={41450} variant={0} />

      <SfxCue category="whip" triggerMs={43330} variant={2} />
      <SfxCue category="tap" triggerMs={44600} variant={0} />
      <SfxCue category="chime" triggerMs={46400} variant={1} />

      <SfxCue category="whoosh" triggerMs={49200} variant={2} />
      <SfxCue category="pop" triggerMs={49600} variant={1} />
      <SfxCascade category="pop" startMs={55300} count={5} intervalFrames={9} />
      <SfxCue category="tap" triggerMs={56800} variant={2} />
      <SfxCue category="chime" triggerMs={56950} variant={2} />

      {/* Main Visual Stage with Varied Dynamic Transitions */}
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={191}>
          <Beat1HookGap sceneStartMs={0} durationInFrames={191} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={t1.presentation}
          timing={t1.timing}
        />

        <TransitionSeries.Sequence durationInFrames={268}>
          <Beat2AiZeroFee sceneStartMs={6033} durationInFrames={268} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={t2.presentation}
          timing={t2.timing}
        />

        <TransitionSeries.Sequence durationInFrames={163}>
          <Beat3GlobalTrust sceneStartMs={14633} durationInFrames={163} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={t3.presentation}
          timing={t3.timing}
        />

        <TransitionSeries.Sequence durationInFrames={207}>
          <Beat4OrderLevels3Sec sceneStartMs={19733} durationInFrames={207} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={t4.presentation}
          timing={t4.timing}
        />

        <TransitionSeries.Sequence durationInFrames={178}>
          <Beat5BullBear3Sec sceneStartMs={26300} durationInFrames={178} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={t5.presentation}
          timing={t5.timing}
        />

        <TransitionSeries.Sequence durationInFrames={144}>
          <Beat6RealtimeScanner sceneStartMs={31900} durationInFrames={144} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={t6.presentation}
          timing={t6.timing}
        />

        <TransitionSeries.Sequence durationInFrames={219}>
          <Beat7ThreeEngines sceneStartMs={36367} durationInFrames={219} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={t7.presentation}
          timing={t7.timing}
        />

        <TransitionSeries.Sequence durationInFrames={186}>
          <Beat8NoPanic24H sceneStartMs={43333} durationInFrames={186} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={t8.presentation}
          timing={t8.timing}
        />

        <TransitionSeries.Sequence durationInFrames={294}>
          <Beat9Proof5Days sceneStartMs={49200} durationInFrames={294} />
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

      {/* Consistent Clean Interactive Captions */}
      <div style={{ opacity: chromeOpacity }}>
        <SyncedPhraseBar words={captions} variant="auto" />
      </div>
    </MintCanvas>
  );
};
