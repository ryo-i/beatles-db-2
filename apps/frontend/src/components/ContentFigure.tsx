import React from "react";

type ContentFigureProps = {
  src?: string;
  alt?: string;
};

/** 本文用の画像。外縁が背景と同化しないよう、既存 UI と同じ stone の細い線を付ける。 */
export const ContentFigure = ({ src, alt }: ContentFigureProps) => {
  if (!src) {
    return null;
  }

  return (
    <figure className="mb-6 max-w-md">
      <img
        src={src}
        alt={alt ?? ""}
        className="w-full border border-stone-300"
      />
    </figure>
  );
};
