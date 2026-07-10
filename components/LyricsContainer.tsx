"use client";

import React, {
  useEffect,
  useState,
  useRef,
} from "react";

import { useSupabaseClient } from "@supabase/auth-helpers-react";

import toast from "react-hot-toast";

import { PuffLoader } from "react-spinners";

import { useAudio } from "@/context/AudioContext";

interface LyricLine {
  id: string;
  line: string;
  start_ms: number;
  end_ms: number;
}

interface LyricsContainerProps {
  songId: number;
  isOpen?: boolean;
}

const LyricsContainer: React.FC<
  LyricsContainerProps
> = ({
  songId,
  isOpen = true,
}) => {
  const supabase =
    useSupabaseClient();

  const { currentAudio } =
    useAudio();

  const [loading, setLoading] =
    useState(false);

  const [lines, setLines] =
    useState<LyricLine[]>([]);

  const [currentLine, setCurrentLine] =
    useState(0);

  // ==========================
  // FULLSCREEN MODE
  // ==========================
  const [expanded, setExpanded] =
    useState(false);

  const containerRef =
    useRef<HTMLDivElement>(null);

  // ==========================
  // FETCH LYRICS
  // ==========================
  useEffect(() => {
    if (!songId) return;

    const fetchLyrics = async () => {
  setLoading(true);

  try {
    const { data } = await supabase
      .from("lyrics")
      .select("*")
      .eq("song_id", Number(songId))
      .limit(1)
      .maybeSingle(); // ✅ FIX UTAMA

    // ==========================
    // NO DATA
    // ==========================
    if (!data) {
      setLines([]);
      return;
    }

    // ==========================
    // SYNCED LYRICS
    // ==========================
    if (
      data.synced &&
      Array.isArray(data.synced_lyrics) &&
      data.synced_lyrics.length > 0
    ) {
      setLines(data.synced_lyrics);
      return;
    }

    // ==========================
    // FALLBACK PLAIN LYRICS
    // ==========================
    if (!data.lyrics) {
      setLines([]);
      return;
    }

    const rawLines = data.lyrics
      .split("\n")
      .map((line: string) => line.trim())
      .filter(Boolean);

    const duration =
      typeof currentAudio?.duration === "function"
        ? currentAudio.duration()
        : 0;

    const audioDuration = Number(duration) || 0;

    const msPerLine =
      audioDuration > 0
        ? (audioDuration * 1000) / rawLines.length
        : 4000;

    const formatted: LyricLine[] = rawLines.map((line: string, i: number) => ({
      id: `${i}`,
      line,
      start_ms: i * msPerLine,
      end_ms: (i + 1) * msPerLine,
    }));

    setLines(formatted);
  } catch (err) {
    // ❌ silent fail (NO toast, NO spam)
    console.error("Lyrics fetch error:", err);
    setLines([]);
  } finally {
    setLoading(false);
  }
};
    fetchLyrics();
  }, [
    songId,
    supabase,
    currentAudio,
  ]);

  // ==========================
  // AUDIO SYNC
  // ==========================
  useEffect(() => {
    if (
      !currentAudio ||
      !lines.length
    )
      return;

    const interval =
      setInterval(() => {
        const seek =
          typeof currentAudio.seek ===
          "function"
            ? currentAudio.seek()
            : 0;

        if (
          typeof seek !==
          "number"
        )
          return;

        const timeMs =
          seek * 1000;

        const activeIndex =
          lines.findIndex(
            (l) =>
              timeMs >=
                l.start_ms &&
              timeMs <=
                l.end_ms
          );

        if (
          activeIndex !== -1 &&
          activeIndex !==
            currentLine
        ) {
          setCurrentLine(
            activeIndex
          );

          // ==========================
          // AUTO SCROLL
          // ==========================
          const container =
            containerRef.current;

          if (!container)
            return;

          const activeEl =
            container.children[
              expanded
                ? activeIndex
                : 2
            ] as HTMLElement;

          if (activeEl) {
            const scrollTop =
              activeEl.offsetTop -
              container.offsetHeight /
                2 +
              activeEl.offsetHeight /
                2;

            container.scrollTo({
              top: scrollTop,
              behavior:
                "smooth",
            });
          }
        }
      }, 100);

    return () =>
      clearInterval(interval);
  }, [
    currentAudio,
    lines,
    currentLine,
    expanded,
  ]);

  // ==========================
  // LOCK BODY SCROLL
  // ==========================
  useEffect(() => {
    if (expanded) {
      document.body.style.overflow =
        "hidden";
    } else {
      document.body.style.overflow =
        "auto";
    }

    return () => {
      document.body.style.overflow =
        "auto";
    };
  }, [expanded]);

  // ==========================
  // LOADING
  // ==========================
  if (loading) {
    return (
      <div className="flex justify-center items-center py-4">
        <PuffLoader
          color="#10B981"
          size={40}
        />
      </div>
    );
  }

  // ==========================
  // EMPTY
  // ==========================
  if (!lines.length) {
    return (
      <div className="text-neutral-400 text-sm py-4 text-center">
        No lyrics available.
      </div>
    );
  }

  // ==========================
  // VISIBLE LINES
  // ==========================
  const visibleLines =
    expanded
      ? lines
      : lines.slice(
          Math.max(
            currentLine - 2,
            0
          ),
          currentLine + 3
        );

  // ==========================
  // UI
  // ==========================
  return (
    <div
      className={`
        ${
          expanded
            ? `
              fixed
              inset-0
              z-[9999]
              bg-black/95
              backdrop-blur-2xl
              flex
              flex-col
              justify-center
              items-center
              overflow-hidden
            `
            : "w-full"
        }
      `}
    >
      {/* CLOSE BUTTON */}
      <div
        className={`
          flex
          justify-center
          ${
            expanded
              ? `
                absolute
                top-8
                right-8
                z-50
              `
              : "mt-4"
          }
        `}
      >
        <button
          onClick={() =>
            setExpanded(
              !expanded
            )
          }
          className="
            text-sm
            text-white/80
            hover:text-white
            transition
            bg-white/10
            hover:bg-white/20
            px-4
            py-2
            rounded-full
            backdrop-blur-md
          "
        >
          {expanded
            ? "Close Lyrics"
            : "Show Full Lyrics"}
        </button>
      </div>

      {/* LYRICS */}
      <div
        ref={containerRef}
        className={`
          overflow-y-auto
          scrollbar-hide
          transition-all
          duration-500
          flex
          flex-col
          gap-4
          text-center

          ${
            expanded
              ? `
                h-screen
                w-full
                max-w-4xl
                px-10
                py-32
              `
              : `
                w-full
                p-4
                max-h-[260px]
              `
          }

          ${
            isOpen
              ? "translate-y-0"
              : "translate-y-full"
          }
        `}
      >
        {visibleLines.map(
          (line) => {
            const realIndex =
              lines.findIndex(
                (l) =>
                  l.id ===
                  line.id
              );

            const isActive =
              realIndex ===
              currentLine;

            return (
              <p
                key={line.id}
                className={`
                  whitespace-pre-wrap
                  transition-all
                  duration-300
                  leading-relaxed

                  ${
                   expanded
                  ? `
                      text-xl
                      md:text-2xl
                      font-semibold
                      tracking-tight
                    `
                      : `
                        text-base
                      `
                  }

                  ${
                    isActive
                      ? `
                        text-green-500
                        scale-105
                        opacity-100
                      `
                      : `
                        text-white/40
                        opacity-70
                      `
                  }
                `}
              >
                {line.line ||
                  "\u00A0"}
              </p>
            );
          }
        )}
      </div>
    </div>
  );
};

export default LyricsContainer;