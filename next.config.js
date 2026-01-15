/** @type {import('next').NextConfig} */
const prod = process.env.NEXT_PUBLIC_API_BASE_PRODUCTION;
const dev = process.env.NEXT_PUBLIC_API_BASE_DEVELOPMENT;

const extractHostname = (url) => new URL(url).hostname;
const nextConfig = {

  reactStrictMode: true,
  swcMinify: true,
  webpack(config) {
    // Grab the existing rule that handles SVG imports
    const fileLoaderRule = config.module.rules.find((rule) =>
      rule.test?.test?.(".svg")
    );

    config.module.rules.push(
      // Reapply the existing rule, but only for svg imports ending in ?url
      {
        ...fileLoaderRule,
        test: /\.svg$/i,
        resourceQuery: /url/, // *.svg?url
      },
      // Convert all other *.svg imports to React components
      // {
      //   test: /\.svg$/i,
      //   issuer: fileLoaderRule.issuer,
      //   resourceQuery: { not: [...fileLoaderRule.resourceQuery.not, /url/] }, // exclude if *.svg?url
      //   use: ["@svgr/webpack"],
      // }
      {
        test: /\.svg$/i,
        // شيلنا issuer: fileLoaderRule.issuer واستبدلناها بـ regex بسيط
        issuer: /\.[jt]sx?$/,
        resourceQuery: { not: [/url/] },
        use: ["@svgr/webpack"],
      }
    );

    // Modify the file loader rule to ignore *.svg, since we have it handled now.
    fileLoaderRule.exclude = /\.svg$/i;

    return config;
  },
  // images: {
  //    domains: ['myres.me'],
  // },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: extractHostname(prod),
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: extractHostname(dev),
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;
