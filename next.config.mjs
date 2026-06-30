/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "mkn-test.makkiyoon.com",
      },
    ],
  },
};

export default nextConfig;
