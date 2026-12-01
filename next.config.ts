import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async rewrites() {
    return [
      {
        source: "/boutique",
        destination: "/products",
      },
      {
        source: "/pc-builder",
        destination: "/configurateur",
      },
      {
        source: "/suivi",
        destination: "/track",
      },
      {
        source: "/suivi-commande",
        destination: "/track",
      },
    ];
  },
};

export default nextConfig;
