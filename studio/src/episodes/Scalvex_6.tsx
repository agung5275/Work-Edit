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
import { S6A, S6B, S6C, S6D, S6E, S6F, S6G, S6H, S6Outro } from "../components/Scalvex6Scenes";
import rawCaptions from "./Scalvex_6_captions.json";

const captions = rawCaptions as WhisperWord[];

export const SCALVEX_6_TOTAL_FRAMES = 2415; // 80.5s @ 30fps (78.8s VO + 1.7s fade logo outro)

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

export const Scalvex_6: React.FC = () => {
  const frame = useCurrentFrame();
  const chromeOpacity = interpolate(frame, [2355, 2370], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <MintCanvas>
      <Audio src={staticFile("vo/Scalvex_6.wav")} />

      {/* SFX Synced to Key VO Moments */}
      <SfxCombo triggerMs={0} layers={[{ category: "boom", variant: 0 }, { category: "swoosh", variant: 1, offsetFrames: 1 }]} />
      <SfxCue category="alert" variant={0} triggerMs={1370} />
      <SfxCue category="chime" variant={0} triggerMs={5190} />

      <SfxCombo triggerMs={8240} layers={[{ category: "whoosh", variant: 0 }, { category: "tap", variant: 1, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={20890} layers={[{ category: "impactSlam", variant: 1 }, { category: "zap", variant: 0, offsetFrames: 1 }]} />

      <SfxCombo triggerMs={22120} layers={[{ category: "pop", variant: 0 }, { category: "tap", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="pop" variant={1} triggerMs={27490} />
      <SfxCue category="pop" variant={2} triggerMs={28310} />
      <SfxCue category="chime" variant={1} triggerMs={30090} />

      <SfxCombo triggerMs={33660} layers={[{ category: "swordWhoosh", variant: 0 }, { category: "bloop", variant: 0, offsetFrames: 2 }]} />
      <SfxCascade category="tick" startMs={35000} count={6} intervalFrames={12} volume={0.08} />

      <SfxCombo triggerMs={42020} layers={[{ category: "whip", variant: 0 }, { category: "snap", variant: 0, offsetFrames: 2 }]} />
      <SfxCascade category="pop" startMs={48750} count={3} intervalFrames={10} volume={0.14} />

      <SfxCombo triggerMs={50440} layers={[{ category: "bassWhoosh", variant: 0 }, { category: "chime", variant: 0, offsetFrames: 3 }]} />
      <SfxCue category="tap" variant={0} triggerMs={52715} />

      <SfxCombo triggerMs={59030} layers={[{ category: "whoosh", variant: 1 }, { category: "pop", variant: 1, offsetFrames: 2 }]} />
      <SfxCue category="alert" variant={1} triggerMs={63690} />

      <SfxCombo triggerMs={68590} layers={[{ category: "riser", variant: 0 }, { category: "pop", variant: 0, offsetFrames: 3 }]} />
      <SfxCombo triggerMs={76070} layers={[{ category: "chime", variant: 1 }, { category: "tap", variant: 1, offsetFrames: 2 }]} />

      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={259}>
          <S6A />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tSlide} />
        <TransitionSeries.Sequence durationInFrames={428}>
          <S6B />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tFlip} />
        <TransitionSeries.Sequence durationInFrames={360}>
          <S6C />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tWipe} />
        <TransitionSeries.Sequence durationInFrames={263}>
          <S6D />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tSlide} />
        <TransitionSeries.Sequence durationInFrames={265}>
          <S6E />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tFlip} />
        <TransitionSeries.Sequence durationInFrames={271}>
          <S6F />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tWipe} />
        <TransitionSeries.Sequence durationInFrames={299}>
          <S6G />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tSlide} />
        <TransitionSeries.Sequence durationInFrames={322}>
          <S6H />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tFadeOutro} />
        <TransitionSeries.Sequence durationInFrames={50}>
          <S6Outro />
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
