import React from "react";
import { Audio, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { TransitionSeries, TransitionPresentation, springTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { MintCanvas } from "../components/MintCanvas";
import { DupoinFullBleedOutro, DupoinWatermark } from "../components/DupoinBrandLayer";
import { SyncedPhraseBar, WhisperWord } from "../components/SyncedPhraseBar";
import { getCreativeTransition } from "../components/MotionPrimitives";
import { SfxCascade, SfxCombo, SfxCue } from "../components/SfxRig";
import { STYLE_THEME } from "../theme";
import { D18A, D18B, D18C, D18D, D18E, D18F, D18G } from "../components/Dupoin18Scenes";
import rawCaptions from "./Dupoin_18_captions.json";

const captions = rawCaptions as WhisperWord[];

// 55.11s clean VO (50.25s main + 0.25s pause + 4.62s permanent CTA) + 1.80s full-bleed Dupoin outro, NO BGM
// Total = (281+126+193+256+463+270+165+54) - (14+11+14+14+14+11+16) = 1808 - 94 = 1714f @ 30fps (57.13s)
export const DUPOIN_18_TOTAL_FRAMES = 1714;

const t0 = getCreativeTransition(0, 30); // zoomDive (14f)
const t1 = getCreativeTransition(1, 30); // whipPan (11f)
const t2 = getCreativeTransition(2, 30); // irisMorph (14f)
const t3 = getCreativeTransition(3, 30); // rackFocus (14f)
const t4 = getCreativeTransition(0, 30); // zoomDive (14f)
const t5 = getCreativeTransition(1, 30); // whipPan (11f)
const tFadeOutro = {
  presentation: fade() as unknown as TransitionPresentation<Record<string, unknown>>,
  timing: springTiming({ config: { damping: 200 }, durationInFrames: 16 }),
};

export const Dupoin_18: React.FC = () => {
  const frame = useCurrentFrame();
  // Smoothly eased fade of watermark + captions before DupoinFullBleedOutro starts at frame 1660
  const chromeOpacity = interpolate(frame, [1642, 1658], [1, 0], {
    easing: Easing.bezier(...STYLE_THEME.easings.easeInSmooth),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <MintCanvas showGrid>
      <Audio src={staticFile("vo/Dupoin_18.wav")} />

      {/* Layered non-monotonous SFX synced tightly to real Whisper VO ms (NO BGM) */}
      <SfxCombo triggerMs={0} layers={[{ category: "whoosh", variant: 0 }, { category: "pop", variant: 0, offsetFrames: 3 }]} />
      <SfxCombo triggerMs={4400} layers={[{ category: "alert", variant: 0 }, { category: "subImpact", variant: 0, offsetFrames: 2 }]} />

      <SfxCombo triggerMs={9000} layers={[{ category: "whip", variant: 0 }, { category: "pop", variant: 1, offsetFrames: 2 }]} />

      <SfxCombo triggerMs={12840} layers={[{ category: "page", variant: 0 }, { category: "tap", variant: 1, offsetFrames: 2 }]} />
      <SfxCue category="tap" variant={0} triggerMs={17440} />

      <SfxCombo triggerMs={18840} layers={[{ category: "swoosh", variant: 0 }, { category: "pop", variant: 2, offsetFrames: 2 }]} />
      <SfxCue category="alert" variant={0} triggerMs={22060} />
      <SfxCue category="subImpact" variant={0} triggerMs={25640} />

      <SfxCombo triggerMs={26800} layers={[{ category: "impactSlam", variant: 0 }, { category: "zap", variant: 0, offsetFrames: 1 }]} />
      <SfxCascade category="tick" startMs={29920} count={3} intervalFrames={34} volume={0.08} />
      <SfxCue category="chime" variant={0} triggerMs={38160} />

      <SfxCombo triggerMs={41860} layers={[{ category: "bassWhoosh", variant: 0 }, { category: "pop", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="alert" variant={0} triggerMs={47900} />

      <SfxCombo triggerMs={50496} layers={[{ category: "whoosh", variant: 2 }, { category: "softNotif", variant: 0, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={52300} layers={[{ category: "mouseClick", variant: 0 }, { category: "success", variant: 1, offsetFrames: 2 }]} />

      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={281}><D18A /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...t0} />

        <TransitionSeries.Sequence durationInFrames={126}><D18B sceneStartMs={8900} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...t1} />

        <TransitionSeries.Sequence durationInFrames={193}><D18C sceneStartMs={12733} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...t2} />

        <TransitionSeries.Sequence durationInFrames={256}><D18D sceneStartMs={18700} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...t3} />

        <TransitionSeries.Sequence durationInFrames={463}><D18E sceneStartMs={26767} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...t4} />

        <TransitionSeries.Sequence durationInFrames={270}><D18F sceneStartMs={41733} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...t5} />

        <TransitionSeries.Sequence durationInFrames={165}><D18G sceneStartMs={50367} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tFadeOutro} />

        <TransitionSeries.Sequence durationInFrames={54}><DupoinFullBleedOutro /></TransitionSeries.Sequence>
      </TransitionSeries>

      <DupoinWatermark opacity={chromeOpacity} />

      <div style={{ opacity: chromeOpacity }}>
        <SyncedPhraseBar
          words={captions}
          topOffset={275}
          maxWordsPerPhrase={4}
          variant="karaoke-pop"
        />
      </div>
    </MintCanvas>
  );
};
