import React from "react";
import { Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import { TransitionSeries, TransitionPresentation, linearTiming } from "@remotion/transitions";
import { slide } from "@remotion/transitions/slide";
import { flip } from "@remotion/transitions/flip";
import { wipe } from "@remotion/transitions/wipe";
import { fade } from "@remotion/transitions/fade";
import { MintCanvas } from "../components/MintCanvas";
import { SyncedPhraseBar, WhisperWord } from "../components/SyncedPhraseBar";
import { SfxCascade, SfxCombo, SfxCue } from "../components/SfxRig";
import { D8A, D8B, D8C, D8D, D8E, D8F, D8Outro } from "../components/Dupoin8Scenes";
import { DupoinWatermark } from "../components/DupoinBrandLayer";
import rawCaptions from "./Dupoin_8_captions.json";

const captions = rawCaptions as WhisperWord[];

// 59.87s VO + 1.67s clean full-bleed fade-in outro, NO BGM (Dupoin standard)
export const DUPOIN_8_TOTAL_FRAMES = 1850;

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

export const Dupoin_8: React.FC = () => {
  const frame = useCurrentFrame();
  // Cleanly fade watermark + captions right before D8Outro begins at frame 1800
  const chromeOpacity = interpolate(frame, [1782, 1798], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <MintCanvas showGrid={false}>
      <Audio src={staticFile("vo/Dupoin_8.wav")} />

      {/* Layered SFX synchronized to every motion beat (NO BGM) */}
      {/* Scene 1: iPhone Lockscreen & Notifications */}
      <SfxCombo triggerMs={0} layers={[{ category: "whoosh", variant: 2 }, { category: "pop", variant: 2, offsetFrames: 2 }]} />
      <SfxCue category="softNotif" variant={0} triggerMs={2800} />
      <SfxCue category="bell" variant={1} triggerMs={4500} />
      <SfxCombo triggerMs={5600} layers={[{ category: "alert", variant: 0 }, { category: "pop", variant: 0, offsetFrames: 2 }]} />

      {/* Scene 2: Sculpted Dial 1.00% -> 1.50% */}
      <SfxCombo triggerMs={7567} layers={[{ category: "swoosh", variant: 0 }, { category: "whoosh", variant: 0, offsetFrames: 2 }]} />
      <SfxCascade category="tick" startMs={8200} count={6} intervalFrames={9} volume={0.09} />
      <SfxCue category="chime" variant={1} triggerMs={11360} />
      <SfxCue category="pop" variant={1} triggerMs={14420} />
      <SfxCue category="pop" variant={2} triggerMs={15800} />

      {/* Scene 3: Head Fake + Stamp + Ueda Waveform + USD/JPY 161.96 */}
      <SfxCombo triggerMs={17000} layers={[{ category: "whip", variant: 0 }, { category: "subImpact", variant: 1, offsetFrames: 1 }]} />
      <SfxCombo triggerMs={20600} layers={[{ category: "impactSlam", variant: 1 }, { category: "zap", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="bloop" variant={0} triggerMs={22120} />
      <SfxCombo triggerMs={26580} layers={[{ category: "bassWhoosh", variant: 0 }, { category: "tap", variant: 1, offsetFrames: 3 }]} />
      <SfxCombo triggerMs={32760} layers={[{ category: "alert", variant: 0 }, { category: "riser", variant: 1, offsetFrames: 2 }]} />

      {/* Scene 4: News Today Calendar (ECB + BoE) */}
      <SfxCombo triggerMs={36333} layers={[{ category: "page", variant: 1 }, { category: "pop", variant: 3, offsetFrames: 3 }]} />
      <SfxCue category="chime" variant={0} triggerMs={38400} />
      <SfxCue category="snap" variant={1} triggerMs={40800} />

      {/* Scene 5: Candles + Quadruple Witching */}
      <SfxCombo triggerMs={43100} layers={[{ category: "swordWhoosh", variant: 0 }, { category: "whoosh", variant: 2, offsetFrames: 2 }]} />
      <SfxCascade category="pop" startMs={50500} count={4} intervalFrames={9} volume={0.14} />

      {/* Scene 6: Checklist + Cursor Press CTA */}
      <SfxCombo triggerMs={54000} layers={[{ category: "whoosh", variant: 1 }, { category: "tap", variant: 0, offsetFrames: 2 }]} />
      <SfxCascade category="tap" startMs={54200} count={3} intervalFrames={18} volume={0.11} />
      <SfxCue category="chime" variant={2} triggerMs={56700} />
      <SfxCombo triggerMs={57800} layers={[{ category: "mouseClick", variant: 1 }, { category: "success", variant: 2, offsetFrames: 2 }]} />

      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={239}>
          <D8A />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tSlide} />
        <TransitionSeries.Sequence durationInFrames={297}>
          <D8B />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tFlip} />
        <TransitionSeries.Sequence durationInFrames={592}>
          <D8C />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tWipe} />
        <TransitionSeries.Sequence durationInFrames={215}>
          <D8D />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tSlide} />
        <TransitionSeries.Sequence durationInFrames={339}>
          <D8E />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tWipe} />
        <TransitionSeries.Sequence durationInFrames={196}>
          <D8F />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tFadeOutro} />
        <TransitionSeries.Sequence durationInFrames={50}>
          <D8Outro />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      <DupoinWatermark opacity={chromeOpacity} />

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
