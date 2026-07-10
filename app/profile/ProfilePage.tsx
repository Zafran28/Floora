"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";

import useAdmin from "@/hooks/useAdmin";
import useLabel from "@/hooks/useLabel";
import { useLabelRequests, LabelRequest } from "@/hooks/useLabelRequests";

export default function ProfilePage() {
  const supabase = createClientComponentClient();
  const router = useRouter();

  const { isAdmin, loading: loadingAdmin } = useAdmin();
  const { isLabel, loading: loadingLabel } = useLabel();
  const { requests, loading: loadingRequests, approveRequest, rejectRequest } = useLabelRequests();

  const [authUser, setAuthUser] = useState<any>(null);
  const [dbUser, setDbUser] = useState<any>(null);
  const [editingName, setEditingName] = useState(false);
  const [newName, setNewName] = useState("");
  const [requestSent, setRequestSent] = useState(false);

  // Ambil user dari Supabase auth dan DB
  useEffect(() => {
    const fetchUser = async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) {
        router.push("/");
        return;
      }
      const user = data.user;
      setAuthUser(user);

      // ambil data dari tabel users
      const { data: dbData, error } = await supabase
        .from("users")
        .select("*")
        .eq("id", user.id)
        .single();
      if (error) console.error(error);
      setDbUser(dbData);
      setNewName(dbData?.full_name || "");

      // cek apakah sudah submit request label
      const { data: requestData } = await supabase
        .from("label_requests")
        .select("status")
        .eq("user_id", user.id)
        .single();
      if (requestData && requestData.status === "pending") setRequestSent(true);
    };

    fetchUser();
  }, [supabase, router]);

  // Logout
  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/");
  };

  // Save name
  const handleSaveName = async () => {
    if (!authUser) return;
    const { error } = await supabase
      .from("users")
      .update({ full_name: newName })
      .eq("id", authUser.id);
    if (error) alert("Gagal update nama: " + error.message);
    else {
      setDbUser({ ...dbUser, full_name: newName });
      setEditingName(false);
    }
  };

  // Submit pengajuan jadi label
  const handleApplyLabel = async () => {
    if (!authUser || !dbUser) return;
    const { error } = await supabase.from("label_requests").insert({
      user_id: authUser.id,
      artist_name: dbUser.full_name,
      reason: "Pengajuan label",
      status: "pending",
    });
    if (error) alert("Gagal kirim pengajuan: " + error.message);
    else setRequestSent(true);
  };

  if (!authUser || !dbUser || loadingAdmin || loadingLabel) {
    return (
      <div className="flex items-center justify-center h-screen text-neutral-300">
        Loading...
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-neutral-950 text-neutral-200 p-6">
      {/* Avatar */}
      <Image
        src={
          dbUser.avatar_url ||
          "https://ui-avatars.com/api/?name=" +
            encodeURIComponent(dbUser.full_name || "User") +
            "&format=png"
        }
        alt="User Avatar"
        width={96}
        height={96}
        className="object-cover rounded-full border-2 border-emerald-500"
        unoptimized
      />

      {/* Editable Full Name */}
      {editingName ? (
        <div className="flex items-center gap-2 mb-2 mt-4">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="px-2 py-1 rounded bg-neutral-800 text-white border border-neutral-700 focus:outline-none"
          />
          <button
            onClick={handleSaveName}
            className="px-3 py-1 bg-emerald-600 rounded hover:bg-emerald-700"
          >
            Save
          </button>
          <button
            onClick={() => {
              setEditingName(false);
              setNewName(dbUser.full_name);
            }}
            className="px-3 py-1 bg-neutral-700 rounded hover:bg-neutral-600"
          >
            Cancel
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-3 mb-2 mt-4">
          <h1 className="text-2xl font-bold">{dbUser.full_name || "No Name"}</h1>
          <button
            onClick={() => setEditingName(true)}
            className="px-2 py-1 text-sm bg-neutral-700 rounded hover:bg-neutral-600"
          >
            Edit
          </button>
        </div>
      )}

      {/* Email */}
      <p className="text-neutral-400 mb-6">{authUser.email}</p>

      {/* Fitur sesuai role */}
      {!isLabel && !requestSent && (
        <button
          onClick={handleApplyLabel}
          className="px-4 py-2 bg-emerald-600 rounded-lg hover:bg-emerald-700 mb-4"
        >
          Ajukan jadi Label
        </button>
      )}
      {!isLabel && requestSent && (
        <p className="text-neutral-400 mb-4">Pengajuan label sedang diproses...</p>
      )}
      {isLabel && <p className="text-emerald-400 mb-4">Akun ini sudah menjadi Label 🎵</p>}

      {/* Admin section */}
      {isAdmin && requests.length > 0 && (
        <div className="mt-6 w-full max-w-xl p-4 border rounded-lg bg-neutral-800">
          <h2 className="text-xl font-bold mb-2">Pending Label Requests</h2>
          {requests.map((r: LabelRequest) => (
            <div
              key={r.id}
              className="flex justify-between items-center p-2 border-b border-neutral-700"
            >
              <div>
                <p className="font-semibold">{r.artist_name}</p>
                <p>Alasan: {r.reason}</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => approveRequest(r)}
                  className="px-3 py-1 bg-green-600 rounded hover:bg-green-700"
                >
                  Approve
                </button>
                <button
                  onClick={() => rejectRequest(r)}
                  className="px-3 py-1 bg-red-600 rounded hover:bg-red-700"
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Aksi */}
      <div className="flex gap-4 mt-6">
        <button
          onClick={() => router.push("/")}
          className="px-4 py-2 bg-emerald-600 rounded-lg hover:bg-emerald-700"
        >
          Home
        </button>
        <button
          onClick={handleLogout}
          className="px-4 py-2 bg-red-600 rounded-lg hover:bg-red-700"
        >
          Logout
        </button>
      </div>
    </div>
  );
}
