"use client";

import { useEffect } from "react";
import { useSupabaseClient, useSession } from "@supabase/auth-helpers-react";

export function useRegisterDevice() {
  const supabase = useSupabaseClient();
  const session = useSession();

  useEffect(() => {
    if (!session?.user) {
      console.log("⏭️ Skip register device: no user logged in");
      return;
    }

    const userId = session.user.id;

    // 🔹 key khusus per user
    const deviceKey = `device_id_${userId}`;
    let deviceId = window.localStorage.getItem(deviceKey);

    if (!deviceId) {
      deviceId = crypto.randomUUID();
      window.localStorage.setItem(deviceKey, deviceId);
    }

    // 🔹 ambil informasi device dari browser
    const userAgent = navigator.userAgent;

    let os = "Unknown OS";
    if (/Windows/i.test(userAgent)) os = "Windows";
    else if (/Mac/i.test(userAgent)) os = "MacOS";
    else if (/Linux/i.test(userAgent)) os = "Linux";
    else if (/Android/i.test(userAgent)) os = "Android";
    else if (/iPhone|iPad|iPod/i.test(userAgent)) os = "iOS";

    let browser = "Unknown Browser";
    if (/Edg/i.test(userAgent)) browser = "Edge";
    else if (/Chrome/i.test(userAgent)) browser = "Chrome";
    else if (/Safari/i.test(userAgent) && !/Chrome/i.test(userAgent))
      browser = "Safari";
    else if (/Firefox/i.test(userAgent)) browser = "Firefox";

    const deviceType = "browser";
    const vendor = navigator.vendor || "Unknown";
    const model = navigator.platform || "Generic";

    const registerOrUpdate = async () => {
      try {
        const { error } = await supabase.from("devices").upsert(
          {
            id: deviceId,
            user_id: userId,
            type: deviceType,
            vendor,
            model,
            os,
            browser,
            last_seen: new Date().toISOString(),
          },
          { onConflict: "id" }
        );

        if (error) {
          console.error("❌ Gagal register/update device:", error.message);
        } else {
          console.log("✅ Device registered/updated:", {
            id: deviceId,
            user_id: userId,
            os,
            browser,
          });
        }
      } catch (err) {
        console.error("❌ Unexpected error in useRegisterDevice:", err);
      }
    };

    registerOrUpdate();

    const interval = setInterval(registerOrUpdate, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [session, supabase]);
}
