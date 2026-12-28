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
import { D11A, D11B, D11C, D11D, D11E, D11F, D11G } from "../components/Dupoin11Scenes";
import rawCaptions from "./Dupoin_11_captions.json";

const captions = rawCaptions as WhisperWord[];

// 54.37s clean VO (49.50s main + 0.25s pause + 4.62s permanent CTA) + 1.80s full-bleed Dupoin outro, NO BGM
export const DUPOIN_11_TOTAL_FRAMES = 1685;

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

export const Dupoin_11: React.FC = () => {
  const frame = useCurrentFrame();
  // Cleanly fade watermark + captions right before DupoinFullBleedOutro begins at frame 1635
  const chromeOpacity = interpolate(frame, [1619, 1635], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <MintCanvas showGrid>
      <Audio src={staticFile("vo/Dupoin_11.wav")} />

      {/* Layered SFX synced to VO cues & anticipation strikes (NO BGM per Dupoin standard) */}
      {/* Scene 1: Order Guard + "Wajib tahan tangan dulu!" */}
      <SfxCombo triggerMs={0} layers={[{ category: "whoosh", variant: 2 }, { category: "pop", variant: 2, offsetFrames: 3 }]} />
      <SfxCombo triggerMs={3360} layers={[{ category: "tap", variant: 0 }, { category: "alert", variant: 0, offsetFrames: 2 }]} />

      {/* Scene 2: Macro 5-Day Matrix + "nyapu stop loss?" */}
      <SfxCombo triggerMs={4667} layers={[{ category: "swordWhoosh", variant: 0 }, { category: "pop", variant: 0, offsetFrames: 2 }]} />
      <SfxCascade category="tick" startMs={5100} count={5} intervalFrames={4} volume={0.08} />
      <SfxCombo triggerMs={8480} layers={[{ category: "alert", variant: 0 }, { category: "snap", variant: 1, offsetFrames: 2 }]} />

      {/* Scene 3: Head Fake Stamp "Salah besar!" + Orderbook Thinning */}
      <SfxCombo triggerMs={10100} layers={[{ category: "whoosh", variant: 0 }, { category: "tap", variant: 1, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={15260} layers={[{ category: "impactSlam", variant: 1 }, { category: "zap", variant: 0, offsetFrames: 1 }]} />
      <SfxCombo triggerMs={19240} layers={[{ category: "bassWhoosh", variant: 0 }, { category: "scrollClicks", variant: 0, offsetFrames: 3 }]} />

      {/* Scene 4: Rabu 23 Des GDP 4,3% & Core PCE 0,2% Collision */}
      <SfxCombo triggerMs={22733} layers={[{ category: "page", variant: 1 }, { category: "pop", variant: 1, offsetFrames: 3 }]} />
      <SfxCue category="pop" variant={0} triggerMs={26040} />
      <SfxCue category="pop" variant={2} triggerMs={28300} />
      <SfxCombo triggerMs={31380} layers={[{ category: "subImpact", variant: 0 }, { category: "bell", variant: 1, offsetFrames: 2 }]} />

      {/* Scene 5: Pressure Chamber ("volume tipis" -> "ledakan data besar") */}
      <SfxCombo triggerMs={32900} layers={[{ category: "bassWhoosh", variant: 1 }, { category: "tap", variant: 0, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={34620} layers={[{ category: "whip", variant: 0 }, { category: "alert", variant: 0, offsetFrames: 2 }]} />

      {/* Scene 6: Whipsaw Candle + "3.644" & "3.690" */}
      <SfxCombo triggerMs={37633} layers={[{ category: "whoosh", variant: 1 }, { category: "pop", variant: 3, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={40300} layers={[{ category: "zap", variant: 0 }, { category: "whip", variant: 1, offsetFrames: 2 }]} />
      <SfxCue category="tap" variant={0} triggerMs={45160} />
      <SfxCue category="chime" variant={1} triggerMs={47380} />

      {/* Scene 7: Official Permanent Dupoin CTA (49400ms–54500ms) */}
      <SfxCombo triggerMs={49400} layers={[{ category: "whoosh", variant: 0 }, { category: "pop", variant: 0, offsetFrames: 2 }]} />
      <SfxCombo triggerMs={51380} layers={[{ category: "mouseClick", variant: 1 }, { category: "success", variant: 2, offsetFrames: 2 }]} />
      <SfxCue category="chime" variant={2} triggerMs={52800} />

      <TransitionSeries>
        {/* Scene 1: Order Guard (0ms–4667ms) */}
        <TransitionSeries.Sequence durationInFrames={152}>
          <D11A />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tSlide} />

        {/* Scene 2: Macro 5-Day Liquidity Matrix (4667ms–10100ms) */}
        <TransitionSeries.Sequence durationInFrames={175}>
          <D11B sceneStartMs={4667} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tWipe} />

        {/* Scene 3: Head Fake Stamp + Orderbook Thinning (10100ms–22733ms) */}
        <TransitionSeries.Sequence durationInFrames={393}>
          <D11C sceneStartMs={10100} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tFlip} />

        {/* Scene 4: Rabu 23 Des GDP + Core PCE Collision (22733ms–32900ms) */}
        <TransitionSeries.Sequence durationInFrames={317}>
          <D11D sceneStartMs={22733} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tSlide} />

        {/* Scene 5: Pressure Chamber (32900ms–37633ms) */}
        <TransitionSeries.Sequence durationInFrames={154}>
          <D11E sceneStartMs={32900} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tWipe} />

        {/* Scene 6: OHLC Whipsaw Candle + Twin Gates (37633ms–49400ms) */}
        <TransitionSeries.Sequence durationInFrames={367}>
          <D11F sceneStartMs={37633} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tFlip} />

        {/* Scene 7: Official Alert Console CTA without PFP (49400ms–54500ms) */}
        <TransitionSeries.Sequence durationInFrames={169}>
          <D11G />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition {...tFadeOutro} />

        {/* Scene 8: Full-Bleed Official Dupoin Logo Outro (50f) */}
        <TransitionSeries.Sequence durationInFrames={50}>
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
