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
import { D10A, D10B, D10C, D10D, D10E, D10F, D10Outro } from "../components/Dupoin10Scenes";
import { STYLE_THEME } from "../theme";
import rawCaptions from "./Dupoin_10_captions.json";

const captions = rawCaptions as WhisperWord[];

// 61.36s clean VO (main + permanent Dupoin CTA) + 1.67s full-bleed Dupoin fade-in outro, NO BGM
export const DUPOIN_10_TOTAL_FRAMES = 1898;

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

export const Dupoin_10: React.FC = () => {
  const frame = useCurrentFrame();
  const [x1, y1, x2, y2] = STYLE_THEME.easings.expoOut;
  // Cleanly fade watermark + captions right before D10Outro begins at frame 1848
  const chromeOpacity = interpolate(frame, [1836, 1848], [1, 0], {
    easing: Easing.bezier(x1, y1, x2, y2),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <MintCanvas showGrid={false}>
      <Audio src={staticFile("vo/Dupoin_10.wav")} />

      {/* Layered SFX synchronized to every motion beat (NO BGM) */}
      {/* Scene 1: Weekly Loss Streak + Bearish */}
      <SfxCombo triggerMs={0} layers={[{ category: "whoosh", variant: 0 }, { category: "pop", variant: 2, offsetFrames: 2 }]} />
      <SfxCue category="subImpact" variant={1} triggerMs={3540} />
      <SfxCue category="alert" variant={0} triggerMs={6000} />

      {/* Scene 2: FOMC Speakers */}
      <SfxCombo triggerMs={7733} layers={[{ category: "swoosh", variant: 0 }, { category: "tap", variant: 0, offsetFrames: 2 }]} />
      <SfxCascade category="pop" startMs={8267} count={4} intervalFrames={14} volume={0.10} />

      {/* Scene 3: Head Fake + Fed 3v1 + UoM 56.4 */}
      <SfxCombo triggerMs={13267} layers={[{ category: "whoosh", variant: 2 }, { category: "tap", variant: 1, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={18540} layers={[{ category: "impactSlam", variant: 1 }, { category: "zap", variant: 0, offsetFrames: 1 }]} />
      <SfxCascade category="tick" startMs={23600} count={3} intervalFrames={10} volume={0.09} />
      <SfxCue category="chime" variant={1} triggerMs={30600} />
      <SfxCue category="alert" variant={0} triggerMs={34300} />

      {/* Scene 4: Circular PCE Radar & Split Paths */}
      <SfxCombo triggerMs={35667} layers={[{ category: "page", variant: 1 }, { category: "pop", variant: 3, offsetFrames: 2 }]} />
      <SfxCue category="pop" variant={0} triggerMs={38733} />

      {/* Scene 5: Support & Resistance Matrix (S3-R3) */}
      <SfxCombo triggerMs={40300} layers={[{ category: "bassWhoosh", variant: 0 }, { category: "tap", variant: 1, offsetFrames: 2 }]} />
      <SfxCue category="pop" variant={1} triggerMs={41100} />
      <SfxCue category="tap" variant={0} triggerMs={43767} />
      <SfxCue category="tap" variant={1} triggerMs={45767} />
      <SfxCue category="alert" variant={0} triggerMs={47900} />
      <SfxCascade category="pop" startMs={51900} count={3} intervalFrames={11} volume={0.09} />
      <SfxCue category="chime" variant={2} triggerMs={54320} />

      {/* Scene 6: Official Dupoin Jakarta 2 CTA (No PFP) */}
      <SfxCombo triggerMs={56667} layers={[{ category: "whoosh", variant: 1 }, { category: "bloop", variant: 0, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={58333} layers={[{ category: "mouseClick", variant: 1 }, { category: "success", variant: 2, offsetFrames: 2 }]} />

      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={244}>
          <D10A />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tSlide} />
        <TransitionSeries.Sequence durationInFrames={180}>
          <D10B />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tFlip} />
        <TransitionSeries.Sequence durationInFrames={684}>
          <D10C />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tWipe} />
        <TransitionSeries.Sequence durationInFrames={151}>
          <D10D />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tSlide} />
        <TransitionSeries.Sequence durationInFrames={505}>
          <D10E />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tFlip} />
        <TransitionSeries.Sequence durationInFrames={164}>
          <D10F />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tFadeOutro} />
        <TransitionSeries.Sequence durationInFrames={50}>
          <D10Outro />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      {/* Proportional Dupoin Watermark (48px, zIndex: 60) */}
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          fontFamily: "'DupoinWatermark', Arial, sans-serif",
          fontWeight: 700,
          fontSize: 48,
          color: "rgba(15, 23, 42, 0.11)",
          letterSpacing: 0.8,
          pointerEvents: "none",
          userSelect: "none",
          zIndex: 60,
          whiteSpace: "nowrap",
          opacity: chromeOpacity,
        }}
      >
        <style>{`@font-face { font-family: 'DupoinWatermark'; src: url('${staticFile("brands/dupoin/ARIALBD.TTF")}') format('truetype'); }`}</style>
        www.dupoinjkt2.com
      </div>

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
