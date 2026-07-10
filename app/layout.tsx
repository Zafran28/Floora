import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import MinContainer from "@/components/MainContainer";
import SupabaseProvider from "@/providers/SupabaseProvider";
import UserProvider from "@/providers/UserProvider";
import ModalProvider from "@/providers/ModalProvider";
import ToasterProvider from "@/providers/ToastPorvider";
import Player from "@/components/Player";
import { AudioProvider } from "@/context/AudioContext";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: "Floora",
  description: "Music",
  icons: { icon: "/floora.jpg" },
};

interface RootLayoutProps {
  children: React.ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en">
      <body className={poppins.className}>
        <ToasterProvider />
        <SupabaseProvider>
          <UserProvider>
            <AudioProvider>
              <ModalProvider>
                <MinContainer>{children}</MinContainer>
                <Player />
              </ModalProvider>
            </AudioProvider>
          </UserProvider>
        </SupabaseProvider>
      </body>
    </html>
  );
}
