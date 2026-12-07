import React from "react";
import { Composition } from "remotion";
import { StarterShort } from "./compositions/StarterShort";
import { Vo1_V2_Revisi } from "./episodes/Vo1_V2_Revisi";
import { Vo2_V1, VO2_TOTAL_FRAMES } from "./episodes/Vo2_V1";
import { Konten_NFP, KONTEN_NFP_TOTAL_FRAMES } from "./episodes/Konten_NFP";
import { Scalvex_1, SCALVEX_1_TOTAL_FRAMES } from "./episodes/Scalvex_1";
import { Scalvex_2, SCALVEX_2_TOTAL_FRAMES } from "./episodes/Scalvex_2";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Scalvex2"
        component={Scalvex_2}
        durationInFrames={SCALVEX_2_TOTAL_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Scalvex1"
        component={Scalvex_1}
        durationInFrames={SCALVEX_1_TOTAL_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="KontenNFP"
        component={Konten_NFP}
        durationInFrames={KONTEN_NFP_TOTAL_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Vo2V1"
        component={Vo2_V1}
        durationInFrames={VO2_TOTAL_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Vo1V2Revisi"
        component={Vo1_V2_Revisi}
        durationInFrames={2405}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="StarterShort"
        component={StarterShort}
        durationInFrames={150}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{
          hookText: "STYLE BIBLE READY",
          subText: "Taruh referensi di references/ & VO di vo/inbox/",
        }}
      />
    </>
  );
};
