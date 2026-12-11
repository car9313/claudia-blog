import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // El contenido markdown se lee con fs en runtime: hay que incluirlo en el
  // bundle trazado o el deploy serverless no lo encuentra.
  outputFileTracingIncludes: {
    "/**": ["./content/**/*.md"],
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;
