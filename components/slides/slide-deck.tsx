"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Maximize, Presentation } from "lucide-react";
// Only the slide page needs reveal.js styles; other pages no longer download them.
import "reveal.js/reveal.css";

import { LessonProgressButton } from "@/components/lessons/lesson-progress-button";
import { LiveQuizHost } from "@/components/live/live-quiz-host";
import { LessonSlide, listSlideIds } from "@/components/slides/lesson-slide";
import { SlideQrPanel } from "@/components/slides/slide-qr-panel";
import { Button } from "@/components/ui/button";
import { sessionLogPath, slidePresenterPath } from "@/lib/class-sessions";
import { parseSlideHash, slideChannelName, slideMessageSchema } from "@/lib/slide-navigation";

import type { RevealApi } from "reveal.js";
import type { LiveQuizSetup } from "@/components/live/live-quiz-host";
import type { SlideQrLink } from "@/components/slides/slide-qr-panel";
import type { PublicAnyLesson } from "@/lib/teaching-content";

const LANDSCAPE = { width: 1280, height: 720 };
// A phone held upright gets a tall slide shaped like its screen: the 16:9 slide fitted to the
// phone's width leaves the text a few pixels high. 780 slide pixels across show the slide at about
// half size on a phone, and the layouts read data-layout="portrait" to stack into one column.
const PORTRAIT_WIDTH = 780;
const PORTRAIT_QUERY = "(max-width: 700px) and (orientation: portrait)";
// A phone turned sideways leaves a strip a few hundred pixels high: the slide keeps its 1280
// width, takes the strip's shape and lets a long slide scroll, rather than shrinking to fit.
const SHORT_QUERY = "(max-height: 520px) and (orientation: landscape)";

type SlideLayout = "landscape" | "portrait" | "short";

function currentLayout(): SlideLayout {
  if (window.matchMedia(PORTRAIT_QUERY).matches) {
    return "portrait";
  }
  return window.matchMedia(SHORT_QUERY).matches ? "short" : "landscape";
}

function slideGeometry(layout: SlideLayout, stage: Element | null) {
  if (layout === "landscape" || !stage?.clientWidth || !stage.clientHeight) {
    return LANDSCAPE;
  }
  const ratio = stage.clientHeight / stage.clientWidth;
  if (layout === "portrait") {
    const height = Math.round(PORTRAIT_WIDTH * ratio);
    return { width: PORTRAIT_WIDTH, height: Math.min(1800, Math.max(1080, height)) };
  }
  return { width: LANDSCAPE.width, height: Math.max(360, Math.round(LANDSCAPE.width * ratio)) };
}
// Below this the text gets hard to read; content that still does not fit scrolls off as before.
const MIN_FIT_ZOOM = 0.6;
// On a phone a slide is shrunk only a little; a longer one scrolls at full size instead.
const PHONE_MIN_FIT_ZOOM = 0.92;
const FIT_SPARE_PIXELS = 4;

const INVALID_POSITION = "Vị trí slide không hợp lệ. Đã mở slide đầu.";

// A sideways swipe at least this long, and mostly sideways, turns a scrolling slide.
const SWIPE_PIXELS = 50;

// data-scroll is "end" once the learner has reached the bottom, which hides the "more below" hint.
function markScrollEnd(section: HTMLElement) {
  const isAtEnd = section.scrollTop + section.clientHeight >= section.scrollHeight - 8;
  section.dataset.scroll = isAtEnd ? "end" : "more";
}

