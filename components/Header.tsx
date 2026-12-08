
"use client";

import { twMerge } from "tailwind-merge";

interface HeaderProps {
  children: React.ReactNode;
  className?: string;
}

const Header: React.FC<HeaderProps> = ({ children, className }) => {
  return (
    <div
      className={twMerge(
        "h-fit bg-black p-6",
        className
      )}
    >
      {children}
    </div>
  );
};

export default Header;
