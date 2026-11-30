"use client";

import { Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { firstUnheardClip } from "@/lib/exam-listening";
import { lessonAudioUrl } from "@/lib/lesson-audio-url";

export interface ListeningClip {
  id: string;
  audio: string | null;
  // The question number the learner sees.
  position: number;
  answerSeconds: number;
}

interface ExamListeningRunProps {
  clips: readonly ListeningClip[];
  // Listens saved in the draft when the section opened; heard clips are not played again.
  initialListens: Readonly<Record<string, number>>;
  isLocked: boolean;
  onListen: (questionId: string) => void;
  // A clip starts: the page shows its question.
  onClipStart: (questionId: string) => void;
}

type Phase = "ready" | "loading" | "playing" | "paused" | "answering" | "error" | "done";

const LOAD_TIMEOUT_MS = 10_000;

/**
 * The listening section of a mock exam as the exam room runs it: every clip once, one after
 * another, each followed by a few seconds to mark the answer, then the next starts by itself.
 * The learner only starts the run (a browser plays sound after a tap) and resumes it if the
 * device stops it. A reload goes on from the first clip not heard.
 */
export function ExamListeningRun({
  clips,
  initialListens,
  isLocked,
  onListen,
  onClipStart,
}: ExamListeningRunProps) {
  const [startIndex] = useState(() =>
    firstUnheardClip(
      clips.map((clip) => clip.id),
      initialListens,
    ),
  );
  const [index, setIndex] = useState(startIndex);
  const [phase, setPhase] = useState<Phase>(startIndex >= clips.length ? "done" : "ready");
  const [secondsLeft, setSecondsLeft] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const callbacks = useRef({ onListen, onClipStart });
  const clip = clips[index] ?? null;

  useEffect(() => {
    callbacks.current = { onListen, onClipStart };
  }, [onListen, onClipStart]);

  function clearTimer() {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }

  function stopAudio() {
    const element = audioRef.current;
    audioRef.current = null;
    if (element) {
      element.pause();
      element.removeAttribute("src");
      element.load();
    }
  }

  useEffect(
    () => () => {
      clearTimer();
      stopAudio();
    },
    [],
  );

  // Submitting the section or the exam stops the run where it is.
  useEffect(() => {
    if (isLocked) {
      clearTimer();
      stopAudio();
    }
  }, [isLocked]);

  function moveOn(from: number) {
    const next = from + 1;
    setIndex(next);
    if (next >= clips.length) {
      setPhase("done");
      return;
    }
    play(next);
  }

  // After a clip: a countdown to mark the answer, then the next clip.
  function answerThen(from: number) {
    clearTimer();
    const seconds = clips[from].answerSeconds;
    const endsAt = Date.now() + seconds * 1000;
    setSecondsLeft(seconds);
    setPhase("answering");
    timerRef.current = window.setInterval(() => {
      const left = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
      setSecondsLeft(left);
      if (left === 0) {
        clearTimer();
        moveOn(from);
      }
    }, 250);
  }

  function play(at: number) {
    const target = clips[at];
    const url = lessonAudioUrl(target.audio);
    clearTimer();
    stopAudio();
    callbacks.current.onClipStart(target.id);
    if (!url) {
      // A question without audio keeps its answer time, so the run does not stop on it.
      answerThen(at);
      return;
    }
    const element = new Audio(url);
    element.preload = "auto";
    let hasStarted = false;
    element.addEventListener("playing", () => {
      clearTimer();
      setPhase("playing");
      if (!hasStarted) {
        hasStarted = true;
        callbacks.current.onListen(target.id);
      }
    });
    element.addEventListener("pause", () => {
      if (!element.ended && audioRef.current === element) {
        setPhase("paused");
      }
    });
    element.addEventListener("ended", () => {
      if (audioRef.current === element) {
        answerThen(at);
      }
    });
    element.addEventListener("error", () => {
      if (audioRef.current !== element) {
        return;
      }
      // A clip cut off after it started has been heard once: its answer time follows. One that
      // never started can be tried again.
      if (hasStarted) {
        answerThen(at);
      } else {
        clearTimer();
        setPhase("error");
      }
    });
    audioRef.current = element;
    setPhase("loading");
    timerRef.current = window.setTimeout(() => {
      if (!hasStarted) {
        stopAudio();
        setPhase("error");
      }
    }, LOAD_TIMEOUT_MS);
    element.play().catch(() => {
      if (audioRef.current === element && !hasStarted) {
        clearTimer();
        // The browser refused sound before a tap: the learner starts the run.
        setPhase("ready");
      }
    });
  }

  function handleStart() {
    if (phase === "paused" && audioRef.current) {
      void audioRef.current.play().catch(() => setPhase("paused"));
      return;
    }
    play(index);
  }

  // Entering the section starts the run if the browser allows sound without a new tap.
  useEffect(() => {
    if (phase === "ready" && !isLocked) {
      play(index);
    }
    // Only when the section opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const total = clips.length;
  const counter = clip ? ` (${index + 1}/${total})` : "";
  let message: string;
  // Screen readers hear each step once, not every second of the countdown.
  let spoken: string | null = null;
  let action: string | null = null;
  switch (phase) {
    case "ready":
      message =
        index === 0
          ? "Phần nghe phát liền một mạch như phòng thi: mỗi câu một lần, sau đó có vài giây để chọn đáp án rồi tự sang câu sau."
          : `Phần nghe dừng ở câu ${clip?.position}. Bấm để phát tiếp; các câu đã nghe không phát lại.`;
      action = index === 0 ? "Bắt đầu phần nghe" : `Phát tiếp từ câu ${clip?.position}`;
      break;
    case "loading":
      message = `Đang tải audio câu ${clip?.position}${counter}…`;
      break;
    case "playing":
      message = `Đang phát câu ${clip?.position}${counter}`;
      break;
    case "paused":
      message = `Audio câu ${clip?.position} bị dừng.`;
      action = "Phát tiếp";
      break;
    case "answering":
      spoken = `Câu ${clip?.position}: chọn đáp án; câu sau tự bắt đầu.`;
      message =
        index + 1 < total
          ? `Câu ${clip?.position}: còn ${secondsLeft} giây chọn đáp án, rồi sang câu ${clips[index + 1].position}.`
          : `Câu ${clip?.position}: còn ${secondsLeft} giây chọn đáp án.`;
      break;
    case "error":
      message = `Chưa tải được audio câu ${clip?.position}. Kiểm tra mạng rồi thử lại; lần lỗi không tính lượt nghe.`;
      action = "Thử lại";
      break;
    default:
      message = "Đã phát hết phần nghe. Kiểm tra lại đáp án rồi nộp bài.";
  }
  return (
    <div className="exam-listening-run" data-phase={phase}>
      <p className="small" aria-hidden="true">
        {message}
      </p>
      <p className="visually-hidden" role="status">
        {spoken ?? message}
      </p>
      {action && !isLocked && (
        <Button variant={phase === "error" ? "outline" : "default"} onClick={handleStart}>
          <Play size={18} aria-hidden="true" />
          {action}
        </Button>
      )}
    </div>
  );
}
