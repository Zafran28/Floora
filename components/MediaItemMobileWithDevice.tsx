"use client";

import React, { useState } from "react";
import { FaMobileAlt } from "react-icons/fa";
import DeviceModal from "./DeviceModal";

const MediaItemMobileWithDevice: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="flex items-center gap-4">
      <div
        onClick={() => setIsModalOpen(true)}
        className="h-12 w-12 flex items-center justify-center rounded-full bg-neutral-800 cursor-pointer hover:bg-neutral-700"
      >
        <FaMobileAlt className="text-white" size={22} />
      </div>

      <DeviceModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
};

export default MediaItemMobileWithDevice;
