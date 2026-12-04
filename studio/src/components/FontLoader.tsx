import React from "react";
import { staticFile } from "remotion";

export const FontLoader: React.FC = () => {
  return (
    <style>
      {`
        @font-face {
          font-family: 'Poppins';
          src: url('${staticFile("fonts/poppins.regular.ttf")}') format('truetype');
          font-weight: 400;
          font-style: normal;
        }
        @font-face {
          font-family: 'Poppins';
          src: url('${staticFile("fonts/poppins.medium.ttf")}') format('truetype');
          font-weight: 500;
          font-style: normal;
        }
        @font-face {
          font-family: 'Poppins';
          src: url('${staticFile("fonts/poppins.semibold.ttf")}') format('truetype');
          font-weight: 600;
          font-style: normal;
        }
        @font-face {
          font-family: 'Poppins';
          src: url('${staticFile("fonts/poppins.bold.ttf")}') format('truetype');
          font-weight: 700;
          font-style: normal;
        }
        @font-face {
          font-family: 'Poppins';
          src: url('${staticFile("fonts/poppins.extrabold.ttf")}') format('truetype');
          font-weight: 800;
          font-style: normal;
        }
      `}
    </style>
  );
};
