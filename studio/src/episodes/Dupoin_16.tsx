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
import {
  D16A,
  D16B,
  D16C,
  D16D,
  D16E,
  D16F,
  D16G,
  D16H,
  D16I,
  D16J,
  D16K,
} from "../components/Dupoin16Scenes";
import rawCaptions from "./Dupoin_16_captions.json";

const captions = rawCaptions as WhisperWord[];

// 71.34s clean VO + 1.80s full-bleed Dupoin outro (NO BGM; promo CTA included inside main VO)
// Total = (194+224+221+233+188+212+221+233+185+179+208+54) - (14+11+14+14+14+11+14+14+14+11+16) = 2352 - 147 = 2205f @ 30fps (73.50s)
export const DUPOIN_16_TOTAL_FRAMES = 2205;

const t0 = getCreativeTransition(0, 30); // zoomDive (14f)
const t1 = getCreativeTransition(1, 30); // whipPan (11f)
const t2 = getCreativeTransition(2, 30); // irisMorph (14f)
const t3 = getCreativeTransition(3, 30); // rackFocus (14f)
const t4 = getCreativeTransition(0, 30); // zoomDive (14f)
const t5 = getCreativeTransition(1, 30); // whipPan (11f)
const t6 = getCreativeTransition(2, 30); // irisMorph (14f)
const t7 = getCreativeTransition(3, 30); // rackFocus (14f)
const t8 = getCreativeTransition(0, 30); // zoomDive (14f)
const t9 = getCreativeTransition(1, 30); // whipPan (11f)
const tFadeOutro = {
  presentation: fade() as unknown as TransitionPresentation<Record<string, unknown>>,
  timing: springTiming({ config: { damping: 200 }, durationInFrames: 16 }),
};

export const Dupoin_16: React.FC = () => {
  const frame = useCurrentFrame();
  // Smoothly eased fade of watermark + captions before DupoinFullBleedOutro starts at frame 2151
  const chromeOpacity = interpolate(frame, [2133, 2149], [1, 0], {
    easing: Easing.bezier(...STYLE_THEME.easings.easeInSmooth),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <MintCanvas showGrid>
      <Audio src={staticFile("vo/Dupoin_16.wav")} />

      {/* Layered non-monotonous SFX synced tightly to real Whisper VO ms (NO BGM) */}
      <SfxCombo triggerMs={0} layers={[{ category: "whoosh", variant: 0 }, { category: "pop", variant: 0, offsetFrames: 3 }]} />
      <SfxCombo triggerMs={2360} layers={[{ category: "alert", variant: 0 }, { category: "subImpact", variant: 0, offsetFrames: 2 }]} />

      <SfxCombo triggerMs={6080} layers={[{ category: "whip", variant: 0 }, { category: "pop", variant: 1, offsetFrames: 2 }]} />
      <SfxCue category="tick" variant={0} triggerMs={10540} />

      <SfxCombo triggerMs={13150} layers={[{ category: "page", variant: 0 }, { category: "tap", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="alert" variant={0} triggerMs={17640} />

      <SfxCombo triggerMs={20060} layers={[{ category: "swoosh", variant: 0 }, { category: "pop", variant: 2, offsetFrames: 2 }]} />
      <SfxCue category="chime" variant={0} triggerMs={24160} />

      <SfxCombo triggerMs={27360} layers={[{ category: "whoosh", variant: 1 }, { category: "tap", variant: 1, offsetFrames: 2 }]} />

      <SfxCombo triggerMs={33160} layers={[{ category: "whip", variant: 0 }, { category: "alert", variant: 0, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={38320} layers={[{ category: "impactSlam", variant: 0 }, { category: "zap", variant: 0, offsetFrames: 1 }]} />

      <SfxCombo triggerMs={39850} layers={[{ category: "bassWhoosh", variant: 0 }, { category: "pop", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="alert" variant={0} triggerMs={44420} />

      <SfxCombo triggerMs={46760} layers={[{ category: "page", variant: 0 }, { category: "chime", variant: 0, offsetFrames: 3 }]} />
      <SfxCue category="success" variant={0} triggerMs={53080} />

      <SfxCombo triggerMs={54060} layers={[{ category: "whoosh", variant: 2 }, { category: "tap", variant: 2, offsetFrames: 2 }]} />
      <SfxCascade category="tick" startMs={57100} count={3} intervalFrames={15} volume={0.08} />

      <SfxCombo triggerMs={59760} layers={[{ category: "whip", variant: 0 }, { category: "chime", variant: 1, offsetFrames: 3 }]} />
      <SfxCue category="success" variant={1} triggerMs={63500} />

      <SfxCombo triggerMs={65360} layers={[{ category: "whoosh", variant: 0 }, { category: "softNotif", variant: 0, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={68900} layers={[{ category: "mouseClick", variant: 0 }, { category: "success", variant: 1, offsetFrames: 2 }]} />

      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={194}><D16A /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...t0} />

        <TransitionSeries.Sequence durationInFrames={224}><D16B sceneStartMs={6000} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...t1} />

        <TransitionSeries.Sequence durationInFrames={221}><D16C sceneStartMs={13100} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...t2} />

        <TransitionSeries.Sequence durationInFrames={233}><D16D sceneStartMs={20000} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...t3} />

        <TransitionSeries.Sequence durationInFrames={188}><D16E sceneStartMs={27300} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...t4} />

        <TransitionSeries.Sequence durationInFrames={212}><D16F sceneStartMs={33100} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...t5} />

        <TransitionSeries.Sequence durationInFrames={221}><D16G sceneStartMs={39800} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...t6} />

        <TransitionSeries.Sequence durationInFrames={233}><D16H sceneStartMs={46700} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...t7} />

        <TransitionSeries.Sequence durationInFrames={185}><D16I sceneStartMs={54000} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...t8} />

        <TransitionSeries.Sequence durationInFrames={179}><D16J sceneStartMs={59700} /></TransitionSeries.Sequence>
        <TransitionSeries.Transition {...t9} />

        <TransitionSeries.Sequence durationInFrames={208}><D16K sceneStartMs={65300} /></TransitionSeries.Sequence>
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
