
"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  FieldValues,
  SubmitHandler,
  useForm,
} from "react-hook-form";
import toast from "react-hot-toast";

import ModalLyrics from "./ModalLyrics";
import Button from "./Button";
import useLyricModal from "@/hooks/useLyricModal";
import { useSupabaseClient } from "@supabase/auth-helpers-react";
import { useUser } from "@/hooks/useUser";

// ==========================
// HELPERS
// ==========================
const splitLyricsIntoLines = (lyrics: string) =>
  lyrics
    .split("\n")
    .map((line, idx) => ({
      line: line.trim(),
      line_order: idx + 1,
    }))
    .filter((i) => i.line.length > 0);

// ==========================
// LRC PARSER
// ==========================
const parseLRC = (text: string) => {
  const rows = text.split("\n");

  return rows
    .map((row, index) => {
      const match = row.match(
        /^\[(\d+):(\d+(?:\.\d+)?)\](.*)$/
      );

      if (!match) return null;

      const minutes = Number(match[1]);
      const seconds = Number(match[2]);

      const start_ms =
        (minutes * 60 + seconds) * 1000;

      return {
        id: `${index}`,
        line: match[3].trim(),
        start_ms,
        end_ms: start_ms + 3000,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null)
    .filter((item) => item.line.length > 0);
};

// ==========================
// MAIN COMPONENT
// ==========================
const LyricModal = () => {
  const lyricModal = useLyricModal();
  const supabaseClient = useSupabaseClient();
  const router = useRouter();
  const { user } = useUser();

  const [isLoading, setIsLoading] = useState(false);

  const [artists, setArtists] = useState<any[]>([]);
  const [songs, setSongs] = useState<any[]>([]);
  const [selectedArtistId, setSelectedArtistId] = useState("");

  const [label, setLabel] = useState<any>(null);
  const [labelLoading, setLabelLoading] = useState(true);

  const [syncedLyricsData, setSyncedLyricsData] =
    useState<any[]>([]);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
  } = useForm<FieldValues>({
    defaultValues: {
      song_id: "",
      lyrics: "",
      language: "id",
      synced: false,
      source: "Floora",
      writer: "",
      explicit: false,
    },
  });

  // ==========================
  // AUTO LOAD LABEL
  // ==========================
  useEffect(() => {
    let active = true;

    const loadLabel = async () => {
      if (!user?.id) {
        if (active) {
          setLabel(null);
          setLabelLoading(false);
        }
        return;
      }

      setLabelLoading(true);

      try {
        const { data, error } = await supabaseClient
          .from("labels")
          .select("id, name")
          .eq("owner_id", user.id)
          .maybeSingle();

        if (error) {
          console.error("LABEL ERROR DETAIL:", {
            message: error.message,
            details: error.details,
            hint: error.hint,
            code: error.code,
          });

          if (active) setLabel(null);
          return;
        }

        if (active) {
          setLabel(data);
          console.log("LABEL DATA:", data);
        }
      } catch (error) {
        console.error("LABEL FETCH FAILED:", error);

        if (active) setLabel(null);
      } finally {
        if (active) setLabelLoading(false);
      }
    };

    loadLabel();

    return () => {
      active = false;
    };
  }, [user?.id, supabaseClient]);

  // ==========================
  // LOAD ARTISTS
  // ==========================
  useEffect(() => {
    let active = true;

    const loadArtists = async () => {
      if (!user?.id) return;

      const { data, error } = await supabaseClient
        .from("artists")
        .select("id, author")
        .eq("user_id", user.id);

      if (error) {
        console.error("ARTISTS ERROR:", error);
        return;
      }

      if (active) setArtists(data || []);
    };

    loadArtists();

    return () => {
      active = false;
    };
  }, [user?.id, supabaseClient]);

  // ==========================
  // LOAD SONGS
  // ==========================
  const loadSongs = useCallback(
    async (artistId: string) => {
      if (!artistId) {
        setSongs([]);
        return;
      }

      const { data, error } = await supabaseClient
        .from("songs")
        .select("id, title")
        .eq("artist_id", artistId);

      if (error) {
        console.error("SONGS ERROR:", error);
        toast.error("Failed load songs");
        return;
      }

      setSongs(data || []);
    },
    [supabaseClient]
  );

  useEffect(() => {
    if (selectedArtistId) {
      loadSongs(selectedArtistId);
    } else {
      setSongs([]);
    }
  }, [selectedArtistId, loadSongs]);

  // ==========================
  // HANDLE LRC UPLOAD
  // ==========================
  const handleLrcUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (!file) return;

    try {
      const text = await file.text();
      const parsed = parseLRC(text);

      if (!parsed.length) {
        toast.error("Invalid LRC file");
        return;
      }

      setSyncedLyricsData(parsed);
      setValue("synced", true);

      toast.success("Synced lyrics loaded");

      console.log("SYNCED PARSED:", parsed);
    } catch (error) {
      console.error("LRC ERROR:", error);
      toast.error("Failed parse LRC");
    }
  };

  // ==========================
  // SUBMIT
  // ==========================
  const onSubmit: SubmitHandler<FieldValues> =
    async (values) => {
      if (!user?.id) {
        toast.error("User not found");
        return;
      }

      if (!values.song_id || !values.lyrics?.trim()) {
        toast.error("Song & lyrics required");
        return;
      }

      if (labelLoading) {
        toast.error("Please wait, loading label...");
        return;
      }

      if (!label?.id) {
        toast.error("Label not found. Create label first.");
        return;
      }

      const songId = Number(values.song_id);

      if (!Number.isFinite(songId) || songId <= 0) {
        toast.error("Invalid song");
        return;
      }

      setIsLoading(true);

      try {
        const syncedValue = Boolean(values.synced);
        const explicitValue = Boolean(values.explicit);

        // ==========================
        // INSERT LYRICS
        // ==========================
        const { data: lyricData, error } =
          await supabaseClient
            .from("lyrics")
            .insert({
              song_id: songId,
              lyrics: values.lyrics,
              language: values.language,
              synced: syncedValue,
              synced_lyrics:
                syncedLyricsData.length > 0
                  ? syncedLyricsData
                  : null,
              source: values.source,
              writer: values.writer,
              publisher_id: label.id,
              explicit: explicitValue,
              owner_id: user.id,
            })
            .select()
            .single();

        if (error) {
          console.error("LYRICS INSERT ERROR:", error);
          throw error;
        }

        // ==========================
        // INSERT LYRIC LINES
        // ==========================
        const lines = splitLyricsIntoLines(values.lyrics);

        if (lines.length > 0) {
          const { error: lineError } =
            await supabaseClient
              .from("lyrics_lines")
              .insert(
                lines.map((line, index) => {
                  const synced = syncedLyricsData[index];

                  return {
                    lyric_id: lyricData.id,
                    line: line.line,
                    line_order: line.line_order,
                    start_ms: synced?.start_ms ?? 0,
                    end_ms: synced?.end_ms ?? 0,
                  };
                })
              );

          if (lineError) {
            console.error("LINES ERROR:", lineError);
            throw lineError;
          }
        }

        toast.success("Lyrics saved successfully");

        reset();
        setSyncedLyricsData([]);
        setSelectedArtistId("");
        setSongs([]);

        lyricModal.onClose();
        router.refresh();
      } catch (error: any) {
        console.error("FULL ERROR:", error);

        toast.error(
          error?.message || "Failed save lyrics"
        );
      } finally {
        setIsLoading(false);
      }
    };

  // ==========================
  // UI
  // ==========================
  return (
    <ModalLyrics
      title="Lyrics Manager"
      description="Industry-grade lyrics system"
      isOpen={lyricModal.isOpen}
      onChange={(open) =>
        !open && lyricModal.onClose()
      }
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-y-4"
      >
        {/* LABEL STATUS */}
        <div className="text-xs text-neutral-400">
          {labelLoading
            ? "Loading label..."
            : label
              ? `Label: ${label.name}`
              : "Label not found"}
        </div>

        {/* ARTIST */}
        <select
          value={selectedArtistId}
          onChange={(e) =>
            setSelectedArtistId(e.target.value)
          }
          className="w-full p-2 bg-neutral-900 border rounded"
        >
          <option value="">Select Artist</option>

          {artists.map((a) => (
            <option key={a.id} value={a.id}>
              {a.author}
            </option>
          ))}
        </select>

        {/* SONG */}
        <select
          {...register("song_id", {
            required: true,
          })}
          disabled={!selectedArtistId}
          className="w-full p-2 bg-neutral-900 border rounded"
        >
          <option value="">Select Song</option>

          {songs.map((s) => (
            <option key={s.id} value={s.id}>
              {s.title}
            </option>
          ))}
        </select>

        {/* LANGUAGE */}
        <select
          {...register("language")}
          className="w-full p-2 bg-neutral-900 border rounded"
        >
          <option value="id">Indonesian</option>
          <option value="en">English</option>
          <option value="jp">Japanese</option>
          <option value="kr">Korean</option>
        </select>

        {/* WRITER */}
        <input
          placeholder="Writer"
          {...register("writer")}
          className="w-full p-2 bg-neutral-900 border rounded"
        />

        {/* SOURCE */}
        <input
          placeholder="Source"
          {...register("source")}
          className="w-full p-2 bg-neutral-900 border rounded"
        />

        {/* SYNCED */}
        <label className="flex items-center gap-2 text-sm text-neutral-300">
          <input
            type="checkbox"
            checked={watch("synced")}
            onChange={(e) =>
              setValue("synced", e.target.checked)
            }
          />
          Synced Lyrics
        </label>

        {/* LRC UPLOAD */}
        {watch("synced") && (
          <div className="flex flex-col gap-2">
            <label className="text-sm text-neutral-300">
              Upload .LRC File
            </label>

            <input
              type="file"
              accept=".lrc"
              onChange={handleLrcUpload}
              className="w-full text-sm text-white"
            />

            {syncedLyricsData.length > 0 && (
              <p className="text-xs text-green-500">
                {syncedLyricsData.length} synced lines loaded
              </p>
            )}
          </div>
        )}

        {/* EXPLICIT */}
        <label className="flex items-center gap-2 text-sm text-neutral-300">
          <input
            type="checkbox"
            checked={watch("explicit")}
            onChange={(e) =>
              setValue("explicit", e.target.checked)
            }
          />
          Explicit Content
        </label>

        {/* LYRICS */}
        <textarea
          rows={10}
          placeholder="Lyrics..."
          {...register("lyrics", {
            required: true,
          })}
          className="w-full p-2 bg-neutral-900 border rounded"
        />

        {/* SUBMIT */}
        <Button
          type="submit"
          disabled={isLoading || labelLoading}
        >
          {isLoading
            ? "Saving..."
            : labelLoading
              ? "Loading Label..."
              : "Save Lyrics"}
        </Button>
      </form>
    </ModalLyrics>
  );
};

export default LyricModal;
