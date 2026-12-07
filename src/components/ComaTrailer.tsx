import { useEffect, useRef, useState } from "react";
import { createPortal, flushSync } from "react-dom";
import { CloseIcon } from "./icons";
import { track } from "../lib/analytics";

type Teaser = { title: string; src: string; poster: string };

const COMA: Teaser = { title: "Man in Coma", src: "/side/coma/trailer.mp4", poster: "/side/coma/peace.webp" };
const STORY: Teaser = { title: "The Story Maker", src: "/side/story/teaser.mp4", poster: "/side/story/teaser-poster.webp" };

export const useComaTrailer = (from: string) => useTeaser(COMA, from);
export const useStoryTeaser = (from: string) => useTeaser(STORY, from);

/**
 * A concept teaser, in a dialog over whatever page asked for it.
 * `watch` must be called straight from a click or tap: browsers only let a
 * video start with sound from inside the gesture itself.
 */
function useTeaser({ title, src, poster }: Teaser, from: string) {
  const [open, setOpen] = useState(false);
  const video = useRef<HTMLVideoElement>(null);

  const close = () => {
    video.current?.pause();
    setOpen(false);
  };
  const watch = () => {
    // Put the video on the page now, so play() below still counts as part of this tap.
    flushSync(() => setOpen(true));
    const v = video.current;
    if (!v) return;
    v.currentTime = 0;
    v.play().catch(() => {
      /* Left on its poster with the browser's own play button. */
    });
    track("trailer_play", { title, from });
  };

  useEffect(() => {
    if (!open) return;
    // Capture, so Escape closes the trailer and not the story underneath it.
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      video.current?.pause();
      setOpen(false);
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [open]);

  const dialog = open
    ? createPortal(
        <div className="mc-trailer" role="dialog" aria-modal="true" aria-label={`${title} concept teaser`} onClick={close}>
          <video
            ref={video}
            src={src}
            poster={poster}
            controls
            playsInline
            preload="auto"
            onClick={(e) => e.stopPropagation()}
            onEnded={() => track("trailer_complete", { title })}
          />
          <button className="icon-btn mc-trailer__close" onClick={close} aria-label="Close the concept teaser">
            <CloseIcon />
          </button>
        </div>,
        document.body,
      )
    : null;

  return { watch, dialog };
}
