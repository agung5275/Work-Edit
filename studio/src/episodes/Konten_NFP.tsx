import React from "react";
import { Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import { TransitionSeries, TransitionPresentation, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { MintCanvas } from "../components/MintCanvas";
import { DupoinFullBleedOutro, DupoinWatermark } from "../components/DupoinBrandLayer";
import { getCreativeTransition } from "../components/MotionPrimitives";
import { SyncedPhraseBar, WhisperWord } from "../components/SyncedPhraseBar";
import { SfxCascade, SfxCue } from "../components/SfxRig";
import {
  Beat1NfpHook,
  Beat2DefinitionBento,
  Beat3CalendarWatch,
  Beat4FedPipelineGauge,
  Beat5BeatForecastBar,
  Beat6UsdUpGoldDown,
  Beat7DovishGoldRally,
  Beat8ThreeDataChecklist,
  Beat9CtaFollow,
} from "../components/NfpScenes";
import rawCaptions from "./Konten_NFP_captions.json";

const captions = rawCaptions as WhisperWord[];

export const KONTEN_NFP_TOTAL_FRAMES = 2179; // 72.63s @ 30fps (VO = 71.5s + full-bleed fade outro)

export const Konten_NFP: React.FC = () => {
  const frame = useCurrentFrame();
  const chromeOpacity = interpolate(frame, [2113, 2129], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const t1 = getCreativeTransition(0); // slide from-right
  const t2 = getCreativeTransition(1); // wipe from-bottom-left
  const t3 = getCreativeTransition(2); // slide from-bottom
  const t4 = getCreativeTransition(3); // fade
  const t5 = getCreativeTransition(0); // slide from-right
  const t6 = getCreativeTransition(1); // wipe from-bottom-left
  const t7 = getCreativeTransition(2); // slide from-bottom
  const t8 = getCreativeTransition(3); // fade
  const tFadeOutro = {
    presentation: fade() as unknown as TransitionPresentation<Record<string, unknown>>,
    timing: linearTiming({ durationInFrames: 16 }),
  };

  return (
    <MintCanvas>
      {/* Normalized Clean Voice Over (-14 LUFS) */}
      <Audio src={staticFile("episodes/Konten_NFP/vo_clean.m4a")} />

      {/* Layered Non-Monotonous SFX Synced to VO & Visual Events */}
      {/* Beat 1 */}
      <SfxCue category="subImpact" triggerMs={0} variant={0} />
      <SfxCue category="pop" triggerMs={1100} variant={0} />
      <SfxCue category="riser" triggerMs={2800} variant={0} />
      <SfxCue category="alert" triggerMs={4700} variant={0} />
      <SfxCue category="chime" triggerMs={6160} variant={0} />

      {/* Beat 2 */}
      <SfxCue category="whip" triggerMs={7220} variant={0} />
      <SfxCue category="pop" triggerMs={7320} variant={1} />
      <SfxCascade category="tick" startMs={10960} count={6} intervalFrames={6} />
      <SfxCue category="alert" triggerMs={14460} variant={1} />

      {/* Beat 3 */}
      <SfxCue category="page" triggerMs={15760} variant={0} />
      <SfxCascade category="tick" startMs={16300} count={4} intervalFrames={4} />
      <SfxCue category="tap" triggerMs={17200} variant={1} />
      <SfxCue category="pop" triggerMs={19080} variant={2} />
      <SfxCue category="pop" triggerMs={20400} variant={0} />

      {/* Beat 4 */}
      <SfxCue category="whoosh" triggerMs={21800} variant={0} />
      <SfxCue category="pop" triggerMs={24400} variant={1} />
      <SfxCue category="tap" triggerMs={26900} variant={2} />
      <SfxCue category="chime" triggerMs={27800} variant={1} />

      {/* Beat 5 */}
      <SfxCue category="whip" triggerMs={29660} variant={1} />
      <SfxCue category="pop" triggerMs={31660} variant={2} />
      <SfxCascade category="tick" startMs={32300} count={6} intervalFrames={5} />
      <SfxCue category="chime" triggerMs={35200} variant={2} />

      {/* Beat 6 */}
      <SfxCue category="whoosh" triggerMs={38060} variant={1} />
      <SfxCue category="subImpact" triggerMs={38220} variant={0} />
      <SfxCue category="pop" triggerMs={41800} variant={0} />
      <SfxCue category="alert" triggerMs={44000} variant={0} />

      {/* Beat 7 */}
      <SfxCue category="whip" triggerMs={45800} variant={2} />
      <SfxCue category="pop" triggerMs={46000} variant={1} />
      <SfxCue category="tap" triggerMs={50200} variant={0} />
      <SfxCue category="riser" triggerMs={52100} variant={0} />
      <SfxCue category="chime" triggerMs={52900} variant={0} />

      {/* Beat 8 */}
      <SfxCue category="page" triggerMs={54420} variant={1} />
      <SfxCue category="pop" triggerMs={56400} variant={0} />
      <SfxCue category="pop" triggerMs={57580} variant={1} />
      <SfxCue category="pop" triggerMs={58600} variant={2} />
      <SfxCue category="chime" triggerMs={60200} variant={1} />

      {/* Beat 9 */}
      <SfxCue category="whoosh" triggerMs={61460} variant={2} />
      <SfxCue category="alert" triggerMs={61600} variant={1} />
      <SfxCue category="pop" triggerMs={65500} variant={0} />
      <SfxCue category="tap" triggerMs={66850} variant={2} />
      <SfxCue category="chime" triggerMs={67000} variant={2} />

      {/* Main Visual Stage with Varied 10-Frame Transitions */}
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={227}>
          <Beat1NfpHook sceneStartMs={0} durationInFrames={227} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={t1.presentation}
          timing={t1.timing}
        />

        <TransitionSeries.Sequence durationInFrames={266}>
          <Beat2DefinitionBento sceneStartMs={7233} durationInFrames={266} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={t2.presentation}
          timing={t2.timing}
        />

        <TransitionSeries.Sequence durationInFrames={191}>
          <Beat3CalendarWatch sceneStartMs={15767} durationInFrames={191} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={t3.presentation}
          timing={t3.timing}
        />

        <TransitionSeries.Sequence durationInFrames={246}>
          <Beat4FedPipelineGauge sceneStartMs={21800} durationInFrames={246} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={t4.presentation}
          timing={t4.timing}
        />

        <TransitionSeries.Sequence durationInFrames={262}>
          <Beat5BeatForecastBar sceneStartMs={29667} durationInFrames={262} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={t5.presentation}
          timing={t5.timing}
        />

        <TransitionSeries.Sequence durationInFrames={242}>
          <Beat6UsdUpGoldDown sceneStartMs={38067} durationInFrames={242} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={t6.presentation}
          timing={t6.timing}
        />

        <TransitionSeries.Sequence durationInFrames={269}>
          <Beat7DovishGoldRally sceneStartMs={45800} durationInFrames={269} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={t7.presentation}
          timing={t7.timing}
        />

        <TransitionSeries.Sequence durationInFrames={221}>
          <Beat8ThreeDataChecklist sceneStartMs={54433} durationInFrames={221} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={t8.presentation}
          timing={t8.timing}
        />

        <TransitionSeries.Sequence durationInFrames={301}>
          <Beat9CtaFollow sceneStartMs={61467} durationInFrames={301} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={tFadeOutro.presentation}
          timing={tFadeOutro.timing}
        />
        <TransitionSeries.Sequence durationInFrames={50}>
          <DupoinFullBleedOutro />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      <DupoinWatermark opacity={chromeOpacity} />

      {/* Clean Kinetic Captions (No chunky background boxes) */}
      <div style={{ opacity: chromeOpacity }}>
        <SyncedPhraseBar words={captions} variant="auto" />
      </div>
    </MintCanvas>
  );
};
