import type { NextConfig } from 'next';

const apiPorts = Number(process.env.API_PORT) || 3001;

const nextKonfigs: NextConfig = {
  images: {
    unoptimized: true,
  },
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `http://127.0.0.1:${apiPorts}/api/:path*`,
      },
    ];
  },
};

export default nextKonfigs;