// The slide layouts already switch to denser type for long content. Anything still taller than
// the slide (a teacher's very long note, say) is zoomed out here so nothing is cut off in class.
// On a phone, where zooming out leaves the text too small to read, the slide scrolls instead.
// Sizes are CSS pixels, so the deck's own scaling of the stage does not affect them.
function fitSlide(section: Element | undefined, slideHeight: number, canScroll: boolean) {
  if (!(section instanceof HTMLElement)) {
    return;
  }
  const content = section.firstElementChild;
  if (!(content instanceof HTMLElement)) {
    return;
  }
  // Tapping Nghe or Hiện đáp án refits the slide; a learner part way down a long one stays there.
  const scrolledTo = section.scrollTop;
  content.style.removeProperty("zoom");
  section.removeAttribute("data-scroll");
  section.removeAttribute("data-prevent-swipe");
  section.style.removeProperty("height");
  if (section.scrollHeight <= slideHeight || !content.offsetHeight) {
    return;
  }
  const available = slideHeight - (section.scrollHeight - content.offsetHeight);
  // Zoomed line boxes round their heights, so a few pixels are kept spare.
  const zoom = Math.floor(((available - FIT_SPARE_PIXELS) / content.offsetHeight) * 1000) / 1000;
  if (canScroll && zoom < PHONE_MIN_FIT_ZOOM) {
    section.style.height = `${slideHeight}px`;
    // The browser takes a touch on a scrolling slide for itself, so reveal never sees the swipe;
    // the deck turns these slides on its own (handleTouchEnd).
    section.setAttribute("data-prevent-swipe", "");
    section.scrollTop = scrolledTo;
    markScrollEnd(section);
    return;
  }
  content.style.setProperty("zoom", String(Math.max(MIN_FIT_ZOOM, zoom)));
}

interface SlideDeckProps {
  lesson: PublicAnyLesson;
  printMode: boolean;
  // Set when the teacher opened the slides from a class page.
  classId?: string;
  /** Teachers get the Presenter button; learners reading slides have no notes to open. */
  canPresent?: boolean;
  /** Codes the class owner can show on the shared slides (assignments, the lesson, the invite). */
  qrLinks?: readonly SlideQrLink[];
  /** A live class quiz on this lesson, for the owner of a running class. */
  liveSetup?: LiveQuizSetup | null;
  /** A learner's reading progress: the last slide offers to mark the lesson as read. */
  readProgress?: {
    completedAt: string | null;
    lastSlideId: string | null;
    versionId: string | null;
  };
}

