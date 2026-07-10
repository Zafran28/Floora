"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FieldValues, SubmitHandler, useForm } from "react-hook-form";
import toast from "react-hot-toast";
import uniqid from "uniqid";

import ModalSong from "./ModalSong";
import Input from "./Input";
import Button from "./Button";

import useSongModal from "@/hooks/useSongModal";
import { useUser } from "@/hooks/useUser";
import useGetArtistClientSide from "@/hooks/useGetArtisOnClientSide";

import { PuffLoader } from "react-spinners";
import { useSupabaseClient } from "@supabase/auth-helpers-react";

// =========================
// MINIO UPLOAD
// =========================
const uploadFileToMinIO = async (file: File, bucket: "songs" | "images") => {
  try {
    const nameWithoutExt = file.name.replace(/\.[^/.]+$/, "");
    const ext = file.name.split(".").pop();

    const filename = `${nameWithoutExt}-Floora-${uniqid()}.${ext}`;

    const res = await fetch(
      `/api/minio/upload-url?bucket=${bucket}&filename=${encodeURIComponent(filename)}`
    );

    const data = await res.json();

    if (!data?.url) throw new Error("Upload URL not found");

    const upload = await fetch(data.url, {
      method: "PUT",
      body: file,
      headers: {
        "Content-Type": file.type || "application/octet-stream",
      },
    });

    if (!upload.ok) throw new Error("Upload failed");

    return filename;
  } catch (err) {
    console.error("MinIO upload error:", err);
    return null;
  }
};

