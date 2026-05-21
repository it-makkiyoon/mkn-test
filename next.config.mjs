/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "mkn.makkiyoon.com",
      },
    ],
  },
};

export default nextConfig;
