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
import { D20A, D20B, D20C, D20D, D20E, D20F, D20G } from "../components/Dupoin20Scenes";
import rawCaptions from "./Dupoin_20_captions.json";

const captions = rawCaptions as WhisperWord[];

// 79.24s clean VO (74.37s main + 0.25s pause + 4.62s permanent CTA) + 1.53s full-bleed Dupoin outro tail, NO BGM
// Total = (369+153+318+443+444+376+360+54) - (14+11+14+14+14+11+16) = 2517 - 94 = 2423f @ 30fps (80.77s)
export const DUPOIN_20_TOTAL_FRAMES = 2423;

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

export const Dupoin_20: React.FC = () => {
  const frame = useCurrentFrame();
  // Smoothly eased fade of watermark + captions before DupoinFullBleedOutro starts at frame 2369
  const chromeOpacity = interpolate(frame, [2350, 2367], [1, 0], {
    easing: Easing.bezier(...STYLE_THEME.easings.easeInSmooth),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <MintCanvas showGrid>
      <Audio src={staticFile("vo/Dupoin_20.wav")} />

      {/* Layered non-monotonous SFX synced tightly to real Whisper VO ms (NO BGM) */}
      <SfxCombo triggerMs={0} layers={[{ category: "whoosh", variant: 0 }, { category: "pop", variant: 0, offsetFrames: 3 }]} />
      <SfxCombo triggerMs={4580} layers={[{ category: "alert", variant: 0 }, { category: "subImpact", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="impactSlam" variant={0} triggerMs={7700} volume={0.14} />

      <SfxCombo triggerMs={12000} layers={[{ category: "whip", variant: 0 }, { category: "pop", variant: 1, offsetFrames: 2 }]} />
      <SfxCascade category="tap" startMs={12200} count={4} intervalFrames={12} volume={0.07} />
      <SfxCombo triggerMs={15600} layers={[{ category: "impactSlam", variant: 1 }, { category: "alert", variant: 0, offsetFrames: 2 }]} />

      <SfxCombo triggerMs={16700} layers={[{ category: "page", variant: 0 }, { category: "tap", variant: 1, offsetFrames: 2 }]} />
      <SfxCue category="wheelClicks" variant={0} triggerMs={17600} volume={0.09} />
      <SfxCombo triggerMs={24600} layers={[{ category: "alert", variant: 0 }, { category: "zap", variant: 0, offsetFrames: 1 }]} />

      <SfxCombo triggerMs={26900} layers={[{ category: "swoosh", variant: 0 }, { category: "pop", variant: 2, offsetFrames: 2 }]} />
      <SfxCue category="cash" variant={0} triggerMs={33600} volume={0.12} />
      <SfxCombo triggerMs={38400} layers={[{ category: "subImpact", variant: 0 }, { category: "alert", variant: 0, offsetFrames: 2 }]} />

      <SfxCombo triggerMs={41200} layers={[{ category: "bassWhoosh", variant: 0 }, { category: "pop", variant: 0, offsetFrames: 2 }]} />
      <SfxCascade category="tick" startMs={42440} count={7} intervalFrames={14} volume={0.07} />
      <SfxCue category="alert" variant={0} triggerMs={47600} volume={0.09} />
      <SfxCue category="alert" variant={0} triggerMs={48730} volume={0.09} />
      <SfxCue category="alert" variant={0} triggerMs={49860} volume={0.09} />
      <SfxCombo triggerMs={53600} layers={[{ category: "impactSlam", variant: 0 }, { category: "boom", variant: 1, offsetFrames: 1 }]} />

      <SfxCombo triggerMs={55600} layers={[{ category: "whoosh", variant: 1 }, { category: "pop", variant: 1, offsetFrames: 2 }]} />
      <SfxCue category="sparkle" variant={0} triggerMs={60400} volume={0.11} />
      <SfxCue category="success" variant={0} triggerMs={66200} volume={0.14} />

      <SfxCombo triggerMs={67800} layers={[{ category: "whip", variant: 1 }, { category: "softNotif", variant: 0, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={75300} layers={[{ category: "mouseClick", variant: 0 }, { category: "success", variant: 1, offsetFrames: 2 }]} />

      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={369}><D20A /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...t0} />

        <TransitionSeries.Sequence durationInFrames={153}><D20B sceneStartMs={11833} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...t1} />

        <TransitionSeries.Sequence durationInFrames={318}><D20C sceneStartMs={16567} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...t2} />

        <TransitionSeries.Sequence durationInFrames={443}><D20D sceneStartMs={26700} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...t3} />

        <TransitionSeries.Sequence durationInFrames={444}><D20E sceneStartMs={41000} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...t4} />

        <TransitionSeries.Sequence durationInFrames={376}><D20F sceneStartMs={55333} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...t5} />

        <TransitionSeries.Sequence durationInFrames={360}><D20G sceneStartMs={67500} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tFadeOutro} />

        <TransitionSeries.Sequence durationInFrames={54}><DupoinFullBleedOutro /></TransitionSeries.Sequence>
      </TransitionSeries>

      <DupoinWatermark opacity={chromeOpacity} />

      <div style={{ opacity: chromeOpacity }}>
        <SyncedPhraseBar
          words={captions}
          topOffset={275}
          maxWordsPerPhrase={4}
        />
      </div>
    </MintCanvas>
  );
};
