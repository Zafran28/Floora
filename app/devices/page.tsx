"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/libs/supabaseClient";

interface Device {
  id: string;
  name: string;
  type: string;
  last_seen: string;
}

export default function DeviceList() {
  const [devices, setDevices] = useState<Device[]>([]);

  useEffect(() => {
    // 1. fetch awal
    const fetchDevices = async () => {
      const { data } = await supabase.from("devices").select("*");
      if (data) setDevices(data);
    };
    fetchDevices();

    // 2. subscribe realtime
    const channel = supabase
      .channel("realtime:devices")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "devices" },
        () => {
          fetchDevices();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return (
    <div className="p-4 bg-neutral-900 text-white rounded-lg">
      <h2 className="font-semibold mb-2">Available Devices</h2>
      {devices.map((d) => (
        <div key={d.id} className="p-2 hover:bg-neutral-800 rounded">
          {d.name} ({d.type})
        </div>
      ))}
    </div>
  );
}
