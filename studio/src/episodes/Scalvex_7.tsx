import React from "react";
import { Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import { TransitionSeries, TransitionPresentation, linearTiming } from "@remotion/transitions";
import { slide } from "@remotion/transitions/slide";
import { flip } from "@remotion/transitions/flip";
import { wipe } from "@remotion/transitions/wipe";
import { fade } from "@remotion/transitions/fade";
import { MintCanvas } from "../components/MintCanvas";
import { ScalvexWatermark } from "../components/ScalvexBrandLayer";
import { SyncedPhraseBar, WhisperWord } from "../components/SyncedPhraseBar";
import { SfxCascade, SfxCombo, SfxCue } from "../components/SfxRig";
import { S7A, S7B, S7C, S7D, S7E, S7F, S7Outro } from "../components/Scalvex7Scenes";
import rawCaptions from "./Scalvex_7_captions.json";

const captions = rawCaptions as WhisperWord[];

export const SCALVEX_7_TOTAL_FRAMES = 2168; // 72.27s @ 30fps (70.6s VO + 1.67s fade logo outro)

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
  timing: linearTiming({ durationInFrames: 14 }),
};

export const Scalvex_7: React.FC = () => {
  const frame = useCurrentFrame();
  const chromeOpacity = interpolate(frame, [2100, 2116], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <MintCanvas>
      <Audio src={staticFile("vo/Scalvex_7.wav")} />

      <SfxCombo triggerMs={0} layers={[{ category: "boom", variant: 0 }, { category: "swoosh", variant: 0, offsetFrames: 1 }]} />
      <SfxCue category="pop" variant={0} triggerMs={1200} />
      <SfxCue category="pop" variant={1} triggerMs={2660} />
      <SfxCue category="pop" variant={2} triggerMs={5460} />

      <SfxCombo triggerMs={8260} layers={[{ category: "whoosh", variant: 0 }, { category: "tap", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="pop" variant={0} triggerMs={11840} />
      <SfxCue category="pop" variant={1} triggerMs={13000} />
      <SfxCue category="pop" variant={2} triggerMs={13660} />
      <SfxCue category="chime" variant={0} triggerMs={17860} />

      <SfxCombo triggerMs={21900} layers={[{ category: "bassWhoosh", variant: 0 }, { category: "alert", variant: 0, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={27220} layers={[{ category: "impactSlam", variant: 1 }, { category: "zap", variant: 0, offsetFrames: 1 }]} />
      <SfxCue category="whip" variant={0} triggerMs={32680} />

      <SfxCombo triggerMs={35780} layers={[{ category: "swordWhoosh", variant: 0 }, { category: "alert", variant: 1, offsetFrames: 2 }]} />
      <SfxCue category="tap" variant={1} triggerMs={37820} />
      <SfxCue category="tap" variant={0} triggerMs={39020} />
      <SfxCue category="alert" variant={0} triggerMs={41080} />
      <SfxCombo triggerMs={44100} layers={[{ category: "chime", variant: 1 }, { category: "pop", variant: 0, offsetFrames: 2 }]} />

      <SfxCombo triggerMs={48300} layers={[{ category: "whoosh", variant: 1 }, { category: "bloop", variant: 0, offsetFrames: 2 }]} />
      <SfxCascade category="tick" startMs={54780} count={3} intervalFrames={14} volume={0.1} />

      <SfxCombo triggerMs={58580} layers={[{ category: "alert", variant: 1 }, { category: "tap", variant: 0, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={64920} layers={[{ category: "chime", variant: 0 }, { category: "pop", variant: 1, offsetFrames: 2 }]} />

      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={260}>
          <S7A />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tSlide} />
        <TransitionSeries.Sequence durationInFrames={421}>
          <S7B />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tWipe} />
        <TransitionSeries.Sequence durationInFrames={428}>
          <S7C />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tFlip} />
        <TransitionSeries.Sequence durationInFrames={390}>
          <S7D />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tSlide} />
        <TransitionSeries.Sequence durationInFrames={320}>
          <S7E />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tWipe} />
        <TransitionSeries.Sequence durationInFrames={375}>
          <S7F />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tFadeOutro} />
        <TransitionSeries.Sequence durationInFrames={50}>
          <S7Outro />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      <ScalvexWatermark opacity={chromeOpacity} />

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
