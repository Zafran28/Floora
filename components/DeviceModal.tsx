"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSupabaseClient, useSession } from "@supabase/auth-helpers-react";
import { CheckCircle2, Smartphone } from "lucide-react";
import { useRegisterDevice } from "@/hooks/useRegisterDevice";

interface DBDevice {
  id: string;
  user_id: string;
  type: string | null;
  vendor: string | null;
  model: string | null;
  os: string | null;
  browser: string | null;
  last_seen: string;
}

interface DeviceModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const DeviceModal: React.FC<DeviceModalProps> = ({ isOpen, onClose }) => {
  const supabase = useSupabaseClient();
  const session = useSession();
  const [devices, setDevices] = useState<DBDevice[]>([]);
  const [currentDeviceId, setCurrentDeviceId] = useState<string | null>(null);

  // Hook otomatis register/update device
  useRegisterDevice();

  // Fetch semua devices user
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const fetchDevices = async () => {
    if (!session?.user) return;
    const userId = session.user.id;

    const { data, error } = await supabase
      .from("devices")
      .select("*")
      .eq("user_id", userId)
      .order("last_seen", { ascending: false });

    if (error) {
      console.error("❌ Error fetch devices:", error.message);
      return;
    }

    setDevices(data || []);
    const deviceKey = `device_id_${userId}`;
    setCurrentDeviceId(window.localStorage.getItem(deviceKey));
  };

  useEffect(() => {
    if (!session?.user) return;

    fetchDevices();

    const userId = session.user.id;
    const channel = supabase
      .channel("realtime:devices")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "devices", filter: `user_id=eq.${userId}` },
        fetchDevices
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchDevices, session, supabase]);

  const handleSelectDevice = async (d: DBDevice) => {
    if (!session?.user) return;

    const userId = session.user.id;

    await supabase
      .from("devices")
      .update({ last_seen: new Date().toISOString() })
      .eq("id", d.id);

    await supabase.from("active_device").upsert({
      device_id: d.id,
      user_id: userId,
      updated_at: new Date().toISOString(),
    });

    alert(`✅ Connected to ${d.vendor ?? ""} ${d.model ?? ""}`);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50">
          <motion.div
            className="absolute inset-0 bg-black/50"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />

          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 120, damping: 20 }}
            className="absolute bottom-0 left-0 right-0 bg-neutral-900 w-full rounded-t-2xl p-6 h-[70%] overflow-y-auto"
          >
            <div className="flex justify-between items-center border-b border-neutral-700 pb-3 mb-4">
              <h2 className="text-white text-lg font-semibold">My Devices</h2>
              <button onClick={onClose} className="text-neutral-400 hover:text-white text-sm">
                Close
              </button>
            </div>

            <div className="mt-6 space-y-2">
              {devices.length > 0 ? (
                devices.map((d) => (
                  <div
                    key={d.id}
                    onClick={() => handleSelectDevice(d)}
                    className={`flex items-center justify-between p-3 rounded-lg hover:bg-neutral-800 cursor-pointer ${
                      d.id === currentDeviceId ? "border border-green-500" : ""
                    }`}
                  >
                    <div className="flex flex-col">
                      <span className="text-white text-sm font-medium flex items-center gap-2">
                        <Smartphone size={14} />
                        {d.vendor ?? "Unknown"} {d.model ?? ""}
                      </span>
                      <span className="text-neutral-400 text-xs">
                        {d.type ?? "Unknown"} • {d.os ?? "Unknown OS"} • {d.browser ?? "Unknown Browser"}
                        <br />
                        Last seen: {new Date(d.last_seen).toLocaleString()}
                      </span>
                    </div>

                    {d.id === currentDeviceId ? (
                      <div className="flex items-center gap-1 text-green-400 text-xs font-semibold">
                        <CheckCircle2 size={16} />
                        This Device
                      </div>
                    ) : (
                      <div className="text-neutral-400 text-xs">Tap to use</div>
                    )}
                  </div>
                ))
              ) : (
                <p className="text-neutral-400 text-sm mt-4">Belum ada device terhubung.</p>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default DeviceModal;
