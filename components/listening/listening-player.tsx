"use client";

import { Pause, Play, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { lessonAudioUrl } from "@/lib/lesson-audio-url";

interface ListeningPlayerProps {
  audio: string | null;
  maxListens: number | null;
  listenCount: number;
  onListen: () => void;
  // A JLPT mock exam plays each clip once straight through, as the real test does.
  isSinglePass?: boolean;
  // The results page: the learner replays a clip as often as they like to check it against the
  // answer and the transcript. Nothing is counted and no limit applies.
  isReview?: boolean;
}

type PlayerState = "idle" | "loading" | "playing" | "paused" | "error";

const LOAD_TIMEOUT_MS = 10_000;
const REWIND_SECONDS = 5;

// One clip at a time. Every card of an attempt stays mounted (one-question view only hides the
// others), so a clip still running on the question the learner left would play over the next one;
// starting a clip pauses whichever other player is playing.
let playingElement: HTMLAudioElement | null = null;

const STATE_TEXT: Record<PlayerState, string> = {
  idle: "",
  loading: "Đang tải audio…",
  playing: "Đang phát",
  paused: "Đã tạm dừng",
  error:
    "Chưa tải được audio. Kiểm tra mạng rồi bấm Nghe để thử lại; lần lỗi không tính lượt nghe.",
};

// docs/06: no seek bar, a 5-second rewind and a pitch-preserving 0.75x speed. A listen is
// counted only when playback actually starts from the beginning. A single-pass player has none of
// the controls: once started, a clip plays to the end (a pause by the device can be resumed).
export function ListeningPlayer({
  audio,
  maxListens,
  listenCount,
  onListen,
  isSinglePass = false,
  isReview = false,
}: ListeningPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fromStartRef = useRef(true);
  const timerRef = useRef<number | null>(null);
  const onListenRef = useRef(onListen);
  const [state, setState] = useState<PlayerState>("idle");
  const [isSlow, setIsSlow] = useState(false);
  const url = lessonAudioUrl(audio);
  const isLimitReached = maxListens !== null && listenCount >= maxListens;

  useEffect(() => {
    onListenRef.current = onListen;
  }, [onListen]);

  useEffect(
    () => () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      const element = audioRef.current;
      if (element) {
        element.pause();
        element.removeAttribute("src");
        element.load();
        if (playingElement === element) {
          playingElement = null;
        }
      }
    },
    [],
  );

  function clearTimer() {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }

  function fail() {
    clearTimer();
    audioRef.current?.pause();
    // A failed element is discarded so the next attempt reloads the file.
    audioRef.current = null;
    fromStartRef.current = true;
    setState("error");
  }

  function createElement(source: string) {
    const element = new Audio(source);
    element.preload = "auto";
    element.addEventListener("playing", () => {
      if (playingElement && playingElement !== element) {
        playingElement.pause();
      }
      playingElement = element;
      clearTimer();
      setState("playing");
      if (fromStartRef.current) {
        fromStartRef.current = false;
        onListenRef.current();
      }
    });
    element.addEventListener("pause", () => {
      if (playingElement === element) {
        playingElement = null;
      }
      setState((current) => (current === "playing" ? "paused" : current));
    });
    element.addEventListener("ended", () => {
      if (playingElement === element) {
        playingElement = null;
      }
      fromStartRef.current = true;
      setState("idle");
    });
    element.addEventListener("error", fail);
    return element;
  }

  function handlePlay() {
    if (!url) {
      return;
    }
    const current = audioRef.current;
    if (current && state === "playing") {
      if (!isSinglePass) {
        current.pause();
      }
      return;
    }
    if (fromStartRef.current && isLimitReached) {
      return;
    }
    audioRef.current = current ?? createElement(url);
    audioRef.current.playbackRate = isSlow ? 0.75 : 1;
    audioRef.current.preservesPitch = true;
    setState("loading");
    clearTimer();
    timerRef.current = window.setTimeout(fail, LOAD_TIMEOUT_MS);
    void audioRef.current.play().catch(fail);
  }

  function handleRewind() {
    if (audioRef.current) {
      audioRef.current.currentTime = Math.max(0, audioRef.current.currentTime - REWIND_SECONDS);
    }
  }

  function handleSpeed() {
    const next = !isSlow;
    setIsSlow(next);
    if (audioRef.current) {
      audioRef.current.playbackRate = next ? 0.75 : 1;
    }
  }

  if (!url) {
    return <p className="small muted">Câu này chưa có audio.</p>;
  }

  const canPause = !isSinglePass && state === "playing";
  let statusClass = "small muted";
  if (state === "error") {
    statusClass = "small error-text";
  } else if (isSinglePass && state === "playing") {
    statusClass = "visually-hidden";
  }
  let playLabel = isReview ? "Nghe lại" : "Nghe";
  if (state === "playing") {
    playLabel = isSinglePass ? "Đang phát" : "Tạm dừng";
  } else if (state === "paused" && isSinglePass) {
    playLabel = "Phát tiếp";
  }
  return (
    <div className="listening-player">
      <div className="button-row">
        <Button
          variant="outline"
          onClick={handlePlay}
          disabled={
            (isSinglePass && (state === "playing" || state === "loading")) ||
            (state !== "playing" && state !== "paused" && isLimitReached)
          }
        >
          {canPause ? (
            <Pause size={18} aria-hidden="true" />
          ) : (
            <Play size={18} aria-hidden="true" />
          )}
          {playLabel}
        </Button>
        {!isSinglePass && (
          <>
            <Button
              variant="ghost"
              onClick={handleRewind}
              disabled={state !== "playing" && state !== "paused"}
            >
              <RotateCcw size={18} aria-hidden="true" />
              Lùi 5 giây
            </Button>
            <Button variant="ghost" aria-pressed={isSlow} onClick={handleSpeed}>
              Chậm 0,75x
            </Button>
          </>
        )}
      </div>
      {isSinglePass && <p className="small muted">Chỉ phát một lần, như đề thật.</p>}
      {!isReview && (
        <p className="listen-count small muted" data-testid="listen-count">
          Đã nghe {listenCount} lần{maxListens !== null ? ` / tối đa ${maxListens}` : ""}
        </p>
      )}
      {/* While a single-pass clip plays, its button already reads "Đang phát": the status line
          says it to screen readers only. */}
      <p className={statusClass} role="status">
        {isLimitReached && state === "idle" ? "Đã hết số lần nghe cho câu này." : STATE_TEXT[state]}
      </p>
    </div>
  );
}
