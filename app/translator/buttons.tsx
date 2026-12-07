"use client";

import { DocumentDuplicateIcon, SpeakerWaveIcon } from "@heroicons/react/24/solid";
import clsx from "clsx";
import { useEffect, useRef, useState } from "react";
import { announceScreenReader } from "@/lib/utils";

export function CopyButton({ text, disabled }: { text?: string; disabled?: boolean }) {
  async function handleClick() {
    try {
      await navigator.clipboard.writeText(text!);
      announceScreenReader("Translation result copied");
    } catch (error) {
      console.error(error);
      announceScreenReader("Failed to copy");
    }
  }
  disabled = !text || disabled;

  return (
    <button
      className={clsx(
        "size-12 text-black bg-gray-400 active:brightness-90 disabled:opacity-70 border border-black rounded-sm",
        !disabled && "hover:brightness-110",
      )}
      title="Copy Translation"
      aria-label="Copy Translation"
      disabled={disabled}
      onClick={handleClick}
    >
      <DocumentDuplicateIcon className="size-full" />
    </button>
  );
}

export function PlayTTSButton({
  sources,
  preloadNext,
  autoplayGap,
  label,
  activeLabel,
  disabled,
}: {
  sources?: string[];
  preloadNext?: boolean;
  autoplayGap?: number;
  label: string;
  activeLabel?: string;
  disabled?: boolean;
}) {
  const audioRef = useRef<{ main: HTMLAudioElement; preloader: HTMLAudioElement }>(null);
  const indexRef = useRef(0);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (!sources?.length) return;
    const audio = new Audio();
    const preloader = new Audio();
    audio.preload = "none";
    preloader.preload = "auto";
    audio.src = sources[0];
    audioRef.current = { main: audio, preloader };
    indexRef.current = 0;
    audio.onended = () => {
      if (indexRef.current >= sources.length - 1) {
        setIsPlaying(false);
      } else {
        const nextIndex = ++indexRef.current;
        const nextSrc = sources[nextIndex];
        audio.src = nextSrc;
        if (preloadNext && nextIndex < sources.length - 1) preloader.src = sources[nextIndex + 1];
        if (autoplayGap) setTimeout(() => audio.play(), autoplayGap);
        else audio.play();
      }
    };
    return () => {
      audio.pause();
      audio.onended = null;
      preloader.src = "";
      setIsPlaying(false);
    };
  }, [sources, preloadNext, autoplayGap]);
  disabled = !sources?.length || disabled;

  return (
    <button
      aria-label={isPlaying && activeLabel ? activeLabel : label}
      className={clsx(
        "size-12 bg-gray-400 text-black disabled:opacity-70 border border-black rounded-sm",
        isPlaying && "brightness-90",
        !disabled && !isPlaying && "hover:brightness-110",
      )}
      disabled={disabled}
      onClick={() => {
        setIsPlaying(!isPlaying);
        if (!isPlaying) {
          indexRef.current = 0;
          audioRef.current!.main.src = sources![0];
          if (preloadNext && sources!.length > 1) audioRef.current!.preloader.src = sources![1];
          audioRef.current!.main.play();
        } else {
          audioRef.current!.main.pause();
          audioRef.current!.main.currentTime = 0;
          indexRef.current = 0;
        }
      }}
    >
      <SpeakerWaveIcon className="size-full" />
    </button>
  );
}
