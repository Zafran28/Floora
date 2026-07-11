/** @type {import('next').NextConfig} */

const nextConfig = {
  reactStrictMode: true,

  images: {
    // Signed URL MinIO langsung dipakai
    unoptimized: true,

    remotePatterns: [
      // GitHub avatar
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com",
      },

      // Supabase Storage
      {
        protocol: "https",
        hostname: "vzkurwmhhacgfpbxaatk.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },

      // Cloudflare Tunnel - MinIO
      {
        protocol: "https",
        hostname: "riding-tricks-techno-freelance.trycloudflare.com",
        pathname: "/**",
      },

      // UI Avatar generator
      {
        protocol: "https",
        hostname: "ui-avatars.com",
      },
    ],
  },

  experimental: {
    serverActions: {
      bodySizeLimit: "10mb",
    },
  },
};

module.exports = nextConfig;