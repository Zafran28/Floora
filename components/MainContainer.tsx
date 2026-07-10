// app/components/MainContainer.tsx
"use client";

import React, { useMemo, ReactNode, useState, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { twMerge } from "tailwind-merge";
import Image from "next/image";
import Link from "next/link";

import { FaHeart, FaHome, FaSearch, FaUser, FaFilm, FaPlus, FaUsers } from "react-icons/fa";
import { BsMusicNoteList } from "react-icons/bs";
import { IoIosPersonAdd } from "react-icons/io";
import { TbMusicPlus } from "react-icons/tb";
import { GiImperialCrown } from "react-icons/gi";
import { MdLibraryMusic } from "react-icons/md";

import { Box } from "@/components/Box";
import SideBarItem from "./SideBarItem";
import RightBar from "./RightBar";
import Button from "./Button";
import MovieModal from "@/components/MovieModal";
import LyricsModal from "@/components/LyricsModal";

import useAuthModal from "@/hooks/useAuthModal";
import useArtistModal from "@/hooks/useArtistModal";
import useSongModal from "@/hooks/useSongModal";
import useMovieModal from "@/hooks/useMovieModal";
import useLyricModal from "@/hooks/useLyricModal";
import usePlayer from "@/hooks/usePlayer";
import useLabel from "@/hooks/useLabel"; // ganti useAdmin jadi useLabel

import { useSupabaseClient } from "@supabase/auth-helpers-react";
import { useUser } from "@/hooks/useUser";

interface MainContainerProps {
  children: ReactNode;
}

const MainContainer: React.FC<MainContainerProps> = ({ children }) => {
  const pathName = usePathname();
  const authModal = useAuthModal();
  const artistModal = useArtistModal();
  const songModal = useSongModal();
  const movieModal = useMovieModal();
  const lyricModal = useLyricModal();
  const supabaseClient = useSupabaseClient();
  const { user } = useUser();
  const router = useRouter();
  const player = usePlayer();

  const [openMenu, setOpenMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const [dbUser, setDbUser] = useState<any>(null);

  // 🔥 pakai useLabel
  const { isLabel, loading: labelLoading } = useLabel();

  // Close dropdown if clicked outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpenMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Ambil data user dari DB
  useEffect(() => {
    const fetchDbUser = async () => {
      if (!user) return;
      const { data, error } = await supabaseClient
        .from("users")
        .select("*")
        .eq("id", user.id)
        .single();

      if (error) console.error("Error fetching dbUser:", error.message);
      else setDbUser(data);
    };
    fetchDbUser();
  }, [user, supabaseClient]);

  const handleLogout = async () => {
    const { error } = await supabaseClient.auth.signOut();
    router.refresh();
    if (error) console.error(error);
  };

  const routes = useMemo(
    () => [
      { icon: FaHome, label: "Home", active: pathName === "/", href: "/" },
      { icon: FaSearch, label: "Search", active: pathName === "/search", href: "/search" },
      { icon: FaHeart, label: "Favorites", active: pathName === "/favorites", href: "/favorites" },
      { icon: FaFilm, label: "Video", active: pathName === "/video", href: "/video" },
    ],
    [pathName]
  );

  return (
    <div className={twMerge("flex h-full bg-black/50", player.activeId && "h-[calc(100%-80px)]")}>
      {/* Sidebar Desktop */}
      <div className="hidden md:flex flex-col gap-y-2 bg-black h-full w-[150px] p-2">
        <Box>
          <div className="flex flex-col gap-y-4 px-5 py-4">
            {routes.map((item) => (
              <SideBarItem key={item.label} {...item} />
            ))}
          </div>
        </Box>
        <Box className="overflow-y-auto h-full flex items-center justify-center">
          <FaHeart size={24} className="text-red-500" />
        </Box>
      </div>

      {/* Main Content */}
      <main className="h-full flex-1 overflow-auto py-6">{children}</main>

      {/* Bottom Navigation Mobile */}
      <div className="fixed bottom-0 left-0 right-0 md:hidden bg-black border-t border-neutral-800 flex justify-around items-center h-16 px-4 z-50">
        {routes.map((item) => (
          <SideBarItem key={item.label} {...item} isBottomNav />
        ))}
      </div>

      {/* Right Bar */}
      <RightBar>
        <div ref={menuRef} className="relative">
          {user ? (
            <>
              <div
                className="w-12 h-12 rounded-full cursor-pointer overflow-hidden border border-neutral-700 hover:border-white transition"
                onClick={() => setOpenMenu((prev) => !prev)}
              >
                {dbUser?.avatar_url ? (
                  <Image
                    src={dbUser.avatar_url}
                    alt={dbUser.full_name || user.email || "User"}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-green-500 text-white font-bold text-lg">
                    {(dbUser?.full_name || user.email || "?").charAt(0).toUpperCase()}
                  </div>
                )}
              </div>

              {openMenu && (
                <div className="absolute right-0 mt-2 w-56 bg-neutral-900 rounded-lg shadow-lg border border-neutral-800 animate-fadeIn">
                  <div className="px-4 py-3 border-b border-neutral-800">
                    <h1 className="text-sm text-white truncate">{dbUser?.full_name || "No Name"}</h1>
                  </div>
                  <Link href="/profile" className="block px-4 py-2 hover:bg-neutral-800 text-neutral-300">
                    Profile
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 hover:bg-neutral-800 text-red-400"
                  >
                    Logout
                  </button>
                </div>
              )}
            </>
          ) : (
            <Button
              onClick={authModal.onOpen}
              className="w-12 h-12 rounded-full flex items-center justify-center border border-neutral-700 hover:border-white transition"
            >
              <FaUser size={20} className="text-black" />
            </Button>
          )}
        </div>

        {/* Navigation & Label Actions */}
        <Link
          href="/artists"
          className="w-12 h-12 flex items-center justify-center rounded-full border border-neutral-700 hover:border-white transition"
        >
          <FaUsers size={20} className="text-neutral-400" />
        </Link>

        <Link
          href="/songs"
          className="w-12 h-12 flex items-center justify-center rounded-full border border-neutral-700 hover:border-white transition"
        >
          <BsMusicNoteList size={20} className="text-neutral-400" />
        </Link>

      

        {/* Pro Upgrade */}
        <div className="flex flex-col items-center justify-center gap-y-2 mt-auto">
          <GiImperialCrown size={24} className="text-white" />
          <p className="text-neutral-400 text-lg">
            Go <span className="text-white">Pro</span>
          </p>
        </div>
      </RightBar>

      {/* Modals */}
      <MovieModal />
      <LyricsModal />
    </div>
  );
};

export default MainContainer;
