"use client";

import React from "react";
import Image from "next/image";

type UserAvatarProps = {
  email: string;
  avatarUrl?: string | null;
  size?: number; // default: 40px
};

const getInitial = (email: string) => {
  if (!email) return "?";
  return email.charAt(0).toUpperCase();
};

const getRandomColor = (email: string) => {
  // Warna acak berdasarkan hash email supaya konsisten
  const colors = ["#FF5733", "#33A1FF", "#4CAF50", "#FFC107", "#9C27B0", "#E91E63"];
  let hash = 0;
  for (let i = 0; i < email.length; i++) {
    hash = email.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
};

export default function UserAvatar({ email, avatarUrl, size = 40 }: UserAvatarProps) {
  const initial = getInitial(email);
  const bgColor = getRandomColor(email);

  if (avatarUrl) {
    return (
      <Image
        src={avatarUrl}
        alt="User Avatar"
        width={size}
        height={size}
        className="rounded-full object-cover"
      />
    );
  }

  return (
    <div
      style={{
        width: size,
        height: size,
        backgroundColor: bgColor,
        borderRadius: "50%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontWeight: "bold",
        fontSize: size / 2,
        color: "white",
      }}
    >
      {initial}
    </div>
  );
}
