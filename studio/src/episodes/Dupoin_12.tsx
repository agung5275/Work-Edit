import React from "react";
import { Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import { TransitionSeries, TransitionPresentation, linearTiming } from "@remotion/transitions";
import { slide } from "@remotion/transitions/slide";
import { flip } from "@remotion/transitions/flip";
import { wipe } from "@remotion/transitions/wipe";
import { fade } from "@remotion/transitions/fade";
import { MintCanvas } from "../components/MintCanvas";
import { DupoinFullBleedOutro, DupoinWatermark } from "../components/DupoinBrandLayer";
import { SyncedPhraseBar, WhisperWord } from "../components/SyncedPhraseBar";
import { SfxCascade, SfxCombo, SfxCue } from "../components/SfxRig";
import { D12A, D12B, D12C, D12D, D12E, D12F } from "../components/Dupoin12Scenes";
import rawCaptions from "./Dupoin_12_captions.json";

const captions = rawCaptions as WhisperWord[];

// 54.22s clean VO (49.35s main + 0.25s pause + 4.62s permanent CTA) + 1.80s full-bleed Dupoin outro, NO BGM
export const DUPOIN_12_TOTAL_FRAMES = 1681;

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

export const Dupoin_12: React.FC = () => {
  const frame = useCurrentFrame();
  // Cleanly fade watermark + captions right before DupoinFullBleedOutro begins at frame 1627
  const chromeOpacity = interpolate(frame, [1611, 1627], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <MintCanvas showGrid>
      <Audio src={staticFile("vo/Dupoin_12.wav")} />

      {/* Layered SFX synced to VO & motion beats (NO BGM per Dupoin standard) */}
      {/* Scene 1: Rebound M15 + BUY Trap Shake */}
      <SfxCombo triggerMs={0} layers={[{ category: "whoosh", variant: 1 }, { category: "pop", variant: 0, offsetFrames: 3 }]} />
      <SfxCascade category="tick" startMs={1000} count={6} intervalFrames={5} volume={0.07} />
      <SfxCombo triggerMs={4600} layers={[{ category: "tap", variant: 0 }, { category: "alert", variant: 0, offsetFrames: 2 }]} />

      {/* Scene 2: Big Question Tactical Dial */}
      <SfxCombo triggerMs={7900} layers={[{ category: "swoosh", variant: 0 }, { category: "pop", variant: 1, offsetFrames: 2 }]} />
      <SfxCue category="alert" variant={0} triggerMs={12400} />

      {/* Scene 3: Head Fake A (2W Slide + DXY Softness) */}
      <SfxCombo triggerMs={14267} layers={[{ category: "page", variant: 0 }, { category: "pop", variant: 2, offsetFrames: 3 }]} />
      <SfxCue category="tap" variant={1} triggerMs={19200} />

      {/* Scene 4: Head Fake B (4.25% + 84% CME FedWatch + 4.90% Yield) */}
      <SfxCombo triggerMs={21867} layers={[{ category: "impactSlam", variant: 0 }, { category: "zap", variant: 0, offsetFrames: 2 }]} />
      <SfxCue category="pop" variant={0} triggerMs={23920} />
      <SfxCascade category="tick" startMs={26040} count={6} intervalFrames={5} volume={0.08} />
      <SfxCombo triggerMs={30640} layers={[{ category: "subImpact", variant: 0 }, { category: "alert", variant: 0, offsetFrames: 2 }]} />

      {/* Scene 5: Level Penentu (Tuesday Consumer Confidence + OHLC Decision Matrix) */}
      <SfxCombo triggerMs={33467} layers={[{ category: "bassWhoosh", variant: 0 }, { category: "pop", variant: 1, offsetFrames: 3 }]} />
      <SfxCue category="tap" variant={0} triggerMs={38200} />
      <SfxCue category="alert" variant={0} triggerMs={40100} />
      <SfxCombo triggerMs={45400} layers={[{ category: "whip", variant: 1 }, { category: "subImpact", variant: 1, offsetFrames: 2 }]} />

      {/* Scene 6: Slim iPhone Permanent CTA */}
      <SfxCombo triggerMs={49467} layers={[{ category: "whoosh", variant: 2 }, { category: "pop", variant: 2, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={51400} layers={[{ category: "mouseClick", variant: 0 }, { category: "success", variant: 1, offsetFrames: 2 }]} />

      <TransitionSeries>
        {/* Scene 1: Rebound M15 + BUY Trap (0ms–7900ms) */}
        <TransitionSeries.Sequence durationInFrames={249}>
          <D12A />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tSlide} />

        {/* Scene 2: Tactical Gauge Dial (7900ms–14267ms) */}
        <TransitionSeries.Sequence durationInFrames={203}>
          <D12B sceneStartMs={7900} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tWipe} />

        {/* Scene 3: 3D Tilted 2W Slide + DXY (14267ms–21867ms) */}
        <TransitionSeries.Sequence durationInFrames={242}>
          <D12C sceneStartMs={14267} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tFlip} />

        {/* Scene 4: Head Fake B Rose Macro Wall (21867ms–33467ms) */}
        <TransitionSeries.Sequence durationInFrames={360}>
          <D12D sceneStartMs={21867} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tWipe} />

        {/* Scene 5: Level Penentu OHLC Ladder (33467ms–49467ms) */}
        <TransitionSeries.Sequence durationInFrames={492}>
          <D12E sceneStartMs={33467} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tSlide} />

        {/* Scene 6: Slim 9:19.5 iPhone Mockup Permanent CTA (49467ms–54233ms) */}
        <TransitionSeries.Sequence durationInFrames={159}>
          <D12F sceneStartMs={49467} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tFadeOutro} />

        {/* Scene 7: Official Full-Bleed Dupoin Logo Outro (54f) */}
        <TransitionSeries.Sequence durationInFrames={54}>
          <DupoinFullBleedOutro />
        </TransitionSeries.Sequence>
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
