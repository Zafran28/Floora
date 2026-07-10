"use client";

import { useRouter } from "next/navigation";
import { FaHeart, FaHome } from "react-icons/fa";
import { twMerge } from "tailwind-merge";
import Link from "next/link";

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
            from-purple-700 to-indigo-700 
            Xto-emerald-200
            p-6
            `,
        className
      )}
    >
      <div className="w-full mb-4 flex items-center justify-between">
        <div className="hidden md:flex gap-x-4 items-center">
          <Link href="/">
            <div className="rounded-md bg-black pr-8 flex items-center justify-center overflow-hidden gap-2 cursor-pointer">
              &nbsp; &nbsp;
              <FaHome size={40} />
              <h2 className="w-full truncate font-semibold text-neutral-300">
                &nbsp; &nbsp; Home
              </h2>
            </div>
          </Link>
        </div>
      </div>
      {children}
    </div>
  );
};

export default Header;
