"use client";

import { useSessionContext, useSupabaseClient } from "@supabase/auth-helpers-react";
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

  // ✅ hook ini akan cek sendiri apakah user sudah login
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
      title="Welcome Back"
      description="Authenticate yourself using the following providers"
      isOpen={isOpen}
      onChange={handleChange}
    >
      <Auth
        theme="dark"
        magicLink
        providers={["github"]}
        supabaseClient={supabaseClient}
        appearance={{
          theme: ThemeSupa,
          variables: {
            default: {
              colors: {
                brand: "rgb(64, 64, 64)",
                brandAccent: "rgb(34, 197, 94)",
              },
            },
          },
        }}
      />
    </Modal>
  );
};

export default AuthModal;
