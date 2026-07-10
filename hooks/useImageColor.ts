"use client";

import { useEffect, useState } from "react";
import ColorThief from "colorthief";

export function useImageColor(imageUrl: string) {
  const [style, setStyle] = useState<React.CSSProperties>({});

  useEffect(() => {
    if (!imageUrl) return;

    const img = new Image();
    img.crossOrigin = "Anonymous";
    img.src = imageUrl;

    img.onload = () => {
      try {
        const colorThief = new ColorThief();
        const color = colorThief.getColor(img); // [r,g,b]
        const rgb = `rgb(${color[0]}, ${color[1]}, ${color[2]})`;

        setStyle({
          backgroundImage: `linear-gradient(to bottom, ${rgb}, black)`,
        });
      } catch (err) {
        console.error("ColorThief error:", err);
      }
    };
  }, [imageUrl]);

  return style;
}
