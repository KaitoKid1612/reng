"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Volume2 } from "lucide-react";

import { createAudioPlayer, INITIAL_AUDIO_STATE } from "@/lib/audio-player";

import type { AudioPlayable, AudioPlayer, AudioPlayerState } from "@/lib/audio-player";
import type { ReactNode } from "react";

interface AudioContextValue extends AudioPlayerState {
  play: (item: AudioPlayable) => void;
  reset: () => void;
}

interface AudioProviderProps {
  assets: Record<string, string>;
  children: ReactNode;
}

const AudioContext = createContext<AudioContextValue | null>(null);

// One player for the whole site. Leaving a page stops what it was playing and clears its status;
// the pages themselves keep React's usual reuse of shared layouts.
export function AudioProvider({ assets, children }: AudioProviderProps) {
  const pathname = usePathname();
  const [state, setState] = useState<AudioPlayerState>(INITIAL_AUDIO_STATE);
  const playerRef = useRef<AudioPlayer | null>(null);

  // In development, Strict Mode unmounts and remounts once, and a click replayed while the page
  // hydrates can create the player before that. Dropping the disposed player and its "preparing"
  // state lets the next click start a fresh one instead of reaching a player that ignores it.
  useEffect(
    () => () => {
      playerRef.current?.dispose();
      playerRef.current = null;
      setState(INITIAL_AUDIO_STATE);
    },
    [pathname],
  );

  function handlePlay(item: AudioPlayable) {
    if (!playerRef.current) {
      playerRef.current = createAudioPlayer({
        assets,
        baseUrl: process.env.NEXT_PUBLIC_AUDIO_BASE_URL || "/audio/kana",
        lessonBaseUrl: process.env.NEXT_PUBLIC_LESSON_AUDIO_BASE_URL || "/audio/lessons",
        onStateChange: setState,
      });
    }

    playerRef.current.play(item);
  }

  function handleReset() {
    playerRef.current?.reset();
  }

  return (
    <AudioContext.Provider value={{ ...state, play: handlePlay, reset: handleReset }}>
      {children}
    </AudioContext.Provider>
  );
}

export function useAudio() {
  const context = useContext(AudioContext);

  if (!context) {
    throw new Error("useAudio must be used within AudioProvider.");
  }

  return context;
}

interface AudioStatusProps {
  /** What to do on this page before anything plays; the kana chart's hint is the default. */
  idleMessage?: string;
}

export function AudioStatus({ idleMessage }: AudioStatusProps) {
  const { message, status } = useAudio();

  return (
    <p className={`audio-status ${status === "error" ? "audio-error" : ""}`} role="status">
      <Volume2 size={16} aria-hidden="true" />
      <span>{status === "idle" && idleMessage ? idleMessage : message}</span>
    </p>
  );
}
