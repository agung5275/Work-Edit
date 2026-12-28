import React from "react";
import { Audio, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { TransitionSeries, TransitionPresentation, linearTiming } from "@remotion/transitions";
import { slide } from "@remotion/transitions/slide";
import { flip } from "@remotion/transitions/flip";
import { wipe } from "@remotion/transitions/wipe";
import { fade } from "@remotion/transitions/fade";
import { MintCanvas } from "../components/MintCanvas";
import { SyncedPhraseBar, WhisperWord } from "../components/SyncedPhraseBar";
import { SfxCascade, SfxCombo, SfxCue } from "../components/SfxRig";
import { S8A, S8B, S8C, S8D, S8E, S8F, S8Outro } from "../components/Scalvex8Scenes";
import { ScalvexWatermark } from "../components/ScalvexBrandLayer";
import { STYLE_THEME } from "../theme";
import rawCaptions from "./Scalvex_8_captions.json";

const captions = rawCaptions as WhisperWord[];

// 46.53s clean VO + 1.67s Scalvex black fade-in outro (Zero CTA, No BGM)
export const SCALVEX_8_TOTAL_FRAMES = 1454;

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

export const Scalvex_8: React.FC = () => {
  const frame = useCurrentFrame();
  const [x1, y1, x2, y2] = STYLE_THEME.easings.expoOut;
  // Cleanly fade watermark + captions right before S8Outro begins at frame 1404
  const chromeOpacity = interpolate(frame, [1394, 1406], [1, 0], {
    easing: Easing.bezier(x1, y1, x2, y2),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <MintCanvas showGrid={false}>
      <Audio src={staticFile("vo/Scalvex_8.wav")} />

      {/* Layered SFX synchronized to every motion beat (NO BGM) */}
      {/* Scene 1: P&L Summary Line-Touch Mon->Fri */}
      <SfxCombo triggerMs={0} layers={[{ category: "whoosh", variant: 0 }, { category: "pop", variant: 2, offsetFrames: 2 }]} />
      <SfxCue category="pop" variant={0} triggerMs={1667} />
      <SfxCue category="pop" variant={1} triggerMs={2667} />
      <SfxCue category="pop" variant={2} triggerMs={3733} />
      <SfxCombo triggerMs={5733} layers={[{ category: "alert", variant: 0 }, { category: "subImpact", variant: 1, offsetFrames: 1 }]} />

      {/* Scene 2: 10-Trade Matrix Pop-Up 1/1 */}
      <SfxCombo triggerMs={6900} layers={[{ category: "swoosh", variant: 0 }, { category: "tap", variant: 0, offsetFrames: 2 }]} />
      <SfxCascade category="pop" startMs={7367} count={10} intervalFrames={9} volume={0.11} />
      <SfxCue category="alert" variant={0} triggerMs={12400} />

      {/* Scene 3: Head Fake + Price Ladder SL Drag + 2x Lot */}
      <SfxCombo triggerMs={13300} layers={[{ category: "whoosh", variant: 2 }, { category: "tap", variant: 1, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={16233} layers={[{ category: "impactSlam", variant: 1 }, { category: "zap", variant: 0, offsetFrames: 1 }]} />
      <SfxCue category="whip" variant={0} triggerMs={24600} />
      <SfxCascade category="tick" startMs={25000} count={5} intervalFrames={9} volume={0.09} />
      <SfxCombo triggerMs={27400} layers={[{ category: "mouseClick", variant: 1 }, { category: "alert", variant: 0, offsetFrames: 2 }]} />

      {/* Scene 4: Stopwatch 03:42 + Donut Drain */}
      <SfxCombo triggerMs={29500} layers={[{ category: "page", variant: 1 }, { category: "pop", variant: 3, offsetFrames: 2 }]} />
      <SfxCascade category="tick" startMs={32233} count={6} intervalFrames={8} volume={0.11} />
      <SfxCue category="subImpact" variant={0} triggerMs={33900} />

      {/* Scene 5: Crystal Risk Vault Lock */}
      <SfxCombo triggerMs={34467} layers={[{ category: "bassWhoosh", variant: 0 }, { category: "tap", variant: 0, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={36800} layers={[{ category: "snap", variant: 0 }, { category: "chime", variant: 1, offsetFrames: 2 }]} />
      <SfxCue category="chime" variant={2} triggerMs={38480} />

      {/* Scene 6: Crystal Toggle Closer (Zero CTA) */}
      <SfxCombo triggerMs={39667} layers={[{ category: "whoosh", variant: 1 }, { category: "bloop", variant: 0, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={44000} layers={[{ category: "tap", variant: 2 }, { category: "success", variant: 1, offsetFrames: 3 }]} />

      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={219}>
          <S8A />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tSlide} />
        <TransitionSeries.Sequence durationInFrames={206}>
          <S8B />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tFlip} />
        <TransitionSeries.Sequence durationInFrames={498}>
          <S8C />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tWipe} />
        <TransitionSeries.Sequence durationInFrames={161}>
          <S8D />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tSlide} />
        <TransitionSeries.Sequence durationInFrames={170}>
          <S8E />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tFlip} />
        <TransitionSeries.Sequence durationInFrames={230}>
          <S8F />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tFadeOutro} />
        <TransitionSeries.Sequence durationInFrames={50}>
          <S8Outro />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      <ScalvexWatermark opacity={chromeOpacity} />

      <div style={{ opacity: chromeOpacity }}>
        <SyncedPhraseBar
          words={captions}
          topOffset={280}
          maxWordsPerPhrase={4}
          variant="karaoke-pop"
        />
      </div>
    </MintCanvas>
  );
};
