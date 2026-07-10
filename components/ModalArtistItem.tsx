"use client";

import useLoadArtistImage from "@/hooks/useLoadArtistImage";
import { Artists } from "@/types";
import Image from "next/image";

interface ModalArtistItemProps {
  data: Artists;
  onClick: (id: string) => void;
  selected: boolean;
  className?: string;
}

const ModalArtistItem: React.FC<ModalArtistItemProps> = ({
  data,
  onClick,
  selected,
  className = "",
}) => {
  const imagePath = useLoadArtistImage(data);

  return (
    <div
      onClick={() => onClick(data.id)}
      className={`flex flex-col items-center justify-center border-2 p-4 gap-2 cursor-pointer rounded-md
        ${selected ? "border-emerald-500" : "border-emerald-100"} ${className} min-h-[120px]`}
    >
      {/* Gambar */}
      <div className="w-24 h-24 flex items-center justify-center bg-neutral-400 rounded-md relative overflow-hidden">
        {imagePath ? (
          <Image src={imagePath} alt={data.author || "artist"} fill className="object-cover" />
        ) : (
          <div className="w-full h-full bg-neutral-300 flex items-center justify-center">
            No Image
          </div>
        )}
      </div>

      {/* Nama dan deskripsi */}
      <p className="text-center text-base font-semibold text-neutral-700">
        {data.author}
      </p>
      <p className="text-sm text-neutral-500 truncate text-center">
        {data.description}
      </p>
    </div>
  );
};

export default ModalArtistItem;
