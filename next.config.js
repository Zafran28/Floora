/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  images: {
    remotePatterns: [
      // GitHub avatar
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com",
      },

      // Supabase Storage (FIXED PROJECT URL)
      {
        protocol: "https",
        hostname: "vzkurwmhhacgfpbxaatk.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },

      // MinIO lokal (127.0.0.1)
      {
        protocol: "http",
        hostname: "127.0.0.1",
        port: "9000",
        pathname: "/images/**",
      },

      // MinIO localhost
      {
        protocol: "http",
        hostname: "localhost",
        port: "9000",
        pathname: "/images/**",
      },

      // MinIO LAN
      {
        protocol: "http",
        hostname: "192.168.1.9",
        port: "9000",
        pathname: "/images/**",
      },

      // Cloudflare tunnel
      {
        protocol: "https",
        hostname: "mouth-refine-organize-small.trycloudflare.com",
        pathname: "/images/**",
      },

      // UI Avatars
      {
        protocol: "https",
        hostname: "ui-avatars.com",
      },
    ],
  },
};

module.exports = nextConfig;