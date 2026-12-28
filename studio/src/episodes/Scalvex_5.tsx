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
import { S5A, S5B, S5C, S5D, S5E, S5Outro } from "../components/Scalvex5Scenes";
import rawCaptions from "./Scalvex_5_captions.json";

const captions = rawCaptions as WhisperWord[];

export const SCALVEX_5_TOTAL_FRAMES = 1550; // 51.67s @ 30fps (50s VO + 1.67s fade logo outro)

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

export const Scalvex_5: React.FC = () => {
  const frame = useCurrentFrame();
  const chromeOpacity = interpolate(frame, [1492, 1506], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
  <MintCanvas>
    <Audio src={staticFile("vo/Scalvex_5.mp3")} />

    {/* Scene 1: Stakes & Wick */}
    <SfxCombo triggerMs={0} layers={[{ category: "boom", variant: 0 }, { category: "swoosh", variant: 0, offsetFrames: 1 }]} />
    <SfxCue category="pop" variant={0} triggerMs={2060} />
    <SfxCombo triggerMs={4460} layers={[{ category: "impactSlam", variant: 0 }, { category: "alert", variant: 0, offsetFrames: 2 }]} />
    <SfxCue category="riser" variant={0} triggerMs={5840} />
    <SfxCue category="tap" variant={1} triggerMs={8920} />

    {/* Scene 2: Indicator Bento */}
    <SfxCombo triggerMs={11600} layers={[{ category: "whoosh", variant: 1 }, { category: "bloop", variant: 0, offsetFrames: 2 }]} />
    <SfxCascade category="tick" startMs={14480} count={5} intervalFrames={12} volume={0.09} />

    {/* Scene 3: Head Fake Algo Sweep */}
    <SfxCombo triggerMs={18940} layers={[{ category: "impactSlam", variant: 1 }, { category: "zap", variant: 0, offsetFrames: 1 }, { category: "alert", variant: 1, offsetFrames: 3 }]} />
    <SfxCue category="pop" variant={1} triggerMs={24380} />
    <SfxCombo triggerMs={30700} layers={[{ category: "swordWhoosh", variant: 0 }, { category: "whip", variant: 0, offsetFrames: 2 }]} />
    <SfxCue category="chime" variant={0} triggerMs={33080} />

    {/* Scene 4: Swing + ATR */}
    <SfxCombo triggerMs={35160} layers={[{ category: "bassWhoosh", variant: 0 }, { category: "pop", variant: 2, offsetFrames: 3 }]} />
    <SfxCue category="tap" variant={0} triggerMs={40760} />
    <SfxCue category="chime" variant={1} triggerMs={42540} />

    {/* Scene 5 & Outro */}
    <SfxCombo triggerMs={46700} layers={[{ category: "pop", variant: 0 }, { category: "chime", variant: 0, offsetFrames: 2 }]} />

    <TransitionSeries>
      <TransitionSeries.Sequence durationInFrames={360}>
        <S5A />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition {...tSlide} />
      <TransitionSeries.Sequence durationInFrames={234}>
        <S5B />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition {...tFlip} />
      <TransitionSeries.Sequence durationInFrames={498}>
        <S5C />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition {...tWipe} />
      <TransitionSeries.Sequence durationInFrames={359}>
        <S5D />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition {...tSlide} />
      <TransitionSeries.Sequence durationInFrames={115}>
        <S5E />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition {...tFadeOutro} />
      <TransitionSeries.Sequence durationInFrames={50}>
        <S5Outro />
      </TransitionSeries.Sequence>
    </TransitionSeries>

    <ScalvexWatermark opacity={chromeOpacity} />

    <div style={{ opacity: chromeOpacity }}>
      <SyncedPhraseBar
        words={captions}
        topOffset={325}
        maxWordsPerPhrase={4}
        variant="editorial-underline"
      />
    </div>
  </MintCanvas>
  );
};
