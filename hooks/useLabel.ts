"use client";

import { useState, useEffect } from "react";
import { useSupabaseClient } from "@supabase/auth-helpers-react";
import { useUser } from "./useUser";

export default function useLabel() {
  const supabase = useSupabaseClient();
  const { user } = useUser();

  const [isLabel, setIsLabel] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setIsLabel(false);
      setLoading(false);
      return;
    }

    const checkLabel = async () => {
      const { data, error } = await supabase
        .from("labels")
        .select("owner_id")
        .eq("owner_id", user.id)
        .single();

      // ignore kalau tidak ada row
      if (error && error.code !== "PGRST116") {
        console.error("Failed to check label:", error);
      }

      setIsLabel(!!data);
      setLoading(false);
    };

    checkLabel();
  }, [user, supabase]);

  return { isLabel, loading };
}