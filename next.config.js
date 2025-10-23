/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone', // ❌ remove 'export'
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'firebasestorage.googleapis.com',
      },
    ],
  },
};

export default nextConfig;
