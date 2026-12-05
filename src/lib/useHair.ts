import { useEffect, useRef } from "react";
import { startHair, type Hair, type HairOptions } from "./hair";

/** Runs Remya's curls on a canvas for as long as the component is mounted. */
export function useHair(opts: HairOptions) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const hair = useRef<Hair | null>(null);
  // The strands and callbacks are fixed for the life of the canvas.
  const options = useRef(opts);

  useEffect(() => {
    if (!canvas.current) return;
    const h = startHair(canvas.current, options.current);
    hair.current = h;
    return () => {
      h.stop();
      hair.current = null;
    };
  }, []);

  return { canvas, hair };
}