// =========================
// ISRC
// =========================
const generateISRC = () =>
  `ID-FLO-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;

const SongModal = () => {
  const songModal = useSongModal();
  const supabaseClient = useSupabaseClient();
  const router = useRouter();
  const { user } = useUser();

  const [isLoading, setIsLoading] = useState(false);
  const [selectedArtistId, setSelectedArtistId] = useState<number | null>(null);
  const [selectedArtist, setSelectedArtist] = useState<any>(null);
  const [albums, setAlbums] = useState<any[]>([]);

  const { artists, isLoading: artistLoading } =
    useGetArtistClientSide(user?.id);

  const {
    register,
    handleSubmit,
    reset,
    resetField,
  } = useForm<FieldValues>({
    defaultValues: {
      title: "",
      song_file: null,
      image_file: null,
      album_id: "",
      genre: "",
      copyright: "",
      explicit: false,
      track_number: 1,
    },
  });

  // =========================
  // LOAD ALBUMS BASED ON ARTIST
  // =========================
  useEffect(() => {
    const loadAlbums = async () => {
      if (!selectedArtistId) {
        setAlbums([]);
        return;
      }

      const { data, error } = await supabaseClient
        .from("albums")
        .select("*")
        .eq("artist_id", selectedArtistId)
        .order("created_at", { ascending: false });

      if (error) {
        toast.error("Failed load albums");
        setAlbums([]);
        return;
      }

      setAlbums(data || []);
    };

    loadAlbums();
  }, [selectedArtistId, supabaseClient]);

  // =========================
  // CLOSE MODAL
  // =========================
  const onChange = (open: boolean) => {
    if (!open) {
      reset();
      resetField("album_id");
      setSelectedArtistId(null);
      setSelectedArtist(null);
      setAlbums([]);
      songModal.onClose();
    }
  };

  // =========================
  // SELECT ARTIST
  // =========================
  const handleSelectArtist = (artist: any) => {
    setSelectedArtistId(artist.id);
    setSelectedArtist(artist);
    resetField("album_id");
  };

  // =========================
  // SUBMIT
  // =========================
  const onSubmit: SubmitHandler<FieldValues> = async (values) => {
    if (!user?.id) {
      toast.error("User not found");
      return;
    }

    if (!selectedArtistId) {
      toast.error("Select artist first");
      return;
    }

    const songFile = values.song_file?.[0] as File | undefined;
    const imageFile = values.image_file?.[0] as File | undefined;

    if (!songFile || !imageFile || !values.title) {
      toast.error("Please fill all required fields");
      return;
    }

    setIsLoading(true);

    try {
      // =========================
      // UPLOAD FILES
      // =========================
      const song_uri = await uploadFileToMinIO(songFile, "songs");
      const image_uri = await uploadFileToMinIO(imageFile, "images");

      if (!song_uri || !image_uri) {
        throw new Error("Upload failed");
      }

      // =========================
      // GENERATE ISRC
      // =========================
      const isrc = generateISRC();

      // =========================
      // AUTO RECORD LABEL FROM ARTIST
      // =========================
      const record_label_id = selectedArtist?.record_label_id ?? null;

      // =========================
      // INSERT SONG
      // =========================
      const { error } = await supabaseClient.from("songs").insert({
        title: values.title,
        song_uri,
        image_uri,
        user_id: user.id,

        artist_id: selectedArtistId,
        record_label_id,

        album_id: values.album_id ? Number(values.album_id) : null,
        genre: values.genre || null,
        explicit: values.explicit ?? false,
        copyright: values.copyright || null,
        track_number: Number(values.track_number) || 1,
        isrc,
        favorites: 0,
      });

      if (error) {
        console.error("SONG INSERT ERROR:", error);
        throw new Error(error.message || "Failed to insert song");
      }

      toast.success("Song uploaded successfully");

      reset();
      resetField("album_id");
      setSelectedArtistId(null);
      setSelectedArtist(null);
      setAlbums([]);
      songModal.onClose();
      router.refresh();
    } catch (err: any) {
      console.error("UPLOAD ERROR:", err);
      toast.error(err?.message || "Failed to upload song");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ModalSong
      title="Upload Song"
      description="Upload track + metadata"
      isOpen={songModal.isOpen}
      onChange={onChange}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-y-5">

        {/* TITLE */}
        <div>
          <label className="text-sm text-neutral-400">Track Title</label>
          <Input
            placeholder="e.g. Another Love"
            disabled={isLoading}
            {...register("title", { required: true })}
          />
        </div>

        {/* COVER */}
        <div>
          <label className="text-sm text-neutral-400">Cover Artwork</label>
          <input
            type="file"
            accept="image/*"
            {...register("image_file", { required: true })}
            className="w-full p-2 bg-neutral-900 border border-neutral-700 rounded"
          />
        </div>

        {/* AUDIO */}
        <div>
          <label className="text-sm text-neutral-400">Audio File</label>
          <input
            type="file"
            accept="audio/*"
            {...register("song_file", { required: true })}
            className="w-full p-2 bg-neutral-900 border border-neutral-700 rounded"
          />
        </div>

        {/* ARTIST */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm text-neutral-400">Select Artist</label>
            {selectedArtist?.record_label_id && (
              <span className="text-xs text-emerald-400">
                Label linked
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            {artistLoading ? (
              <div className="col-span-2 flex justify-center py-4">
                <PuffLoader size={30} color="#10b981" />
              </div>
            ) : artists?.length === 0 ? (
              <p className="text-sm text-neutral-500 col-span-2">
                No artist found
              </p>
            ) : (
              artists.map((a: any) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => handleSelectArtist(a)}
                  className={`
                    p-3 rounded-lg border text-left transition
                    ${
                      selectedArtistId === a.id
                        ? "bg-emerald-600 border-emerald-400 text-white"
                        : "bg-neutral-900 border-neutral-700 hover:bg-neutral-800 text-neutral-200"
                    }
                  `}
                >
                  <div className="font-medium">{a.author}</div>
                  <div className="text-xs text-neutral-400 mt-1">
                    {a.record_label_id ? "Has label" : "No label"}
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* ALBUM */}
        <div>
          <label className="text-sm text-neutral-400">Album / Release</label>
          <select
            disabled={!selectedArtistId || isLoading}
            {...register("album_id")}
            className="w-full mt-1 p-3 bg-neutral-900 border border-neutral-700 rounded text-white outline-none"
          >
            <option value="">Single</option>
            {albums.map((a) => (
              <option key={a.id} value={a.id}>
                {a.title}
              </option>
            ))}
          </select>
        </div>

        {/* GENRE */}
        <div>
          <label className="text-sm text-neutral-400">Genre</label>
          <Input placeholder="Indie Pop / Piano Rock" {...register("genre")} />
        </div>

        {/* TRACK NUMBER */}
        <div>
          <label className="text-sm text-neutral-400">Track Number</label>
          <Input type="number" min={1} {...register("track_number")} />
        </div>

        {/* COPYRIGHT */}
        <div>
          <label className="text-sm text-neutral-400">Copyright</label>
          <Input
            placeholder="℗ 2026 Floora Records"
            {...register("copyright")}
          />
        </div>

        {/* EXPLICIT */}
        <label className="flex items-center gap-2 text-sm text-neutral-300">
          <input type="checkbox" {...register("explicit")} />
          Explicit Content
        </label>

        {/* SUBMIT */}
        <Button type="submit" disabled={isLoading || artistLoading}>
          {isLoading ? "Uploading..." : "Publish Track"}
        </Button>
      </form>
    </ModalSong>
  );
};

export default SongModal;