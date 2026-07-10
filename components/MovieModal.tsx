"use client";

import React, { useEffect, useState } from "react";
import useMovieModal from "@/hooks/useMovieModal";
import { useSupabaseClient } from "@supabase/auth-helpers-react";
import { useUser } from "@/hooks/useUser";
import { FieldValues, SubmitHandler, useForm } from "react-hook-form";
import toast from "react-hot-toast";
import uniqid from "uniqid";

import Modal from "./Modal";
import Input from "./Input";
import Button from "./Button";
import useGetArtistClientSide from "@/hooks/useGetArtisOnClientSide";
import ModalArtistItem from "./ModalArtistItem";
import { PuffLoader } from "react-spinners";

// ===============================
// MINIO UPLOAD
// ===============================
const uploadToMinIO = async (file: File, bucket: "movies") => {
  const nameWithoutExt = file.name.replace(/\.[^/.]+$/, "");
  const ext = file.name.split(".").pop();
  const filename = `${nameWithoutExt}-Floora-${uniqid()}.${ext}`;

  const res = await fetch(
    `/api/minio/upload-url?bucket=${bucket}&filename=${encodeURIComponent(
      filename
    )}`
  );

  const data = await res.json();

  if (!res.ok) throw new Error(data.error || "Upload URL error");

  const uploadRes = await fetch(data.url, {
    method: "PUT",
    body: file,
    headers: {
      "Content-Type": file.type || "application/octet-stream",
    },
  });

  if (!uploadRes.ok) throw new Error("Upload failed");

  return filename;
};

// ===============================
// MOVIE MODAL
// ===============================
const MovieModal: React.FC = () => {
  const { isOpen, onClose } = useMovieModal();
  const supabaseClient = useSupabaseClient();
  const { user } = useUser();

  const [loading, setLoading] = useState(false);

  const [selectedArtistId, setSelectedArtistId] = useState<number | null>(null);
  const [selectedSongId, setSelectedSongId] = useState<number | null>(null);

  const [artists, setArtists] = useState<any[]>([]);
  const [songs, setSongs] = useState<any[]>([]);
  const [artistLoading, setArtistLoading] = useState(false);
  const [songLoading, setSongLoading] = useState(false);

  const { artists: artistList, isLoading: artistListLoading } =
    useGetArtistClientSide(user?.id);

  const { register, handleSubmit, reset, setValue } = useForm<FieldValues>({
    defaultValues: {
      title: "",
      description: "",
      file: null,
    },
  });

  // ===============================
  // FETCH SONGS
  // ===============================
  useEffect(() => {
    const fetchSongs = async () => {
      setSongLoading(true);

      const { data, error } = await supabaseClient
        .from("songs")
        .select("*")
        .order("created_at", { ascending: false });

      if (!error) {
        setSongs(data || []);
      }

      setSongLoading(false);
    };

    if (isOpen) fetchSongs();
  }, [isOpen, supabaseClient]);

  const handleSelectArtist = (artistId: number) => {
    setSelectedArtistId((prev) => (prev === artistId ? null : artistId));
  };

  const handleSelectSong = (songId: number) => {
    setSelectedSongId((prev) => (prev === songId ? null : songId));
  };

  const onChange = (open: boolean) => {
    if (!open) {
      reset();
      setSelectedArtistId(null);
      setSelectedSongId(null);
      onClose();
    }
  };

  // ===============================
  // SUBMIT
  // ===============================
  const onSubmit: SubmitHandler<FieldValues> = async (values) => {
    if (!user) return toast.error("User tidak ditemukan");

    if (!values.title || !values.description) {
      return toast.error("Title & description wajib diisi");
    }

    if (!selectedArtistId) {
      return toast.error("Artist belum dipilih");
    }

    if (!selectedSongId) {
      return toast.error("Song belum dipilih");
    }

    const file = values.file?.[0] as File;

    if (!file) {
      return toast.error("File video wajib diupload");
    }

    setLoading(true);

    try {
      // 1. upload video ke MinIO
      const video_uri = await uploadToMinIO(file, "movies");

      // 2. insert ke Supabase
      const { data, error } = await supabaseClient
        .from("videos")
        .insert({
          title: values.title,
          description: values.description,
          video_uri,
          user_id: user.id,
          artist_id: selectedArtistId,
          song_id: selectedSongId, // 🔥 IMPORTANT
        })
        .select();

      if (error) {
        throw new Error(error.message);
      }

      toast.success("Movie uploaded successfully!");

      reset();
      setSelectedArtistId(null);
      setSelectedSongId(null);
      onClose();
    } catch (err: any) {
      console.error(err);
      toast.error(err?.message || "Upload failed");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <Modal
      title="Add a New Movie"
      description="Upload video and select artist & song"
      isOpen={isOpen}
      onChange={onChange}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3">

        {/* TITLE */}
        <Input
          id="title"
          placeholder="Movie Title"
          disabled={loading}
          {...register("title")}
        />

        {/* DESCRIPTION */}
        <textarea
          placeholder="Movie Description"
          disabled={loading}
          {...register("description")}
          className="border p-2 rounded"
        />

        {/* FILE */}
        <input
          type="file"
          accept="video/*"
          disabled={loading}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) {
              setValue("file", e.target.files as any);
            }
          }}
        />

        {/* ARTIST */}
        <div className="font-bold mt-2">Select Artist</div>

        <div className="grid grid-cols-2 gap-2">
          {artistListLoading ? (
            <PuffLoader size={30} />
          ) : (
            artistList?.map((artist: any) => (
              <ModalArtistItem
                key={artist.id}
                data={artist}
                selected={selectedArtistId === artist.id}
                onClick={() => handleSelectArtist(artist.id)}
              />
            ))
          )}
        </div>

        {/* SONG */}
        <div className="font-bold mt-4">Select Song</div>

        <div className="grid grid-cols-2 gap-2">
          {songLoading ? (
            <PuffLoader size={30} />
          ) : (
            songs?.map((song: any) => (
              <div
                key={song.id}
                onClick={() => handleSelectSong(song.id)}
                className={`p-2 border rounded cursor-pointer ${
                  selectedSongId === song.id ? "bg-green-500 text-white" : ""
                }`}
              >
                <p className="font-semibold">{song.title}</p>
              </div>
            ))
          )}
        </div>

        {/* SUBMIT */}
        <Button type="submit" disabled={loading}>
          {loading ? "Uploading..." : "Submit"}
        </Button>
      </form>
    </Modal>
  );
};

export default MovieModal;