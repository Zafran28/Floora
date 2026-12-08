
"use client";

import {
  useSessionContext,
  useSupabaseClient,
} from "@supabase/auth-helpers-react";

import { useRouter } from "next/navigation";
import useAuthModal from "@/hooks/useAuthModal";
import { useEffect } from "react";
import { Auth } from "@supabase/auth-ui-react";
import { ThemeSupa } from "@supabase/auth-ui-shared";
import Modal from "./Modal";
import { useRegisterDevice } from "@/hooks/useRegisterDevice";

const AuthModal = () => {
  const supabaseClient = useSupabaseClient();
  const router = useRouter();
  const { session } = useSessionContext();
  const { onClose, isOpen } = useAuthModal();

  useRegisterDevice();

  useEffect(() => {
    if (session) {
      router.refresh();
      onClose();
    }
  }, [session, router, onClose]);

  if (typeof window === "undefined" || !isOpen) return null;

  const handleChange = (open: boolean) => {
    if (!open) onClose();
  };

  return (
    <Modal
      title="Selamat Datang Kembali"
      description="Masuk ke akun Floora Music Anda dan nikmati musik favorit."
      isOpen={isOpen}
      onChange={handleChange}
    >
      <Auth
        theme="dark"
        magicLink
        providers={["google", "github"]}
        supabaseClient={supabaseClient}
        localization={{
          variables: {
            sign_in: {
              email_label: "Alamat email",
              password_label: "Kata sandi",
              button_label: "Masuk",
              loading_button_label: "Sedang masuk...",
              social_provider_text: "Masuk dengan {{provider}}",
              link_text: "Sudah punya akun? Masuk",
            },

            sign_up: {
              email_label: "Alamat email",
              password_label: "Buat kata sandi",
              button_label: "Daftar",
              loading_button_label: "Sedang mendaftar...",
              social_provider_text: "Daftar dengan {{provider}}",
              link_text: "Belum punya akun? Daftar",
            },

            forgotten_password: {
              email_label: "Alamat email",
              button_label: "Kirim instruksi pemulihan",
              loading_button_label: "Mengirim...",
              link_text: "Lupa kata sandi?",
              confirmation_text:
                "Silakan periksa email untuk petunjuk pemulihan kata sandi.",
            },

            magic_link: {
              email_input_label: "Alamat email",
              button_label: "Kirim tautan masuk",
              loading_button_label: "Mengirim tautan...",
              link_text: "Kirim tautan masuk melalui email",
              confirmation_text:
                "Tautan masuk telah dikirim. Silakan periksa email Anda.",
            },

            verify_otp: {
              email_input_label: "Alamat email",
              button_label: "Verifikasi",
              loading_button_label: "Memverifikasi...",
            },
          },
        }}
        appearance={{
          theme: ThemeSupa,
          variables: {
            default: {
              colors: {
                brand: "rgb(64, 64, 64)",
                brandAccent: "rgb(34, 197, 94)",
              },
              radii: {
                borderRadiusButton: "8px",
                inputBorderRadius: "8px",
              },
            },
          },
        }}
      />
    </Modal>
  );
};

export default AuthModal;
