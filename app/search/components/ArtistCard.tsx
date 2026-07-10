"use client";

import { Artists } from "@/types"; // Tipe data artis
import Image from "next/image"; // Next.js Image
import useLoadArtistImage from "@/hooks/useLoadArtistImage"; // Hook untuk memuat gambar artis
import { twMerge } from "tailwind-merge"; // Untuk menggabungkan class Tailwind
import { useRouter } from "next/navigation"; // Hook navigasi

interface ArtistCardProps {
  artist: Artists; // Data artis
  className?: string; // Class tambahan opsional
}

const ArtistCard: React.FC<ArtistCardProps> = ({ artist, className }) => {
  const imagePath = useLoadArtistImage(artist) || "/img/default-artist.png"; // Path gambar
  const router = useRouter();

  // Fungsi klik: navigasi ke halaman artis
  const handleClick = () => {
    router.push(`/listartists?id=${artist.id}`);
  };

  return (
    <div
      onClick={handleClick}
      className={twMerge(
        "bg-neutral-800 rounded-md p-4 cursor-pointer hover:bg-neutral-700 transition",
        className
      )}
    >
      {/* Gambar artis */}
      <div className="relative aspect-square w-full h-auto mb-4">
        <Image
          src={imagePath}
          alt={artist.author || "Unknown Artist"}
          fill
          className="object-cover rounded-md"
        />
      </div>

      {/* Nama artis */}
      <p className="text-white text-md font-semibold truncate">
        {artist.author || "Unknown Artist"}
      </p>

      {/* Deskripsi/artikel/artis info */}
      <p className="text-neutral-400 text-sm truncate">
        {artist.description || "No description available"}
      </p>
    </div>
  );
};

export default ArtistCard;
