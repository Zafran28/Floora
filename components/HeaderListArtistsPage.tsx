"use client";

import { useRouter } from "next/navigation";
import { twMerge } from "tailwind-merge";

interface HeaderListArtistsPageProps {
  children: React.ReactNode;
  className?: string;
}

const HeaderListArtistsPage: React.FC<HeaderListArtistsPageProps> = ({
  children,
  className,
}) => {
  const router = useRouter();
  return (
    <div
      className={twMerge(
        `
            h-fit 
            bg-gradient-to-b
            from-amber-700
            Xto-emerald-200
            p-6
            `,
        className
      )}
    >
      <div className="w-full mb-4 flex items-center  justify-between">
        <div className="hidden md:flex gap-x-2 items-center"></div>
      </div>
      {children}
    </div>
  );
};

export default HeaderListArtistsPage;
