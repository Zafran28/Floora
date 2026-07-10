//hooks/useGetArtisOnClientSide.ts

import { useState, useEffect } from "react";
import { useSupabaseClient } from "@supabase/auth-helpers-react";
import { UserDetails } from "@/types";

const useGetArtistClientSide = (userId?: string) => {
  const supabaseClient = useSupabaseClient();
  const [artists, setArtists] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!userId) return;

    setIsLoading(true);
    supabaseClient
      .from("artists")
      .select("*")
      .eq("user_id", userId) // <-- filter hanya artist milik user
      .then(({ data, error }) => {
        if (error) console.error(error);
        else setArtists(data || []);
        setIsLoading(false);
      });
  }, [userId, supabaseClient]);

  return { artists, isLoading };
};

export default useGetArtistClientSide;