export function SlideDeck({
  lesson,
  printMode,
  classId,
  canPresent = false,
  qrLinks = [],
  liveSetup = null,
  readProgress,
}: SlideDeckProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const deckRef = useRef<RevealApi | null>(null);
  const [position, setPosition] = useState(0);
  const [notice, setNotice] = useState("");
  const [isReady, setIsReady] = useState(false);
  const [isQrOpen, setIsQrOpen] = useState(false);
  const [layout, setLayout] = useState<SlideLayout>("landscape");
  // iPhones cannot put a page in full screen, so the button is left out there.
  const [canFullscreen, setCanFullscreen] = useState(true);
  // An open round comes back up when the slides are reloaded mid-game.
  const [isLiveOpen, setIsLiveOpen] = useState(Boolean(liveSetup?.openQuizId));
  // The running round outlives its overlay: closing it to show a slide must not lose the room.
  const [liveQuizId, setLiveQuizId] = useState(liveSetup?.openQuizId ?? null);
  const hasQr = qrLinks.length > 0;
  const base = `/lessons/${lesson.lessonId}`;
  // The presenter keeps the class so its link back to the slides keeps "Ghi buổi dạy".
  const classQuery = classId ? `&class=${classId}` : "";
  const slideIds = useMemo(() => listSlideIds(lesson), [lesson]);

  useEffect(() => {
    if (printMode || !rootRef.current) {
      return;
    }
    const root = rootRef.current;
    let cancelled = false;
    let deck: RevealApi | null = null;
    let channel: BroadcastChannel | null = null;
    let saveTimer: ReturnType<typeof setTimeout> | null = null;
    let layoutObserver: MutationObserver | null = null;
    let stageObserver: ResizeObserver | null = null;
    let fitFrame = 0;
    let layout = currentLayout();
    let geometry = slideGeometry(layout, root.parentElement);
    setLayout(layout);
    setCanFullscreen(document.fullscreenEnabled);

    function fitCurrentSlide() {
      if (!deck || cancelled) {
        return;
      }
      fitSlide(deck.getCurrentSlide(), geometry.height, layout !== "landscape");
      deck.layout();
    }

    // A slide long enough to scroll opens at its top, and a row revealed below the fold (a
    // substitution drill shows one row per tap) scrolls into view.
    function handleSlideChanged() {
      deck?.getCurrentSlide()?.scrollTo({ top: 0 });
      scheduleSlideFit();
    }

    function handleSlideScroll(event: Event) {
      if (event.target instanceof HTMLElement && event.target.dataset.scroll) {
        markScrollEnd(event.target);
      }
    }

    let touchStart: { x: number; y: number } | null = null;

    function handleTouchStart(event: TouchEvent) {
      const touch = event.touches[0];
      const onScrollingSlide =
        event.target instanceof Element && event.target.closest("section[data-scroll]");
      touchStart =
        onScrollingSlide && event.touches.length === 1 && touch
          ? { x: touch.clientX, y: touch.clientY }
          : null;
    }

    function handleTouchEnd(event: TouchEvent) {
      const touch = event.changedTouches[0];
      if (!touchStart || !touch || !deck) {
        return;
      }
      const dx = touch.clientX - touchStart.x;
      const dy = touch.clientY - touchStart.y;
      touchStart = null;
      if (Math.abs(dx) >= SWIPE_PIXELS && Math.abs(dx) > 2 * Math.abs(dy)) {
        if (dx < 0) {
          deck.next();
        } else {
          deck.prev();
        }
      }
    }

    function handleFragmentShown(event: Event) {
      const fragment = (event as Event & { fragment?: Element }).fragment;
      if (fragment?.closest("[data-scroll]")) {
        fragment.scrollIntoView({ block: "nearest", behavior: "smooth" });
      }
      scheduleSlideFit();
    }

    // Turning the phone (or a browser bar that shows or hides) changes the slide's shape; the
    // layouts restack before the slide is refitted.
    function handleResize() {
      layout = currentLayout();
      const next = slideGeometry(layout, root.parentElement);
      setLayout(layout);
      if (next.width !== geometry.width || next.height !== geometry.height) {
        geometry = next;
        deck?.configure(geometry);
      }
      scheduleSlideFit();
    }

    function scheduleSlideFit() {
      cancelAnimationFrame(fitFrame);
      fitFrame = requestAnimationFrame(fitCurrentSlide);
    }

    function publishPosition() {
      if (!deck || cancelled) {
        return;
      }
      const { h, f } = deck.getIndices();
      setPosition(h);
      // The wrong address is old news once the reader moves on.
      setNotice((current) => (current === INVALID_POSITION ? "" : current));
      if (readProgress && slideIds[h]) {
        if (saveTimer) {
          clearTimeout(saveTimer);
        }
        saveTimer = setTimeout(() => {
          void fetch(`/api/lessons/${lesson.lessonId}/progress`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ versionId: lesson.id, slideId: slideIds[h] }),
          })
            .then((response) => {
              if (!response.ok) {
                setNotice("Chưa lưu được vị trí slide. Bạn có thể thử lại.");
              }
            })
            .catch(() => setNotice("Chưa lưu được vị trí slide. Bạn có thể thử lại."));
        }, 600);
      }
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}${window.location.search}#${h + 1}`,
      );
      channel?.postMessage({ type: "position", index: h, fragment: f ?? -1 });
    }

    function handleHashChange() {
      const savedIndex =
        readProgress?.versionId === lesson.id
          ? slideIds.indexOf(readProgress.lastSlideId ?? "")
          : -1;
      const result =
        !window.location.hash && savedIndex >= 0
          ? { index: savedIndex, isValid: true }
          : parseSlideHash(window.location.hash, slideIds.length);
      deck?.slide(result.index, 0, -1);
      publishPosition();
      if (!result.isValid) {
        setNotice(INVALID_POSITION);
      }
    }

    void import("reveal.js")
      .then(async ({ default: Reveal }) => {
        if (cancelled) {
          return;
        }
        deck = new Reveal(root, {
          ...geometry,
          margin: 0.04,
          embedded: true,
          hash: false,
          respondToHashChanges: false,
          controls: false,
          progress: true,
          transition: "none",
          center: true,
          touch: true,
          // reveal.js 6 turns narrow screens into a scrolling page; that view loops with the
          // slide fitting below and leaves the counter and Trước/Tiếp without a current slide.
          scrollActivationWidth: 0,
        });
        await deck.initialize();
        await document.fonts.ready;
        if (cancelled) {
          deck.destroy();
          return;
        }
        deckRef.current = deck;
        deck.on("slidechanged", handleSlideChanged);
        // Only a teacher presents; a learner reading the slides has no presenter window.
        if (canPresent) {
          deck.addKeyBinding({ keyCode: 83, key: "S", description: "Open presenter" }, () => {
            const popup = window.open(
              `/lessons/${lesson.lessonId}/presenter?version=${lesson.id}${classQuery}`,
              "reng-presenter",
              "width=1200,height=850",
            );
            if (!popup) {
              setNotice("Cửa sổ bị chặn. Dùng liên kết Mở presenter bên dưới.");
            }
          });
        }
        if (hasQr) {
          deck.addKeyBinding({ keyCode: 81, key: "Q", description: "Show QR code" }, () =>
            setIsQrOpen((isOpen) => !isOpen),
          );
        }
        deck.on("slidechanged", publishPosition);
        deck.on("fragmentshown", publishPosition);
        deck.on("fragmenthidden", publishPosition);
        deck.on("fragmentshown", handleFragmentShown);
        deck.on("fragmenthidden", scheduleSlideFit);
        // Quiz feedback and other React content can grow after the slide has opened.
        layoutObserver = new MutationObserver(scheduleSlideFit);
        layoutObserver.observe(root.querySelector(".slides") ?? root, {
          childList: true,
          characterData: true,
          subtree: true,
        });
        window.addEventListener("resize", handleResize);
        // The toolbar grows a row on the last slide (Đánh dấu đã đọc xong), which resizes the
        // stage without resizing the window.
        if (root.parentElement) {
          stageObserver = new ResizeObserver(handleResize);
          stageObserver.observe(root.parentElement);
        }
        // Scroll events do not bubble, so the deck listens for its slides' in the capture phase.
        root.addEventListener("scroll", handleSlideScroll, true);
        root.addEventListener("touchstart", handleTouchStart, { passive: true });
        root.addEventListener("touchend", handleTouchEnd, { passive: true });
        if ("BroadcastChannel" in window) {
          channel = new BroadcastChannel(slideChannelName(lesson.lessonId, lesson.id));
          channel.onmessage = (event: MessageEvent<unknown>) => {
            const parsed = slideMessageSchema.safeParse(event.data);
            if (!parsed.success || !deck) {
              return;
            }
            if (parsed.data.type === "request") {
              publishPosition();
            }
            if (parsed.data.type === "command") {
              deck[parsed.data.command]();
            }
          };
        }
        handleHashChange();
        fitCurrentSlide();
        window.addEventListener("hashchange", handleHashChange);
        setIsReady(true);
      })
      .catch(() => {
        if (!cancelled) {
          setNotice("Chưa khởi động được trình chiếu. Tải lại trang để thử nhé.");
        }
      });

    return () => {
      cancelled = true;
      if (saveTimer) {
        clearTimeout(saveTimer);
      }
      window.removeEventListener("hashchange", handleHashChange);
      window.removeEventListener("resize", handleResize);
      root.removeEventListener("scroll", handleSlideScroll, true);
      root.removeEventListener("touchstart", handleTouchStart);
      root.removeEventListener("touchend", handleTouchEnd);
      layoutObserver?.disconnect();
      stageObserver?.disconnect();
      cancelAnimationFrame(fitFrame);
      channel?.close();
      if (deck?.isReady()) {
        deck.destroy();
      }
      deckRef.current = null;
    };
  }, [canPresent, classQuery, hasQr, lesson, printMode, readProgress, slideIds]);

  const closeQr = useCallback(() => setIsQrOpen(false), []);
  const closeLive = useCallback(() => setIsLiveOpen(false), []);

  // Arrow keys and the space bar belong to the round while it covers the slides.
  useEffect(() => {
    if (isReady) {
      deckRef.current?.configure({ keyboard: !isLiveOpen });
    }
  }, [isLiveOpen, isReady]);

  function handlePresenter() {
    deckRef.current?.triggerKey(83);
  }

  async function handleFullscreen() {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await rootRef.current?.parentElement?.requestFullscreen();
      }
    } catch {
      setNotice("Thiết bị chưa cho phép toàn màn hình. Bạn vẫn có thể tiếp tục trình chiếu.");
    }
  }

  if (printMode) {
    return (
      <div className="lesson-print">
        <div className="print-toolbar">
          <Button onClick={() => window.print()}>In / Lưu PDF</Button>
          <Link href={slidePresenterPath(lesson.lessonId, lesson.id, 1, classId)}>
            Quay lại trình chiếu
          </Link>
        </div>
        {slideIds.map((id, index) => (
          <section key={id} className="print-slide">
            <LessonSlide lesson={lesson} index={index} staticMode />
            <span className="print-page-number">
              {index + 1} / {slideIds.length}
            </span>
          </section>
        ))}
      </div>
    );
  }

  return (
    <div className="slide-shell">
      <div className="slide-toolbar">
        <Link href={`${base}?version=${lesson.id}`}>Đọc bài</Link>
        <div className="button-row">
          <Button variant="ghost" onClick={() => deckRef.current?.prev()} disabled={!isReady}>
            Trước
          </Button>
          <span data-testid="slide-counter">
            {position + 1} / {slideIds.length}
          </span>
          <Button variant="ghost" onClick={() => deckRef.current?.next()} disabled={!isReady}>
            Tiếp
          </Button>
        </div>
        <div className="button-row">
          {canFullscreen && (
            <Button variant="ghost" onClick={handleFullscreen} aria-label="Toàn màn hình">
              <Maximize aria-hidden="true" className="slide-toolbar-icon" />
              <span className="slide-toolbar-label">Toàn màn hình</span>
            </Button>
          )}
          {canPresent && (
            <Button variant="ghost" onClick={handlePresenter} aria-label="Presenter">
              <Presentation aria-hidden="true" className="slide-toolbar-icon" />
              <span className="slide-toolbar-label">Presenter</span>
            </Button>
          )}
          {liveSetup && (
            <Button
              variant="ghost"
              aria-pressed={isLiveOpen}
              onClick={() => {
                setIsQrOpen(false);
                setIsLiveOpen((isOpen) => !isOpen);
              }}
            >
              Thi đấu
            </Button>
          )}
          {hasQr && (
            <Button
              variant="ghost"
              aria-pressed={isQrOpen}
              onClick={() => setIsQrOpen((isOpen) => !isOpen)}
            >
              Mã QR
            </Button>
          )}
          {/* Printing slides is a computer task; a phone's toolbar keeps to one row without it. */}
          <Link
            className="slide-toolbar-wide"
            href={`${base}/slide?version=${lesson.id}&print-pdf`}
          >
            PDF
          </Link>
          {/* A new tab: this tab is the one shared in Meet, and the class page shows learners'
              names and scores. */}
          {canPresent && classId && (
            <a
              href={sessionLogPath(classId, lesson.lessonId, position + 1)}
              target="_blank"
              rel="noopener"
            >
              Ghi buổi dạy (slide {position + 1})
            </a>
          )}
        </div>
        {/* Reading the lesson as slides counts too, so it leaves "Bài mới mở" in Hôm nay học gì. */}
        {readProgress && position === slideIds.length - 1 && (
          <LessonProgressButton
            lessonId={lesson.lessonId}
            versionId={lesson.id}
            completedAt={readProgress.completedAt}
          />
        )}
      </div>
      <div className="slide-stage">
        <div className="reveal" ref={rootRef} data-ready={isReady} data-layout={layout}>
          <div className="slides">
            {slideIds.map((id, index) => (
              <section key={id} className="slide-page">
                <LessonSlide lesson={lesson} index={index} />
              </section>
            ))}
          </div>
        </div>
        {isQrOpen && hasQr && <SlideQrPanel links={qrLinks} onClose={closeQr} />}
        {isLiveOpen && liveSetup && (
          <LiveQuizHost
            setup={liveSetup}
            quizId={liveQuizId}
            onQuizIdChange={setLiveQuizId}
            onClose={closeLive}
          />
        )}
      </div>
      {notice && (
        <p role="status" className="slide-notice">
          {notice}{" "}
          {canPresent && (
            <a href={`${base}/presenter?version=${lesson.id}${classQuery}`} target="reng-presenter">
              Mở presenter
            </a>
          )}
        </p>
      )}
    </div>
  );
}
