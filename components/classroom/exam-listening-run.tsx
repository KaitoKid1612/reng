"use client";

import { Play } from "lucide-react";
import { useEffect, useImperativeHandle, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { firstUnheardClip } from "@/lib/exam-listening";
import { lessonAudioUrl } from "@/lib/lesson-audio-url";

import type { Ref } from "react";

export interface ListeningClip {
  id: string;
  audio: string | null;
  // The question number the learner sees.
  position: number;
  answerSeconds: number;
}

// What the page asks of the run when the learner pauses the exam.
export interface ExamListeningRunHandle {
  /**
   * Stops the audio and the countdown where they are. Returns the clip that was cut off while it
   * played (its listen was already counted; the page takes the count back, so the clip plays again
   * from its start when the exam goes on), or null when no clip was playing. The run then waits at
   * the first clip not heard, as after a reload, in case the pause fails and the exam goes on here.
   */
  interrupt: () => string | null;
}

interface ExamListeningRunProps {
  ref?: Ref<ExamListeningRunHandle>;
  clips: readonly ListeningClip[];
  // Listens saved in the draft when the section opened; heard clips are not played again.
  initialListens: Readonly<Record<string, number>>;
  isLocked: boolean;
  onListen: (questionId: string) => void;
  // A clip starts: the page shows its question.
  onClipStart: (questionId: string) => void;
}

type Phase = "ready" | "loading" | "playing" | "paused" | "answering" | "error" | "done";

// A slow phone network gets time for a long clip before the run offers to retry or pass it.
const LOAD_TIMEOUT_MS = 20_000;

/**
 * The listening section of a mock exam as the exam room runs it: every clip once, one after
 * another, each followed by a few seconds to mark the answer, then the next starts by itself.
 * The learner only starts the run (a browser plays sound after a tap) and resumes it if the
 * device stops it. A reload goes on from the first clip not heard.
 */
export function ExamListeningRun({
  ref,
  clips,
  initialListens,
  isLocked,
  onListen,
  onClipStart,
}: ExamListeningRunProps) {
  // A clip without audio is never heard, so it does not hold the run back after a reload.
  const [startIndex] = useState(() =>
    firstUnheardClip(
      clips.map((clip) => (clip.audio ? clip.id : null)),
      initialListens,
    ),
  );
  const [index, setIndex] = useState(startIndex);
  const [phase, setPhase] = useState<Phase>(startIndex >= clips.length ? "done" : "ready");
  const [secondsLeft, setSecondsLeft] = useState(0);
  // One element plays the whole run: a phone that unlocked sound on the first tap lets the same
  // element go on to the next clip without another tap, where a new element would be refused.
  const elementRef = useRef<HTMLAudioElement | null>(null);
  // The clip the element is playing; events of an earlier clip are ignored.
  const currentRef = useRef<{ at: number; id: string; hasStarted: boolean; isActive: boolean }>(
    null,
  );
  // Clips fetched ahead while the one before plays, so the next starts without a loading gap.
  const fetchedRef = useRef(new Map<string, string>());
  const timerRef = useRef<number | null>(null);
  const isMountedRef = useRef(true);
  // Set while a hand-in stops the run; a hand-in that fails lets the run go on from there.
  const wasLockedRef = useRef(false);
  const callbacks = useRef({ onListen, onClipStart });
  const clip = clips[index] ?? null;

  useEffect(() => {
    callbacks.current = { onListen, onClipStart };
  }, [onListen, onClipStart]);

  useImperativeHandle(ref, () => ({
    interrupt() {
      const current = currentRef.current;
      if (!current) {
        return null;
      }
      const isCutOff = current.isActive;
      clearTimer();
      stopAudio();
      // A clip cut off plays again; one that had finished (its answer time was running) is heard.
      const resumeAt = isCutOff || !current.hasStarted ? current.at : current.at + 1;
      setIndex(resumeAt);
      setPhase(resumeAt >= clips.length ? "done" : "ready");
      return isCutOff && current.hasStarted ? current.id : null;
    },
  }));

  function clearTimer() {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }

  function stopAudio() {
    if (currentRef.current) {
      currentRef.current.isActive = false;
    }
    elementRef.current?.pause();
  }

  useEffect(() => {
    const fetched = fetchedRef.current;
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      clearTimer();
      const element = elementRef.current;
      if (element) {
        element.pause();
        element.removeAttribute("src");
        element.load();
      }
      for (const url of fetched.values()) {
        URL.revokeObjectURL(url);
      }
    };
  }, []);

  // Submitting the section or the exam stops the run where it is. If the hand-in fails the page
  // unlocks, and the run waits for a tap at the first clip not heard yet.
  useEffect(() => {
    if (isLocked) {
      wasLockedRef.current = true;
      clearTimer();
      stopAudio();
      return;
    }
    if (!wasLockedRef.current) {
      return;
    }
    wasLockedRef.current = false;
    const current = currentRef.current;
    if (!current) {
      return;
    }
    const resumeAt = current.hasStarted ? current.at + 1 : current.at;
    setIndex(resumeAt);
    setPhase(resumeAt >= clips.length ? "done" : "ready");
  }, [isLocked, clips.length]);

  function fetchAhead(at: number) {
    const target = clips[at];
    const url = target && lessonAudioUrl(target.audio);
    if (!url || fetchedRef.current.has(target.id)) {
      return;
    }
    // A failed fetch only means the clip loads when its turn comes.
    void fetch(url)
      .then((response) => (response.ok ? response.blob() : null))
      .then((blob) => {
        if (blob && isMountedRef.current && !fetchedRef.current.has(target.id)) {
          fetchedRef.current.set(target.id, URL.createObjectURL(blob));
        }
      })
      .catch(() => undefined);
  }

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

  function ensureElement() {
    if (elementRef.current) {
      return elementRef.current;
    }
    const element = new Audio();
    element.preload = "auto";
    element.addEventListener("playing", () => {
      const current = currentRef.current;
      if (!current?.isActive) {
        return;
      }
      clearTimer();
      setPhase("playing");
      if (!current.hasStarted) {
        current.hasStarted = true;
        callbacks.current.onListen(current.id);
        fetchAhead(current.at + 1);
      }
    });
    element.addEventListener("pause", () => {
      if (currentRef.current?.isActive && !element.ended) {
        setPhase("paused");
      }
    });
    element.addEventListener("ended", () => {
      const current = currentRef.current;
      if (current?.isActive) {
        current.isActive = false;
        answerThen(current.at);
      }
    });
    element.addEventListener("error", () => {
      const current = currentRef.current;
      if (!current?.isActive) {
        return;
      }
      current.isActive = false;
      // A clip cut off after it started has been heard once: its answer time follows. One that
      // never started can be tried again.
      if (current.hasStarted) {
        answerThen(current.at);
      } else {
        clearTimer();
        setPhase("error");
      }
    });
    elementRef.current = element;
    return element;
  }

  function play(at: number) {
    const target = clips[at];
    const source = fetchedRef.current.get(target.id) ?? lessonAudioUrl(target.audio);
    clearTimer();
    stopAudio();
    callbacks.current.onClipStart(target.id);
    if (!source) {
      // A question without audio keeps its answer time, so the run does not stop on it.
      currentRef.current = { at, id: target.id, hasStarted: true, isActive: false };
      answerThen(at);
      return;
    }
    const element = ensureElement();
    const current = { at, id: target.id, hasStarted: false, isActive: true };
    currentRef.current = current;
    element.src = source;
    setPhase("loading");
    timerRef.current = window.setTimeout(() => {
      if (current.isActive && !current.hasStarted) {
        current.isActive = false;
        element.pause();
        setPhase("error");
      }
    }, LOAD_TIMEOUT_MS);
    element.play().catch((error: unknown) => {
      if (currentRef.current !== current || current.hasStarted) {
        return;
      }
      clearTimer();
      current.isActive = false;
      // The browser refused sound before a tap: the learner starts the run.
      setPhase(
        error instanceof DOMException && error.name === "NotAllowedError" ? "ready" : "error",
      );
    });
  }

  // A clip that will not load (missing file, very slow network) must not hold back the rest of
  // the section: the learner may pass it, which counts it as heard so a reload goes on after it.
  function handleSkip() {
    const target = clips[index];
    if (!target) {
      return;
    }
    clearTimer();
    callbacks.current.onListen(target.id);
    currentRef.current = { at: index, id: target.id, hasStarted: true, isActive: false };
    answerThen(index);
  }

  function handleStart() {
    const element = elementRef.current;
    if (phase === "paused" && element) {
      void element.play().catch(() => setPhase("paused"));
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
      message = `Chưa tải được audio câu ${clip?.position}. Kiểm tra mạng rồi thử lại; lần lỗi không tính lượt nghe. Vẫn lỗi thì bỏ qua câu này để nghe tiếp các câu sau.`;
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
        <div className="button-row">
          <Button variant={phase === "error" ? "outline" : "default"} onClick={handleStart}>
            <Play size={18} aria-hidden="true" />
            {action}
          </Button>
          {phase === "error" && (
            <Button variant="ghost" onClick={handleSkip}>
              Bỏ qua câu này
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
