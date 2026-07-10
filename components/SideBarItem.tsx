import { FC } from "react";
import { IconType } from "react-icons";
import Link from "next/link";
import { twMerge } from "tailwind-merge";

interface SidebarItemProps {
  icon: IconType;
  label: string;
  active?: boolean;
  href: string;
  isBottomNav?: boolean; // opsional, untuk styling bottom nav
}

const SidebarItem: FC<SidebarItemProps> = ({
  icon: Icon,
  label,
  active,
  href,
  isBottomNav = false,
}) => {
  return (
    <Link
      href={href}
      className={twMerge(
        `flex items-center cursor-pointer gap-x-3 transition
         hover:text-white`,
        isBottomNav
          ? "flex-col text-xs text-neutral-400 py-2"
          : "flex-row text-sm text-neutral-400 py-1",
        active && "text-white"
      )}
    >
      <Icon size={isBottomNav ? 20 : 18} />
      <span className={twMerge(isBottomNav ? "mt-1" : "truncate w-full")}>
        {label}
      </span>
    </Link>
  );
};

export default SidebarItem;
