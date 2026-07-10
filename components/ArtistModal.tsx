"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { FieldValues, SubmitHandler, useForm } from "react-hook-form";
import toast from "react-hot-toast";
import uniqid from "uniqid";

import useArtistModal from "@/hooks/useArtistModal";
import { useUser } from "@/hooks/useUser";
import { useSupabaseClient } from "@supabase/auth-helpers-react";

import Modal from "./Modal";
import Input from "./Input";
import Button from "./Button";

// ===============================
// FILE NAME GENERATOR
// ===============================
const generateFlooraFileName = (file: File) => {
  const nameWithoutExt = file.name.replace(/\.[^/.]+$/, "");
  const ext = file.name.split(".").pop();
  return `${nameWithoutExt}-Floora-Art-Work-${uniqid()}.${ext}`;
};

const ArtistModal = () => {
  const artistModal = useArtistModal();
  const { user } = useUser();
  const supabaseClient = useSupabaseClient();
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(false);

  const { register, handleSubmit, reset } = useForm<FieldValues>({
    defaultValues: {
      author: "",
      bio: "",
      picture: null,
      facebook: "",
      instagram: "",
      linkedin: "",
      twitter: "",
    },
  });

  // ===============================
  // CLOSE MODAL
  // ===============================
  const onChange = (open: boolean) => {
    if (!open) {
      reset();
      artistModal.onClose();
    }
  };

  // ===============================
  // SUBMIT ARTIST
  // ===============================
  const onSubmit: SubmitHandler<FieldValues> = async (values) => {
    if (!user?.id) {
      toast.error("User not found");
      return;
    }

    setIsLoading(true);

    try {
      const pictureFile = values.picture?.[0] as File;

      if (!pictureFile || !values.author) {
        toast.error("Author & picture required");
        setIsLoading(false);
        return;
      }

      // ===============================
      // GENERATE FILE NAME
      // ===============================
      const uniqueFileName = generateFlooraFileName(pictureFile);

      // ===============================
      // GET PRESIGNED URL (MINIO)
      // ===============================
      const res = await fetch(
        `/api/minio/upload-url?bucket=images&filename=${encodeURIComponent(
          uniqueFileName
        )}`
      );

      const data = await res.json();

      if (!data?.url) {
        throw new Error("Failed get upload URL");
      }

      // ===============================
      // UPLOAD FILE
      // ===============================
      const upload = await fetch(data.url, {
        method: "PUT",
        body: pictureFile,
        headers: {
          "Content-Type": pictureFile.type,
        },
      });

      if (!upload.ok) {
        throw new Error("Upload failed");
      }

      // ===============================
      // OPTIONAL: AUTO LABEL FROM USER
      // ===============================
      const { data: labelData } = await supabaseClient
        .from("labels")
        .select("id")
        .eq("owner_id", user.id)
        .single();

      // ===============================
      // INSERT ARTIST (FIXED)
      // ===============================
      const { error } = await supabaseClient.from("artists").insert({
        author: values.author,
        bio: values.bio || null,
        followers: 0,
        picture: uniqueFileName,

        facebook: values.facebook || null,
        instagram: values.instagram || null,
        linkedin: values.linkedin || null,
        twitter: values.twitter || null,

        user_id: user.id,

        // 🔥 INI PENTING (AUTO LABEL)
        record_label_id: labelData?.id || null,
      });

      if (error) throw error;

      toast.success("Artist created successfully");

      reset();
      artistModal.onClose();
      router.refresh();
    } catch (err: any) {
      console.error("ARTIST ERROR:", err);
      toast.error(err?.message || "Failed to create artist");
    } finally {
      setIsLoading(false);
    }
  };

  // ===============================
  // UI
  // ===============================
  return (
    <Modal
      title="Create Artist"
      description="Artist will be linked to record label automatically"
      isOpen={artistModal.isOpen}
      onChange={onChange}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-y-4">

        <Input
          id="author"
          placeholder="Artist name"
          disabled={isLoading}
          {...register("author", { required: true })}
        />

        <Input
          id="bio"
          placeholder="Artist bio"
          disabled={isLoading}
          {...register("bio")}
        />

        {/* IMAGE */}
        <div>
          <label className="text-sm text-neutral-400">
            Artist Image
          </label>

          <Input
            type="file"
            accept="image/*"
            disabled={isLoading}
            {...register("picture", { required: true })}
          />
        </div>

        <Input
          placeholder="Facebook"
          disabled={isLoading}
          {...register("facebook")}
        />

        <Input
          placeholder="Instagram"
          disabled={isLoading}
          {...register("instagram")}
        />

        <Input
          placeholder="LinkedIn"
          disabled={isLoading}
          {...register("linkedin")}
        />

        <Input
          placeholder="Twitter"
          disabled={isLoading}
          {...register("twitter")}
        />

        <Button type="submit" disabled={isLoading}>
          {isLoading ? "Creating..." : "Create Artist"}
        </Button>
      </form>
    </Modal>
  );
};

export default ArtistModal;