"use client";

import { useRouter } from "next/navigation";
import { FaChevronCircleLeft, FaChevronCircleRight } from "react-icons/fa";
import { twMerge } from "tailwind-merge";

interface HeaderProps {
  children: React.ReactNode;
  className?: string;
}

const Header: React.FC<HeaderProps> = ({ children, className }) => {
  const router = useRouter();
  return (
    <div
      className={twMerge(
        `
            h-fit 
            bg-gradient-to-b
            bg-black
            Xto-emerald-200
            p-6
            `,
        className
      )}
    >
      <div className="w-full mb-4 flex items-center  justify-between">
        <div className="hidden md:flex gap-x-2 items-center">
          <button
            className="rounded-full bg-black"
            onClick={() => router.back()}
          >
            <FaChevronCircleLeft className="text-white text-lg" size={20} />
          </button>

          <button
            className="rounded-full bg-black"
            onClick={() => router.forward()}
          >
            <FaChevronCircleRight className="text-white text-lg" size={20} />
          </button>
        </div>
      </div>
      {children}
    </div>
  );
};

export default Header;
