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
import { D17A, D17B, D17C, D17D, D17E, D17F, D17G } from "../components/Dupoin17Scenes";
import rawCaptions from "./Dupoin_17_captions.json";

const captions = rawCaptions as WhisperWord[];

// 57.50s clean patched VO (52.63s main + 0.25s pause + 4.62s permanent CTA) + 1.80s full-bleed Dupoin outro, NO BGM
// Total = (380+95+234+385+248+320+163+54) - (14+11+14+14+14+11+16) = 1879 - 94 = 1785f @ 30fps (59.50s)
export const DUPOIN_17_TOTAL_FRAMES = 1785;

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

export const Dupoin_17: React.FC = () => {
  const frame = useCurrentFrame();
  // Smoothly eased fade of watermark + captions before DupoinFullBleedOutro starts at frame 1731
  const chromeOpacity = interpolate(frame, [1713, 1729], [1, 0], {
    easing: Easing.bezier(...STYLE_THEME.easings.easeInSmooth),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <MintCanvas showGrid>
      <Audio src={staticFile("vo/Dupoin_17.wav")} />

      {/* Layered non-monotonous SFX synced tightly to real Whisper VO ms (NO BGM) */}
      <SfxCombo triggerMs={0} layers={[{ category: "whoosh", variant: 0 }, { category: "pop", variant: 0, offsetFrames: 3 }]} />
      <SfxCue category="tap" variant={0} triggerMs={2760} />
      <SfxCombo triggerMs={9200} layers={[{ category: "alert", variant: 0 }, { category: "subImpact", variant: 0, offsetFrames: 2 }]} />

      <SfxCombo triggerMs={12250} layers={[{ category: "whip", variant: 0 }, { category: "pop", variant: 1, offsetFrames: 2 }]} />

      <SfxCombo triggerMs={15060} layers={[{ category: "page", variant: 0 }, { category: "tap", variant: 1, offsetFrames: 2 }]} />
      <SfxCue category="alert" variant={0} triggerMs={19800} />

      <SfxCombo triggerMs={22420} layers={[{ category: "swoosh", variant: 0 }, { category: "pop", variant: 2, offsetFrames: 2 }]} />
      <SfxCascade category="tick" startMs={24280} count={3} intervalFrames={40} volume={0.08} />
      <SfxCue category="alert" variant={0} triggerMs={27600} />

      <SfxCombo triggerMs={34800} layers={[{ category: "impactSlam", variant: 0 }, { category: "zap", variant: 0, offsetFrames: 1 }]} />
      <SfxCue category="subImpact" variant={0} triggerMs={39660} />

      <SfxCombo triggerMs={42600} layers={[{ category: "bassWhoosh", variant: 0 }, { category: "pop", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="chime" variant={0} triggerMs={46600} />
      <SfxCue category="success" variant={0} triggerMs={49180} />

      <SfxCombo triggerMs={52877} layers={[{ category: "whoosh", variant: 2 }, { category: "softNotif", variant: 0, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={54650} layers={[{ category: "mouseClick", variant: 0 }, { category: "success", variant: 1, offsetFrames: 2 }]} />

      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={380}><D17A /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...t0} />

        <TransitionSeries.Sequence durationInFrames={95}><D17B sceneStartMs={12200} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...t1} />

        <TransitionSeries.Sequence durationInFrames={234}><D17C sceneStartMs={15000} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...t2} />

        <TransitionSeries.Sequence durationInFrames={385}><D17D sceneStartMs={22333} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...t3} />

        <TransitionSeries.Sequence durationInFrames={248}><D17E sceneStartMs={34700} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...t4} />

        <TransitionSeries.Sequence durationInFrames={320}><D17F sceneStartMs={42500} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...t5} />

        <TransitionSeries.Sequence durationInFrames={163}><D17G sceneStartMs={52800} /></TransitionSeries.Sequence>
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
