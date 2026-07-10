"use client";

import { useEffect, useState } from "react";
import { useSupabaseClient } from "@supabase/auth-helpers-react";
import PageContent from "./components/pagecontent";

interface Movie {
  name: string;
  title: string;
  publicURL: string;
}

const ALLOWED_EXT_REGEX = /\.(mp4|webm|ogg|mov)$/i;

const Page = () => {
  const supabaseClient = useSupabaseClient();
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchMovies = async () => {
      setLoading(true);
      try {
        const { data: files, error: storageError } = await supabaseClient.storage
          .from("movies") // bucket 'movies'
          .list("movies"); // folder 'movies'

        console.log("Files from storage.list:", files, storageError);

        if (storageError) throw storageError;
        if (!files || files.length === 0) {
          setMovies([]);
          setLoading(false);
          return;
        }

        // Build movie array but only for allowed extensions and non-empty publicUrl
        const movieData: Movie[] = files
          .filter((file) => ALLOWED_EXT_REGEX.test(file.name)) // only allowed video extensions
          .map((file) => {
            const { data: publicUrlData } = supabaseClient.storage
              .from("movies")
              .getPublicUrl(`movies/${file.name}`);

            const title = file.name.replace(/\.[^/.]+$/, "");
            return {
              name: file.name,
              title,
              publicURL: publicUrlData?.publicUrl ?? "",
            };
          })
          .filter((m) => m.publicURL && m.publicURL.trim() !== ""); // remove empty URLs

        console.log("Filtered movieData:", movieData);
        setMovies(movieData);
      } catch (err) {
        const message = (err as { message?: string })?.message || "Terjadi kesalahan.";
        setError(message);
        console.error("Error fetching movies:", message);
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, [supabaseClient]);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return <PageContent movies={movies} />;
};

export default Page;
