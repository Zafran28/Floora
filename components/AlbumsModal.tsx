// components/AlbumModal.tsx

"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FieldValues, SubmitHandler, useForm } from "react-hook-form";
import { useSupabaseClient } from "@supabase/auth-helpers-react";
import toast from "react-hot-toast";
import uniqid from "uniqid";

import ModalAlbums from "./ModalAlbums";
import Input from "./Input";
import Button from "./Button";

import useAlbumModal from "@/hooks/useAlbumModal";
import { useUser } from "@/hooks/useUser";

// =========================
// GENERATE COVER NAME
// =========================
const generateCoverName = (file: File) => {
  const nameWithoutExt = file.name.replace(/\.[^/.]+$/, "");
  const ext = file.name.split(".").pop();

  return `${nameWithoutExt}-Floora-Album-${uniqid()}.${ext}`;
};

// =========================
// GENERATE UPC
// =========================
const generateUPC = () => {
  return `899${Math.floor(
    1000000000 + Math.random() * 9000000000
  )}`;
};

const AlbumModal = () => {
  const albumModal = useAlbumModal();

  const { user } = useUser();

  const supabase = useSupabaseClient();

  const router = useRouter();

  const [isLoading, setIsLoading] = useState(false);

  const [artists, setArtists] = useState<any[]>([]);

  const [label, setLabel] = useState<any>(null);

  const { register, handleSubmit, reset } = useForm<FieldValues>({
    defaultValues: {
      title: "",
      bio: "",
      genre: "",
      release_date: "",
      release_type: "single",
      copyright: "",
      explicit: false,
      artist_id: "",
      cover_image: null,
    },
  });

  // =========================
  // LOAD USER DATA
  // =========================
  useEffect(() => {
    const loadData = async () => {
      if (!user) return;

      // =========================
      // LOAD ARTISTS
      // =========================
      const { data: artistsData, error: artistError } =
        await supabase
          .from("artists")
          .select("*")
          .eq("user_id", user.id)
          .order("author", { ascending: true });

      if (!artistError && artistsData) {
        setArtists(artistsData);
      }

      // =========================
      // LOAD LABEL
      // =========================
      const { data: labelData } = await supabase
        .from("labels")
        .select("*")
        .eq("owner_id", user.id)
        .maybeSingle();

      setLabel(labelData);
    };

    loadData();
  }, [user, supabase]);

  // =========================
  // CLOSE MODAL
  // =========================
  const onChange = (open: boolean) => {
    if (!open) {
      reset();

      albumModal.onClose();
    }
  };

  // =========================
  // SUBMIT
  // =========================
  const onSubmit: SubmitHandler<FieldValues> = async (
    values
  ) => {
    try {
      if (!user) {
        toast.error("You must be logged in");

        return;
      }

      setIsLoading(true);

      // =========================
      // VALIDATION
      // =========================
      if (!values.artist_id) {
        toast.error("Please select artist");

        return;
      }

      const imageFile = (
        values.cover_image as FileList
      )?.[0];

      if (!imageFile) {
        toast.error("Artwork is required");

        return;
      }

      // =========================
      // GENERATE FILE NAME
      // =========================
      const uniqueFileName =
        generateCoverName(imageFile);

      // =========================
      // GET PRESIGNED URL
      // =========================
      const presignedRes = await fetch(
        `/api/minio/upload-url?filename=${encodeURIComponent(
          uniqueFileName
        )}&bucket=images`
      ).then((res) => res.json());

      if (!presignedRes.url) {
        toast.error("Failed to get upload URL");

        return;
      }

      // =========================
      // UPLOAD IMAGE
      // =========================
      const uploadRes = await fetch(
        presignedRes.url,
        {
          method: "PUT",
          body: imageFile,
          headers: {
            "Content-Type": imageFile.type,
          },
        }
      );

      if (!uploadRes.ok) {
        toast.error("Failed to upload artwork");

        return;
      }

      // =========================
      // GENERATE SLUG
      // =========================
      const slug = values.title
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-");

      // =========================
      // GENERATE UPC
      // =========================
      const upc = generateUPC();

      // =========================
      // INSERT DATABASE
      // =========================
    const { error } = await supabase
  .from("albums")
  .insert({
    title: values.title,
    slug,
    bio: values.bio || null,
    genre: values.genre || null,
    release_date: values.release_date || null,
    release_type: values.release_type,
    copyright: values.copyright || null,

    // 🔥 RELATION
    record_label_id: label?.id || null,

    // 🔥 SNAPSHOT (INI YANG KAMU LUPA)
    record_label_name: label?.name || "Independent",

    upc,
    explicit: values.explicit,
    cover_image: uniqueFileName,
    artist_id: Number(values.artist_id),
    owner_id: user.id,
  });

  if (error) {
    console.error(error);
    toast.error(error.message);
    return;
  }

      toast.success("Release created");

      reset();

      albumModal.onClose();

      router.refresh();
    } catch (err) {
      console.error(err);

      toast.error("Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ModalAlbums
      title="Create Release"
      description="Create album, EP or single"
      isOpen={albumModal.isOpen}
      onChange={onChange}
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-y-4"
      >
        {/* TITLE */}
        <Input
          id="title"
          placeholder="Release title"
          disabled={isLoading}
          {...register("title", {
            required: true,
          })}
        />

        {/* ARTIST */}
        <div className="flex flex-col gap-y-2">
          <label className="text-sm text-neutral-400">
            Release Artist
          </label>

          <select
            disabled={isLoading}
            {...register("artist_id", {
              required: true,
            })}
            className="
              bg-neutral-900
              border
              border-neutral-700
              rounded-lg
              p-3
              text-white
              outline-none
            "
          >
            <option value="">
              Select artist
            </option>

            {artists.map((artist) => (
              <option
                key={artist.id}
                value={artist.id}
              >
                {artist.author}
              </option>
            ))}
          </select>
        </div>

        {/* RELEASE TYPE */}
        <div className="flex flex-col gap-y-2">
          <label className="text-sm text-neutral-400">
            Release Type
          </label>

          <select
            disabled={isLoading}
            {...register("release_type")}
            className="
              bg-neutral-900
              border
              border-neutral-700
              rounded-lg
              p-3
              text-white
              outline-none
            "
          >
            <option value="single">
              Single
            </option>

            <option value="ep">
              EP
            </option>

            <option value="album">
              Album
            </option>
          </select>
        </div>

        {/* GENRE */}
        <Input
          id="genre"
          placeholder="Genre"
          disabled={isLoading}
          {...register("genre")}
        />

        {/* BIO */}
        <Input
          id="bio"
          placeholder="Release bio"
          disabled={isLoading}
          {...register("bio")}
        />

        {/* RELEASE DATE */}
        <Input
          id="release_date"
          type="date"
          disabled={isLoading}
          {...register("release_date")}
        />

        {/* COPYRIGHT */}
        <Input
          id="copyright"
          placeholder="Copyright"
          disabled={isLoading}
          {...register("copyright")}
        />

        {/* EXPLICIT */}
        <div className="flex items-center gap-x-3">
          <input
            type="checkbox"
            id="explicit"
            {...register("explicit")}
          />

          <label
            htmlFor="explicit"
            className="text-sm text-neutral-300"
          >
            Explicit Content
          </label>
        </div>

        {/* COVER */}
        <div className="flex flex-col gap-y-2">
          <label className="text-sm text-neutral-400">
            Cover Artwork
          </label>

          <Input
            id="cover_image"
            type="file"
            accept="image/*"
            disabled={isLoading}
            {...register("cover_image", {
              required: true,
            })}
          />
        </div>

        {/* BUTTON */}
        <Button
          type="submit"
          disabled={isLoading}
        >
          {isLoading
            ? "Creating..."
            : "Create Release"}
        </Button>
      </form>
    </ModalAlbums>
  );
};

export default AlbumModal;