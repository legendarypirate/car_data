import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  turbopack: {
    root: path.join(__dirname),
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
      {
        protocol: "https",
        hostname: "carapi.teensclub.mn",
      },
      {
        protocol: "https",
        hostname: "*.teensclub.mn",
      },
      {
        protocol: "https",
        hostname: "www.pickles.com.au",
      },
      {
        protocol: "https",
        hostname: "**.pickles.com.au",
      },
      {
        protocol: "https",
        hostname: "images.pickles.com.au",
      },
      {
        protocol: "https",
        hostname: "api.auscars.mn",
      },
      {
        protocol: "https",
        hostname: "auscars.mn",
      },
    ],
  },
};

export default nextConfig;
