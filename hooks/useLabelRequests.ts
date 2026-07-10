"use client";
import { useState, useCallback, useEffect } from "react";
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";

export interface LabelRequest {
  id: string;
  user_id: string;
  artist_name: string;
  reason: string;
  status: string;
}

export function useLabelRequests() {
  const supabase = createClientComponentClient();
  const [requests, setRequests] = useState<LabelRequest[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("label_requests")
      .select("*")
      .eq("status", "pending");

    if (error) console.error(error);
    else setRequests(data || []);
    setLoading(false);
  }, [supabase]);

  const approveRequest = useCallback(
    async (request: LabelRequest) => {
      // 1. Masukkan user ke tabel labels
      const { error: insertError } = await supabase.from("labels").insert({
        user_id: request.user_id,
        label_name: request.artist_name,
      });
      if (insertError) {
        alert("Gagal approve: " + insertError.message);
        return;
      }

      // 2. Update status label_requests menjadi approved
      const { error: updateError } = await supabase
        .from("label_requests")
        .update({ status: "approved" })
        .eq("id", request.id);

      if (updateError) alert("Gagal update request: " + updateError.message);
      else fetchRequests();
    },
    [supabase, fetchRequests]
  );

  const rejectRequest = useCallback(
    async (request: LabelRequest) => {
      const { error } = await supabase
        .from("label_requests")
        .update({ status: "rejected" })
        .eq("id", request.id);

      if (error) alert("Gagal reject: " + error.message);
      else fetchRequests();
    },
    [supabase, fetchRequests]
  );

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  return { requests, loading, fetchRequests, approveRequest, rejectRequest };
}
