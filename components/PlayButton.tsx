"use client";

import { FaPlay } from "react-icons/fa";

interface PlayButtonProps {
  onClick?: (e: React.MouseEvent<HTMLButtonElement, MouseEvent>) => void;
}

const PlayButton: React.FC<PlayButtonProps> = ({ onClick }) => {
  return (
    <button
      onClick={onClick}
      className="transition
                 opacity-0 rounded-full flex items-center justify-center
                 bg-green-500 p-3 w-10 h-10 drop-shadow-md
                 translate-y-1/4
                 group-hover:opacity-100 group-hover:translate-y-0
                 hover:scale-110"
    >
      <FaPlay className="text-black" size={16} />
    </button>
  );
};

export default PlayButton;
