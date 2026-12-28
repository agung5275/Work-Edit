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
import { D19A, D19B, D19C, D19D, D19E, D19F, D19G } from "../components/Dupoin19Scenes";
import rawCaptions from "./Dupoin_19_captions.json";

const captions = rawCaptions as WhisperWord[];

// 78.85s clean VO (73.98s main + 0.25s pause + 4.62s permanent CTA) + 1.80s full-bleed Dupoin outro, NO BGM
// Total = (443+152+482+423+365+435+166+54) - (14+11+14+14+14+11+16) = 2520 - 94 = 2426f @ 30fps (80.87s)
export const DUPOIN_19_TOTAL_FRAMES = 2426;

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

export const Dupoin_19: React.FC = () => {
  const frame = useCurrentFrame();
  // Smoothly eased fade of watermark + captions before DupoinFullBleedOutro starts at frame 2372
  const chromeOpacity = interpolate(frame, [2354, 2370], [1, 0], {
    easing: Easing.bezier(...STYLE_THEME.easings.easeInSmooth),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <MintCanvas showGrid>
      <Audio src={staticFile("vo/Dupoin_19.wav")} />

      {/* Layered non-monotonous SFX synced tightly to real Whisper VO ms (NO BGM) */}
      <SfxCombo triggerMs={0} layers={[{ category: "whoosh", variant: 0 }, { category: "pop", variant: 0, offsetFrames: 3 }]} />
      <SfxCombo triggerMs={4400} layers={[{ category: "alert", variant: 0 }, { category: "subImpact", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="tap" variant={0} triggerMs={9400} />

      <SfxCombo triggerMs={14400} layers={[{ category: "whip", variant: 0 }, { category: "pop", variant: 1, offsetFrames: 2 }]} />

      <SfxCombo triggerMs={19120} layers={[{ category: "page", variant: 0 }, { category: "tap", variant: 1, offsetFrames: 2 }]} />
      <SfxCue category="chime" variant={0} triggerMs={24480} />
      <SfxCue category="tap" variant={0} triggerMs={30760} />

      <SfxCombo triggerMs={34820} layers={[{ category: "impactSlam", variant: 0 }, { category: "zap", variant: 0, offsetFrames: 1 }]} />
      <SfxCue category="alert" variant={0} triggerMs={42300} />
      <SfxCue category="subImpact" variant={0} triggerMs={46980} />

      <SfxCombo triggerMs={48300} layers={[{ category: "swoosh", variant: 0 }, { category: "pop", variant: 2, offsetFrames: 2 }]} />
      <SfxCascade category="tick" startMs={51860} count={3} intervalFrames={34} volume={0.08} />
      <SfxCue category="alert" variant={0} triggerMs={55360} />

      <SfxCombo triggerMs={59960} layers={[{ category: "bassWhoosh", variant: 0 }, { category: "pop", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="alert" variant={0} triggerMs={68860} />

      <SfxCombo triggerMs={74228} layers={[{ category: "whoosh", variant: 2 }, { category: "softNotif", variant: 0, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={76050} layers={[{ category: "mouseClick", variant: 0 }, { category: "success", variant: 1, offsetFrames: 2 }]} />

      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={443}><D19A /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...t0} />

        <TransitionSeries.Sequence durationInFrames={152}><D19B sceneStartMs={14300} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...t1} />

        <TransitionSeries.Sequence durationInFrames={482}><D19C sceneStartMs={19000} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...t2} />

        <TransitionSeries.Sequence durationInFrames={423}><D19D sceneStartMs={34600} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...t3} />

        <TransitionSeries.Sequence durationInFrames={365}><D19E sceneStartMs={48233} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...t4} />

        <TransitionSeries.Sequence durationInFrames={435}><D19F sceneStartMs={59933} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...t5} />

        <TransitionSeries.Sequence durationInFrames={166}><D19G sceneStartMs={74067} /></TransitionSeries.Sequence>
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
