"use client"; // Menunjukkan bahwa ini adalah komponen yang dijalankan di sisi klien

import React, { useEffect, useState } from "react"; // Mengimpor React dan hook yang diperlukan
import { useSupabaseClient } from "@supabase/auth-helpers-react"; // Mengimpor client Supabase untuk akses database
import { useUser } from "@/hooks/useUser"; // Mengimpor custom hook untuk mendapatkan data pengguna
import { FaFolderPlus } from "react-icons/fa"; // Mengimpor ikon untuk tombol tambah playlist
import Header from "@/components/Header"; // Mengimpor komponen Header untuk tampilan atas halaman

const PlaylistsPage = () => {
  const supabaseClient = useSupabaseClient(); // Mendapatkan instance Supabase client
  const { user } = useUser(); // Mendapatkan informasi pengguna yang sedang aktif
  const [playlists, setPlaylists] = useState<any[]>([]); // State untuk menyimpan daftar playlist
  const [playlistTitle, setPlaylistTitle] = useState(""); // State untuk menyimpan judul playlist yang akan dibuat

  useEffect(() => {
    const fetchPlaylists = async () => {
      // Fungsi untuk mengambil playlist dari database
      if (!user) return; // Jika pengguna tidak ada, hentikan eksekusi

      const { data, error } = await supabaseClient
        .from("playlist") // Mengakses tabel playlist
        .select("*") // Memilih semua kolom
        .eq("user_id", user.id); // Filter berdasarkan user_id

      if (error) {
        console.error("Error fetching playlists:", error.message); // Menampilkan pesan kesalahan jika ada
      } else {
        setPlaylists(data || []); // Menyimpan data playlist ke state, jika null, set ke array kosong
      }
    };

    fetchPlaylists(); // Memanggil fungsi fetchPlaylists
  }, [user, supabaseClient]); // Efek ini dijalankan setiap kali user atau supabaseClient berubah

  const handleCreatePlaylist = async () => {
    // Fungsi untuk membuat playlist baru
    if (!playlistTitle || !user) return; // Jika judul playlist atau pengguna tidak ada, hentikan eksekusi

    const { error } = await supabaseClient.from("playlist").insert([
      // Menyisipkan data ke tabel playlist
      {
        title: playlistTitle, // Judul playlist
        user_id: user.id, // ID pengguna
        created: new Date().toISOString(), // Waktu pembuatan dalam format ISO
      },
    ]);

    if (error) {
      console.error("Error creating playlist:", error.message); // Menampilkan pesan kesalahan jika ada
    } else {
      setPlaylistTitle(""); // Reset input judul playlist
      // Mengambil playlist lagi setelah penambahan
      const { data } = await supabaseClient
        .from("playlist")
        .select("*")
        .eq("user_id", user.id); // Mengambil semua playlist milik pengguna
      setPlaylists(data || []); // Set playlists ke state, jika null, set ke array kosong
    }
  };

  return (
    <div className="p-6">
      {" "}
      {/* Wrapper utama untuk konten */}
      <Header>
        {" "}
        {/* Komponen Header */}
        <h1 className="text-2xl font-bold">Daftar Playlist</h1>{" "}
        {/* Judul halaman */}
      </Header>
      <div className="flex mb-4">
        {" "}
        {/* Kontainer untuk input dan tombol */}
        <input
          type="text"
          placeholder="Nama Playlist" // Placeholder untuk input
          value={playlistTitle} // Nilai input diikat ke state
          onChange={(e) => setPlaylistTitle(e.target.value)} // Update state saat input berubah
          className="bg-gray-800 text-white rounded p-2 flex-1" // Styling input
        />
        <button
          onClick={handleCreatePlaylist} // Memanggil fungsi untuk membuat playlist saat tombol diklik
          className="ml-2 bg-blue-500 text-white p-2 rounded" // Styling tombol
        >
          <FaFolderPlus /> {/* Ikon untuk tombol */}
        </button>
      </div>
      <ul>
        {" "}
        {/* Daftar untuk menampilkan playlist */}
        {playlists.map(
          (
            playlist // Mengiterasi setiap playlist
          ) => (
            <li
              key={playlist.id} // Menggunakan id sebagai key
              className="bg-gray-700 text-white rounded p-2 mb-2" // Styling untuk setiap item playlist
            >
              {playlist.title} {/* Menampilkan judul playlist */}
            </li>
          )
        )}
      </ul>
    </div>
  );
};

export default PlaylistsPage; // Mengekspor komponen untuk digunakan di tempat lain
