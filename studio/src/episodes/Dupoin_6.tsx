import React from "react";
import { Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import { TransitionSeries, TransitionPresentation, linearTiming } from "@remotion/transitions";
import { slide } from "@remotion/transitions/slide";
import { flip } from "@remotion/transitions/flip";
import { wipe } from "@remotion/transitions/wipe";
import { fade } from "@remotion/transitions/fade";
import { MintCanvas } from "../components/MintCanvas";
import { SyncedPhraseBar, WhisperWord } from "../components/SyncedPhraseBar";
import { SfxCascade, SfxCombo, SfxCue } from "../components/SfxRig";
import { D6A, D6B, D6C, D6D, D6E, D6F, D6Outro } from "../components/Dupoin6Scenes";
import { DupoinWatermark } from "../components/DupoinBrandLayer";
import rawCaptions from "./Dupoin_6_captions.json";

const captions = rawCaptions as WhisperWord[];

export const DUPOIN_6_TOTAL_FRAMES = 1475; // 49.17s @ 30fps (47.5s VO + 1.67s fade outro)

const tSlide = {
  presentation: slide({ direction: "from-right" }) as unknown as TransitionPresentation<Record<string, unknown>>,
  timing: linearTiming({ durationInFrames: 12 }),
};
const tFlip = {
  presentation: flip({ direction: "from-left" }) as unknown as TransitionPresentation<Record<string, unknown>>,
  timing: linearTiming({ durationInFrames: 14 }),
};
const tWipe = {
  presentation: wipe({ direction: "from-bottom" }) as unknown as TransitionPresentation<Record<string, unknown>>,
  timing: linearTiming({ durationInFrames: 12 }),
};
const tFadeOutro = {
  presentation: fade() as unknown as TransitionPresentation<Record<string, unknown>>,
  timing: linearTiming({ durationInFrames: 16 }),
};

export const Dupoin_6: React.FC = () => {
  const frame = useCurrentFrame();
  const chromeOpacity = interpolate(frame, [1406, 1422], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <MintCanvas>
      <Audio src={staticFile("vo/Dupoin_6.wav")} />

      {/* Layered SFX */}
      <SfxCombo triggerMs={0} layers={[{ category: "boom", variant: 0 }, { category: "swoosh", variant: 0, offsetFrames: 1 }]} />
      <SfxCue category="alert" variant={0} triggerMs={4880} />

      <SfxCombo triggerMs={6660} layers={[{ category: "whoosh", variant: 0 }, { category: "pop", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="tap" variant={1} triggerMs={10080} />

      <SfxCombo triggerMs={13220} layers={[{ category: "bassWhoosh", variant: 0 }, { category: "alert", variant: 1, offsetFrames: 2 }]} />

      <SfxCombo triggerMs={18400} layers={[{ category: "whoosh", variant: 1 }, { category: "tap", variant: 0, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={20400} layers={[{ category: "impactSlam", variant: 1 }, { category: "zap", variant: 0, offsetFrames: 1 }]} />
      <SfxCue category="alert" variant={0} triggerMs={25920} />
      <SfxCue category="whip" variant={0} triggerMs={31580} />

      <SfxCombo triggerMs={33280} layers={[{ category: "swordWhoosh", variant: 0 }, { category: "pop", variant: 1, offsetFrames: 2 }]} />
      <SfxCue category="pop" variant={2} triggerMs={37760} />
      <SfxCue category="chime" variant={0} triggerMs={40280} />

      <SfxCombo triggerMs={43580} layers={[{ category: "chime", variant: 1 }, { category: "tap", variant: 0, offsetFrames: 2 }]} />

      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={210}>
          <D6A />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tSlide} />
        <TransitionSeries.Sequence durationInFrames={210}>
          <D6B />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tWipe} />
        <TransitionSeries.Sequence durationInFrames={168}>
          <D6C />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tFlip} />
        <TransitionSeries.Sequence durationInFrames={460}>
          <D6D />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tSlide} />
        <TransitionSeries.Sequence durationInFrames={321}>
          <D6E />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tWipe} />
        <TransitionSeries.Sequence durationInFrames={134}>
          <D6F />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tFadeOutro} />
        <TransitionSeries.Sequence durationInFrames={50}>
          <D6Outro />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      <DupoinWatermark opacity={chromeOpacity} />

      <div style={{ opacity: chromeOpacity }}>
        <SyncedPhraseBar
          words={captions}
          topOffset={325}
          maxWordsPerPhrase={4}
          variant="karaoke-pop"
        />
      </div>
    </MintCanvas>
  );
};
