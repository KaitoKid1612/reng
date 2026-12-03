"use client";

import { ListeningPlayer } from "@/components/listening/listening-player";

interface ReviewAudioProps {
  audio: string | null;
}

function ignoreListen() {
  // A replay on the results page is not a listen of the attempt.
}

/**
 * The clip of a listening question on the results page. After handing in, the learner sees the
 * answer and the transcript; this plays the clip as often as they like (with the 5-second rewind
 * and the slower speed) to hear where the transcript and the answer come from.
 */
export function ReviewAudio({ audio }: ReviewAudioProps) {
  return (
    <ListeningPlayer
      audio={audio}
      maxListens={null}
      listenCount={0}
      onListen={ignoreListen}
      isReview
    />
  );
}
