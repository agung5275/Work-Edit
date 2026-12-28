import React from "react";
import { Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import { TransitionSeries, TransitionPresentation, linearTiming } from "@remotion/transitions";
import { slide } from "@remotion/transitions/slide";
import { flip } from "@remotion/transitions/flip";
import { wipe } from "@remotion/transitions/wipe";
import { fade } from "@remotion/transitions/fade";
import { MintCanvas } from "../components/MintCanvas";
import { SyncedPhraseBar, WhisperWord } from "../components/SyncedPhraseBar";
import { SfxCombo, SfxCue } from "../components/SfxRig";
import { D7A, D7B, D7C, D7D, D7E, D7F, D7G, D7Outro } from "../components/Dupoin7Scenes";
import { DupoinWatermark } from "../components/DupoinBrandLayer";
import rawCaptions from "./Dupoin_7_captions.json";

const captions = rawCaptions as WhisperWord[];

export const DUPOIN_7_TOTAL_FRAMES = 1442; // 48.07s @ 30fps (46.7s VO + 1.3s fade outro, NO BGM)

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

export const Dupoin_7: React.FC = () => {
  const frame = useCurrentFrame();
  const chromeOpacity = interpolate(frame, [1386, 1402], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <MintCanvas>
      <Audio src={staticFile("vo/Dupoin_7.wav")} />

      {/* Layered SFX synced per scene & VO cue (NO BGM) */}
      <SfxCombo triggerMs={0} layers={[{ category: "boom", variant: 0 }, { category: "swoosh", variant: 0, offsetFrames: 1 }]} />

      <SfxCombo triggerMs={5540} layers={[{ category: "whoosh", variant: 0 }, { category: "alert", variant: 0, offsetFrames: 2 }]} />

      <SfxCombo triggerMs={10820} layers={[{ category: "tap", variant: 0 }, { category: "pop", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="pop" variant={1} triggerMs={13760} />

      <SfxCombo triggerMs={15560} layers={[{ category: "bassWhoosh", variant: 0 }, { category: "alert", variant: 1, offsetFrames: 2 }]} />

      <SfxCombo triggerMs={20620} layers={[{ category: "impactSlam", variant: 1 }, { category: "zap", variant: 0, offsetFrames: 1 }]} />

      <SfxCombo triggerMs={24000} layers={[{ category: "swordWhoosh", variant: 0 }, { category: "pop", variant: 2, offsetFrames: 2 }]} />
      <SfxCue category="pop" variant={0} triggerMs={28220} />
      <SfxCue category="pop" variant={1} triggerMs={31200} />

      <SfxCombo triggerMs={33860} layers={[{ category: "whoosh", variant: 1 }, { category: "tap", variant: 1, offsetFrames: 2 }]} />
      <SfxCue category="tap" variant={0} triggerMs={38580} />
      <SfxCue category="chime" variant={0} triggerMs={41240} />
      <SfxCombo triggerMs={43600} layers={[{ category: "chime", variant: 1 }, { category: "pop", variant: 1, offsetFrames: 2 }]} />

      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={178}>
          <D7A />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tSlide} />
        <TransitionSeries.Sequence durationInFrames={170}>
          <D7B />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tWipe} />
        <TransitionSeries.Sequence durationInFrames={154}>
          <D7C />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tSlide} />
        <TransitionSeries.Sequence durationInFrames={164}>
          <D7D />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tWipe} />
        <TransitionSeries.Sequence durationInFrames={114}>
          <D7E />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tFlip} />
        <TransitionSeries.Sequence durationInFrames={309}>
          <D7F />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tWipe} />
        <TransitionSeries.Sequence durationInFrames={403}>
          <D7G />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tFadeOutro} />
        <TransitionSeries.Sequence durationInFrames={40}>
          <D7Outro />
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
