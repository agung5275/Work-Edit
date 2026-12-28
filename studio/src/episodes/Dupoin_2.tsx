import React from "react";
import { Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import { TransitionSeries, TransitionPresentation, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { MintCanvas } from "../components/MintCanvas";
import { DupoinFullBleedOutro, DupoinWatermark } from "../components/DupoinBrandLayer";
import { SyncedPhraseBar, WhisperWord } from "../components/SyncedPhraseBar";
import { SfxCascade, SfxCombo, SfxCue } from "../components/SfxRig";
import { DA, DB, DC, DD, DE, DF } from "../components/Dupoin2Scenes";
import rawCaptions from "./Dupoin_2_captions.json";

const captions = rawCaptions as WhisperWord[];

export const DUPOIN_2_TOTAL_FRAMES = 1690; // 56.33s @ 30fps (VO 55.2s + full-bleed fade outro)

const t = {
  presentation: fade() as unknown as TransitionPresentation<Record<string, unknown>>,
  timing: linearTiming({ durationInFrames: 12 }),
};
const tFadeOutro = {
  presentation: fade() as unknown as TransitionPresentation<Record<string, unknown>>,
  timing: linearTiming({ durationInFrames: 16 }),
};

export const Dupoin_2: React.FC = () => {
  const frame = useCurrentFrame();
  const chromeOpacity = interpolate(frame, [1624, 1640], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
  <MintCanvas>
    <Audio src={staticFile("episodes/Dupoin_2/vo_clean.m4a")} />

    {/* A: stakes */}
    <SfxCombo triggerMs={0} layers={[{ category: "boom", variant: 1 }, { category: "swoosh", variant: 1, offsetFrames: 1 }]} />
    <SfxCascade category="tick" startMs={300} count={8} intervalFrames={10} volume={0.09} />
    <SfxCombo triggerMs={5020} layers={[{ category: "whip", variant: 0 }, { category: "alert", variant: 0, offsetFrames: 2 }]} />
    <SfxCombo triggerMs={6220} layers={[{ category: "cash", variant: 0 }, { category: "pop", variant: 0, offsetFrames: 2 }]} />
    <SfxCombo triggerMs={7440} layers={[{ category: "impactSlam", variant: 1 }, { category: "zap", variant: 0, offsetFrames: 1 }, { category: "glitch", variant: 0, offsetFrames: 3 }]} />

    {/* B: question + head fake A */}
    <SfxCombo triggerMs={9280} layers={[{ category: "swordWhoosh", variant: 0 }, { category: "snap", variant: 0, offsetFrames: 3 }]} />
    <SfxCombo triggerMs={12420} layers={[{ category: "bassWhoosh", variant: 0 }, { category: "bloop", variant: 0, offsetFrames: 3 }]} />
    <SfxCombo triggerMs={15140} layers={[{ category: "alert", variant: 0 }, { category: "tap", variant: 1, offsetFrames: 2 }]} />
    <SfxCombo triggerMs={20060} layers={[{ category: "pop", variant: 1 }, { category: "bell", variant: 0, offsetFrames: 2 }]} />

    {/* C: hati-hati */}
    <SfxCombo triggerMs={21840} layers={[{ category: "glassShatter", variant: 0 }, { category: "impactSlam", variant: 0, offsetFrames: 1 }, { category: "boom", variant: 2, offsetFrames: 2 }]} />
    <SfxCombo triggerMs={23780} layers={[{ category: "scrollClicks", variant: 0 }, { category: "pop", variant: 2, offsetFrames: 2 }]} />
    <SfxCombo triggerMs={25600} layers={[{ category: "scrollClicks", variant: 1 }, { category: "tap", variant: 0, offsetFrames: 2 }]} />
    <SfxCombo triggerMs={27980} layers={[{ category: "zap", variant: 0 }, { category: "alert", variant: 0, offsetFrames: 2 }]} />
    <SfxCombo triggerMs={30040} layers={[{ category: "glitch", variant: 1 }, { category: "snap", variant: 2, offsetFrames: 2 }]} />
    <SfxCombo triggerMs={31480} layers={[{ category: "whip", variant: 1 }, { category: "boom", variant: 0, offsetFrames: 2 }]} />

    {/* D: re-hook */}
    <SfxCombo triggerMs={32480} layers={[{ category: "bassWhoosh", variant: 1 }, { category: "shutter", variant: 0, offsetFrames: 3 }]} />
    <SfxCombo triggerMs={33660} layers={[{ category: "wheelClicks", variant: 0 }, { category: "pop", variant: 0, offsetFrames: 3 }]} />
    <SfxCombo triggerMs={36880} layers={[{ category: "paperTear", variant: 0 }, { category: "alert", variant: 0, offsetFrames: 2 }]} />
    <SfxCombo triggerMs={37980} layers={[{ category: "success", variant: 2 }, { category: "pop", variant: 1, offsetFrames: 2 }]} />

    {/* E: Dupoin bento */}
    <SfxCombo triggerMs={39360} layers={[{ category: "swoosh", variant: 0 }, { category: "boom", variant: 3, offsetFrames: 2 }, { category: "sparkle", variant: 2, offsetFrames: 4 }]} />
    <SfxCombo triggerMs={43180} layers={[{ category: "cash", variant: 0 }, { category: "bell", variant: 1, offsetFrames: 2 }]} />
    <SfxCascade category="tick" startMs={43200} count={10} intervalFrames={3} volume={0.09} />
    <SfxCombo triggerMs={44680} layers={[{ category: "mouseClick", variant: 0 }, { category: "softNotif", variant: 0, offsetFrames: 2 }]} />
    <SfxCombo triggerMs={46800} layers={[{ category: "typing", variant: 1 }, { category: "success", variant: 2, offsetFrames: 4 }]} />
    <SfxCombo triggerMs={47620} layers={[{ category: "success", variant: 0 }, { category: "snap", variant: 0, offsetFrames: 1 }, { category: "sparkle", variant: 1, offsetFrames: 3 }]} />

    {/* F: CTA */}
    <SfxCombo triggerMs={48660} layers={[{ category: "whip", variant: 0 }, { category: "pop", variant: 0, offsetFrames: 2 }]} />
    <SfxCombo triggerMs={50620} layers={[{ category: "mouseClick", variant: 1 }, { category: "success", variant: 1, offsetFrames: 2 }, { category: "sparkle", variant: 0, offsetFrames: 4 }]} />
    <SfxCue category="chime" triggerMs={53000} variant={2} volume={0.14} />

    <TransitionSeries>
      <TransitionSeries.Sequence durationInFrames={282}>
        <DA sceneStartMs={0} durationInFrames={282} />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={t.presentation} timing={t.timing} />
      <TransitionSeries.Sequence durationInFrames={396}>
        <DB sceneStartMs={9000} durationInFrames={396} />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={t.presentation} timing={t.timing} />
      <TransitionSeries.Sequence durationInFrames={333}>
        <DC sceneStartMs={21800} durationInFrames={333} />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={t.presentation} timing={t.timing} />
      <TransitionSeries.Sequence durationInFrames={210}>
        <DD sceneStartMs={32500} durationInFrames={210} />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={t.presentation} timing={t.timing} />
      <TransitionSeries.Sequence durationInFrames={297}>
        <DE sceneStartMs={39100} durationInFrames={297} />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={t.presentation} timing={t.timing} />
      <TransitionSeries.Sequence durationInFrames={198}>
        <DF sceneStartMs={48600} durationInFrames={198} />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={tFadeOutro.presentation} timing={tFadeOutro.timing} />
      <TransitionSeries.Sequence durationInFrames={50}>
        <DupoinFullBleedOutro />
      </TransitionSeries.Sequence>
    </TransitionSeries>

    <DupoinWatermark opacity={chromeOpacity} />

    <div style={{ opacity: chromeOpacity }}>
      <SyncedPhraseBar words={captions} variant="auto" />
    </div>
  </MintCanvas>
  );
};
