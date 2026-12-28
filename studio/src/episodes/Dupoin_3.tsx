import React from "react";
import { Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import { TransitionSeries, TransitionPresentation, linearTiming } from "@remotion/transitions";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import { flip } from "@remotion/transitions/flip";
import { fade } from "@remotion/transitions/fade";
import { MintCanvas } from "../components/MintCanvas";
import { SyncedPhraseBar, WhisperWord } from "../components/SyncedPhraseBar";
import { SfxCascade, SfxCombo, SfxCue } from "../components/SfxRig";
import { D3A, D3B, D3C, D3D, D3Outro } from "../components/Dupoin3Scenes";
import { DupoinWatermark } from "../components/DupoinBrandLayer";
import rawCaptions from "./Dupoin_3_captions.json";

const captions = rawCaptions as WhisperWord[];

export const DUPOIN_3_TOTAL_FRAMES = 1440; // 48.0s @ 30fps (46.5s + 1.5s logo outro)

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

export const Dupoin_3: React.FC = () => {
  const frame = useCurrentFrame();
  const chromeOpacity = interpolate(frame, [1379, 1395], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <MintCanvas>
      <Audio src={staticFile("vo/Dupoin_3.mp3")} />

      {/* Layered SFX: Stakes & Checklist */}
      <SfxCombo triggerMs={0} layers={[{ category: "boom", variant: 0 }, { category: "swoosh", variant: 1, offsetFrames: 1 }]} />
      <SfxCue category="pop" variant={0} triggerMs={2400} />
      <SfxCue category="pop" variant={1} triggerMs={3400} />
      <SfxCombo triggerMs={4920} layers={[{ category: "whip", variant: 0 }, { category: "alert", variant: 0, offsetFrames: 2 }]} />

      {/* Scene 2: Gold & Fed Rate */}
      <SfxCombo triggerMs={8720} layers={[{ category: "swordWhoosh", variant: 0 }, { category: "snap", variant: 0, offsetFrames: 3 }]} />
      <SfxCascade category="tick" startMs={9800} count={6} intervalFrames={12} volume={0.08} />
      <SfxCue category="chime" variant={0} triggerMs={13500} />

      {/* Scene 3: Head Fake -> 4 Bank Sentral */}
      <SfxCombo triggerMs={19140} layers={[{ category: "bassWhoosh", variant: 0 }, { category: "bloop", variant: 0, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={23580} layers={[{ category: "impactSlam", variant: 1 }, { category: "zap", variant: 0, offsetFrames: 1 }, { category: "alert", variant: 1, offsetFrames: 3 }]} />
      <SfxCue category="tap" variant={0} triggerMs={26940} />
      <SfxCue category="tap" variant={1} triggerMs={28320} />
      <SfxCue category="tap" variant={2} triggerMs={28900} />
      <SfxCue category="riser" variant={0} triggerMs={31120} />

      {/* Scene 4: Key Levels & CTA */}
      <SfxCombo triggerMs={34940} layers={[{ category: "whoosh", variant: 0 }, { category: "pop", variant: 2, offsetFrames: 3 }]} />
      <SfxCombo triggerMs={42460} layers={[{ category: "chime", variant: 1 }, { category: "tap", variant: 0, offsetFrames: 2 }]} />

      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={273}>
          <D3A />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tSlide} />
        <TransitionSeries.Sequence durationInFrames={325}>
          <D3B />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tFlip} />
        <TransitionSeries.Sequence durationInFrames={488}>
          <D3C />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tWipe} />
        <TransitionSeries.Sequence durationInFrames={347}>
          <D3D />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tFadeOutro} />
        <TransitionSeries.Sequence durationInFrames={61}>
          <D3Outro />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      <DupoinWatermark opacity={chromeOpacity} />

      <div style={{ opacity: chromeOpacity }}>
        <SyncedPhraseBar
          words={captions}
          topOffset={325}
          maxWordsPerPhrase={4}
          variant="karaoke-pop"
        />
      </div>
    </MintCanvas>
  );
};
