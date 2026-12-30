"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const VIDEO_ID = "ihdiWXKrRm4"; // Di Young — Pixel Cat
const VOLUME = 35;

type YTPlayer = {
  playVideo: () => void;
  pauseVideo: () => void;
  getPlayerState: () => number;
  setVolume: (v: number) => void;
  destroy: () => void;
};

declare global {
  interface Window {
    YT?: {
      Player: new (
        el: HTMLElement,
        opts: {
          videoId: string;
          width?: string;
          height?: string;
          playerVars?: Record<string, string | number>;
          events?: {
            onReady?: (ev: { target: YTPlayer }) => void;
            onStateChange?: (ev: { data: number }) => void;
          };
        },
      ) => YTPlayer;
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

export function MusicToggle() {
  const host = useRef<HTMLDivElement>(null);
  const player = useRef<YTPlayer | null>(null);
  const pendingPlay = useRef(false);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);

  // The YouTube iframe API is only pulled in after the first click,
  // so pages that never use the toggle pay nothing for it.
  const boot = useCallback(() => {
    if (player.current || !host.current) return;

    const create = () => {
      if (player.current || !host.current || !window.YT) return;
      const mount = document.createElement("div");
      host.current.appendChild(mount);

      player.current = new window.YT.Player(mount, {
        videoId: VIDEO_ID,
        width: "1",
        height: "1",
        playerVars: {
          autoplay: 0,
          controls: 0,
          loop: 1,
          playlist: VIDEO_ID,
          playsinline: 1,
          rel: 0,
          modestbranding: 1,
        },
        events: {
          onReady: (ev) => {
            ev.target.setVolume(VOLUME);
            setReady(true);
            if (pendingPlay.current) {
              pendingPlay.current = false;
              ev.target.playVideo();
            }
          },
          onStateChange: (ev) => setPlaying(ev.data === 1),
        },
      });
    };

    if (window.YT?.Player) {
      create();
      return;
    }

    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prev?.();
      create();
    };

    if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      document.head.appendChild(script);
    }
  }, []);

  useEffect(() => {
    return () => {
      player.current?.destroy();
      player.current = null;
    };
  }, []);

  const toggle = useCallback(() => {
    const p = player.current;

    if (!p) {
      pendingPlay.current = true;
      boot();
      return;
    }

    if (!ready) {
      pendingPlay.current = true;
      return;
    }

    if (playing) p.pauseVideo();
    else p.playVideo();
  }, [boot, playing, ready]);

  return (
    <>
      {/* hidden player mount — YouTube swaps this inner node for its iframe */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-0 right-0 h-px w-px overflow-hidden opacity-0"
      >
        <div ref={host} />
      </div>

      <button
        type="button"
        onClick={toggle}
        aria-pressed={playing}
        aria-label={playing ? "Pause music: Pixel Cat" : "Play music: Pixel Cat"}
        title="Di Young — Pixel Cat"
        className={`tap fixed bottom-5 right-4 z-40 gap-2 border-2 border-ink px-3 font-mono text-[11px] uppercase tracking-wider shadow-[4px_4px_0_0_var(--color-ink)] transition-colors sm:right-6 ${
          playing
            ? "bg-lime text-ink"
            : "bg-cream text-ink hover:bg-ink hover:text-cream"
        }`}
      >
        <span aria-hidden="true" className="flex items-end gap-[2px]">
          {[5, 9, 6, 11].map((h, i) => (
            <span
              key={i}
              className="block w-[3px] bg-current"
              style={{
                height: playing ? `${h}px` : "4px",
                transition: "height 180ms steps(2, end)",
              }}
            />
          ))}
        </span>
        <span>{playing ? "Music on" : "Music"}</span>
      </button>
    </>
  );
}
