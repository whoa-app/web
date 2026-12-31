"use client";

import type { Picture } from "@/components/demo/day";
import { SIZES, srcOf, srcSetOf } from "@/components/demo/pictures";
/**
 * What's left of a picture's light at three depths, as red, green and blue out of red, green and blue in.
 * Close to how clear sea looks, not a measurement. By the last one nothing red is left to show.
 */
const DEPTHS = [
  ".5 .06 0 0 0  .03 .86 0 0 0  0 .05 .95 0 .02  0 0 0 1 0",
  ".06 .06 .02 0 0  .02 .52 .06 0 .01  .02 .2 .74 0 .05  0 0 0 1 0",
  "0 0 0 0 0  0 .14 .05 0 .01  0 .18 .34 0 .05  0 0 0 1 0",
];

/** Lies over a picture and carries it down into the sea, which takes the red first. */
export function Sink({ picture, depth }: { picture: Picture; depth: number | null }) {
  return (
    <div className="sunk-photo" data-on={depth !== null || undefined} aria-hidden>
      <svg width="0" height="0">
        {DEPTHS.map((values, i) => (
          <filter key={i} id={`sink-${i}`} colorInterpolationFilters="sRGB" x="0" y="0" width="100%" height="100%">
            <feColorMatrix values={values} />
          </filter>
        ))}
      </svg>
      {DEPTHS.map((_, i) => (
        // eslint-disable-next-line @next/next/no-img-element -- the same file as the picture under it
        <img
          key={i}
          className="pic"
          src={srcOf(picture)}
          srcSet={srcSetOf(picture)}
          sizes={SIZES}
          alt=""
          draggable={false}
          data-aside={picture.aside}
          style={{ filter: `url(#sink-${i})` }}
          data-on={(depth ?? -1) >= i || undefined}
        />
      ))}
    </div>
  );
}
