"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";

export default function AdminPage() {
  const supabase = createClientComponentClient();
  const router = useRouter();

  const [requests, setRequests] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [checkingAuth, setCheckingAuth] = useState(true);

  // ==============================
  // FETCH DATA
  // ==============================
  const fetchData = useCallback(async () => {
    setLoading(true);

    const [{ data: req, error: reqError }, { data: usr, error: usrError }] =
      await Promise.all([
        supabase
          .from("label_requests")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase.from("users").select("*"),
      ]);

    if (reqError) console.error("Failed to fetch label_requests:", reqError);
    if (usrError) console.error("Failed to fetch users:", usrError);

    setRequests(req || []);
    setUsers(usr || []);
    setLoading(false);
  }, [supabase]);

  // ==============================
  // CHECK ADMIN ACCESS
  // ==============================
  useEffect(() => {
    const checkAccess = async () => {
      setCheckingAuth(true);

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        router.replace("/");
        return;
      }

      const { data: userDb, error: userError } = await supabase
        .from("users")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();

      if (userError) {
        console.error("Failed to read user role:", userError);
        router.replace("/");
        return;
      }

      if (!userDb || userDb.role !== "admin") {
        router.replace("/");
        return;
      }

      setCheckingAuth(false);
      fetchData();
    };

    checkAccess();
  }, [fetchData, router, supabase]);

  // ==============================
  // APPROVE LABEL REQUEST
  // ==============================
  const handleApprove = async (request: any) => {
    try {
      // 1. INSERT KE TABLE LABELS
      const { error: labelError } = await supabase.from("labels").insert({
        name: request.artist_name,
        owner_id: request.user_id,
        description: request.reason,
      });

      if (labelError) {
        alert("Gagal membuat label: " + labelError.message);
        return;
      }

      // 2. UPDATE ROLE USER → LABEL
      const { error: roleError } = await supabase
        .from("users")
        .update({ role: "label" })
        .eq("id", request.user_id);

      if (roleError) {
        alert("Gagal update role: " + roleError.message);
        return;
      }

      // 3. UPDATE STATUS REQUEST
      const { error: requestError } = await supabase
        .from("label_requests")
        .update({ status: "approved" })
        .eq("id", request.id);

      if (requestError) {
        alert("Gagal update request: " + requestError.message);
        return;
      }

      alert("User berhasil dijadikan LABEL 🎵");
      fetchData();
    } catch (err) {
      console.error(err);
      alert("Terjadi error");
    }
  };

  // ==============================
  // REJECT REQUEST
  // ==============================
  const handleReject = async (id: string) => {
    try {
      const { error } = await supabase
        .from("label_requests")
        .update({ status: "rejected" })
        .eq("id", id);

      if (error) {
        alert("Gagal reject request: " + error.message);
        return;
      }

      fetchData();
    } catch (err) {
      console.error(err);
      alert("Terjadi error");
    }
  };

  // ==============================
  // LOADING / CHECKING
  // ==============================
  if (checkingAuth) {
    return (
      <div className="flex items-center justify-center h-screen bg-neutral-950 text-white">
        Checking admin access...
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-neutral-950 text-white">
        Loading admin dashboard...
      </div>
    );
  }

  // ==============================
  // UI
  // ==============================
  return (
    <div className="min-h-screen bg-neutral-950 text-white p-6">
      {/* HEADER */}
      <div className="mb-10">
        <h1 className="text-4xl font-bold">🎛️ Admin Dashboard</h1>
        <p className="text-neutral-400 mt-2">
          Manage users, label requests, and artist accounts.
        </p>
      </div>

      {/* LABEL REQUESTS */}
      <div className="mb-12">
        <h2 className="text-2xl font-semibold mb-4">🎵 Label Requests</h2>

        {requests.length === 0 ? (
          <div className="bg-neutral-900 p-4 rounded-xl text-neutral-400">
            No pending requests
          </div>
        ) : (
          <div className="space-y-4">
            {requests.map((r) => (
              <div
                key={r.id}
                className="bg-neutral-900 rounded-xl p-5 flex items-center justify-between border border-neutral-800"
              >
                <div>
                  <h3 className="text-lg font-semibold">{r.artist_name}</h3>

                  <p className="text-neutral-400 text-sm mt-1">{r.reason}</p>

                  <div className="mt-3">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        r.status === "pending"
                          ? "bg-yellow-600"
                          : r.status === "approved"
                          ? "bg-green-600"
                          : "bg-red-600"
                      }`}
                    >
                      {r.status}
                    </span>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => handleApprove(r)}
                    className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg transition"
                  >
                    Approve
                  </button>

                  <button
                    onClick={() => handleReject(r.id)}
                    className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* USERS */}
      <div>
        <h2 className="text-2xl font-semibold mb-4">👤 Users</h2>

        <div className="space-y-3">
          {users.map((u) => (
            <div
              key={u.id}
              className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 flex justify-between items-center"
            >
              <div>
                <h3 className="font-semibold">{u.full_name || "No Name"}</h3>
                <p className="text-sm text-neutral-400">
                  {u.email || "No Email"}
                </p>
              </div>

              <div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    u.role === "admin"
                      ? "bg-red-600"
                      : u.role === "label"
                      ? "bg-emerald-600"
                      : "bg-neutral-700"
                  }`}
                >
                  {u.role || "user"}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}