/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverActions: true,
  },
  // Vercel에서 Python 함수 사용을 위한 설정
  rewrites: async () => {
    return [
      {
        source: '/api/python/:path*',
        destination: '/api/:path*',
      },
    ];
  },
};

module.exports = nextConfig;
