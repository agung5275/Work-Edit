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
import { D9A, D9B, D9C, D9D, D9E, D9F, D9Outro } from "../components/Dupoin9Scenes";
import { STYLE_THEME } from "../theme";
import rawCaptions from "./Dupoin_9_captions.json";

const captions = rawCaptions as WhisperWord[];

// 55.68s clean VO (main + permanent Dupoin CTA) + 1.67s full-bleed Dupoin fade-in outro, NO BGM
export const DUPOIN_9_TOTAL_FRAMES = 1728;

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

export const Dupoin_9: React.FC = () => {
  const frame = useCurrentFrame();
  const [x1, y1, x2, y2] = STYLE_THEME.easings.expoOut;
  // Cleanly fade watermark + captions right before D9Outro begins at frame 1678
  const chromeOpacity = interpolate(frame, [1666, 1678], [1, 0], {
    easing: Easing.bezier(x1, y1, x2, y2),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <MintCanvas showGrid={false}>
      <Audio src={staticFile("vo/Dupoin_9.wav")} />

      {/* Layered SFX synchronized to every motion beat (NO BGM) */}
      {/* Scene 1: Chart Terminal + Supply Rejection */}
      <SfxCombo triggerMs={0} layers={[{ category: "whoosh", variant: 0 }, { category: "pop", variant: 2, offsetFrames: 2 }]} />
      <SfxCascade category="pop" startMs={600} count={6} intervalFrames={10} volume={0.09} />
      <SfxCombo triggerMs={2933} layers={[{ category: "alert", variant: 0 }, { category: "tap", variant: 1, offsetFrames: 2 }]} />

      {/* Scene 2: BoJ 1.50% vs DXY/Gold Contradiction */}
      <SfxCombo triggerMs={6667} layers={[{ category: "swoosh", variant: 0 }, { category: "tap", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="pop" variant={1} triggerMs={8680} />
      <SfxCue category="pop" variant={2} triggerMs={11500} />
      <SfxCue category="chime" variant={1} triggerMs={14000} />

      {/* Scene 3: Head Fake + PRICED IN Stamp + Speedometer 4.95% + Fed >80% */}
      <SfxCombo triggerMs={16900} layers={[{ category: "whoosh", variant: 2 }, { category: "tap", variant: 1, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={25100} layers={[{ category: "impactSlam", variant: 1 }, { category: "zap", variant: 0, offsetFrames: 1 }]} />
      <SfxCascade category="tick" startMs={29500} count={6} intervalFrames={10} volume={0.09} />
      <SfxCue category="chime" variant={2} triggerMs={36500} />

      {/* Scene 4: US PCE 23 Des Spotlight */}
      <SfxCombo triggerMs={37867} layers={[{ category: "page", variant: 1 }, { category: "pop", variant: 3, offsetFrames: 2 }]} />
      <SfxCue category="tap" variant={0} triggerMs={39200} />

      {/* Scene 5: Vertical Price Ruler ($3,643 -> $3,613) */}
      <SfxCombo triggerMs={41567} layers={[{ category: "bassWhoosh", variant: 0 }, { category: "tap", variant: 1, offsetFrames: 2 }]} />
      <SfxCue category="alert" variant={0} triggerMs={44280} />
      <SfxCue category="subImpact" variant={1} triggerMs={47200} />

      {/* Scene 6: Official Dupoin Jakarta 2 CTA */}
      <SfxCombo triggerMs={50833} layers={[{ category: "whoosh", variant: 1 }, { category: "bloop", variant: 0, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={52500} layers={[{ category: "mouseClick", variant: 1 }, { category: "success", variant: 2, offsetFrames: 2 }]} />

      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={212}>
          <D9A />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tSlide} />
        <TransitionSeries.Sequence durationInFrames={321}>
          <D9B />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tFlip} />
        <TransitionSeries.Sequence durationInFrames={641}>
          <D9C />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tWipe} />
        <TransitionSeries.Sequence durationInFrames={123}>
          <D9D />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tSlide} />
        <TransitionSeries.Sequence durationInFrames={292}>
          <D9E />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tFlip} />
        <TransitionSeries.Sequence durationInFrames={169}>
          <D9F />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tFadeOutro} />
        <TransitionSeries.Sequence durationInFrames={50}>
          <D9Outro />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      {/* Proportional Dupoin Watermark (48px per updated standard, zIndex: 60) */}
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
