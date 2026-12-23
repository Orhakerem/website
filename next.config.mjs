import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';

const imageConfig = JSON.parse(
  readFileSync(new URL('./src/lib/image-config.json', import.meta.url), 'utf8'),
);

// The old optimizer addresses (/_next/image?url=…&w=…&q=…) of pages left open at go-live and of
// pictures indexed by search engines: our own pictures only (a path, never a host), answered by the
// static copies. Any quality gets the default copy; a width the old pages never asked for, a 404.
const EXTENSIONS = imageConfig.extensions.flatMap((ext) => [ext, ext.toUpperCase()]).join('|');
const OLD_PICTURE_URL = `/(?<file>(?!/|_img/)[\\w./ -]+\\.(?:${EXTENSIONS}))`;
const OLD_PICTURE_REWRITES = [
  [`(?<w>${[...imageConfig.imageSizes, ...imageConfig.deviceSizes].join('|')})`, ':w'],
  ['(?:16|32|48)', '64'],
].map(([width, built]) => ({
  source: '/_next/image',
  has: [
    { type: 'query', key: 'url', value: OLD_PICTURE_URL },
    { type: 'query', key: 'w', value: width },
  ],
  destination: `/_img/:file-${built}.webp`,
}));

// Empty stand-in used to strip Next.js's unconditional client polyfill bundle.
const emptyModulePath = fileURLToPath(
  new URL('./scripts/empty-module.js', import.meta.url),
);

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Enable strict mode for better development experience
  reactStrictMode: true,
  
  // Images are resized ahead of time (scripts/build-images.mjs): with a custom
  // loader the host transforms nothing. /_next/image: see OLD_PICTURE_REWRITES.
  images: {
    loader: 'custom',
    loaderFile: './src/lib/image-loader.ts',
    deviceSizes: imageConfig.deviceSizes,
    imageSizes: imageConfig.imageSizes,
  },

  // Configure experimental features for better performance
  experimental: {
    // Enable optimized package imports
    optimizePackageImports: ['lucide-react', 'react-hot-toast'],
    // Keep the PDF renderer out of the webpack server bundle: it relies on
    // dynamic requires and reads font files from disk (public/fonts), neither
    // of which survive bundling. Next traces it into the standalone artifact.
    serverComponentsExternalPackages: ['@react-pdf/renderer'],
  },

  // Configure TypeScript for build
  typescript: {
    // Don't fail build on TypeScript errors in development
    ignoreBuildErrors: false,
  },

  // Configure ESLint for build
  eslint: {
    // Don't fail build on ESLint errors in development
    ignoreDuringBuilds: false,
  },

  async redirects() {
    return [
      {
        source: '/concierge-services',
        destination: '/services',
        permanent: true,
      },
      // English is the default locale and lives on unprefixed URLs; /en/*
      // would be duplicate content, so it permanently redirects to /*.
      {
        source: '/en',
        destination: '/',
        permanent: true,
      },
      {
        source: '/en/:path*',
        destination: '/:path*',
        permanent: true,
      },
      {
        source: '/:path*',
        has: [
          {
            type: 'host',
            value: 'orhakerem.com',
          },
        ],
        destination: 'https://www.orhakerem.com/:path*',
        permanent: true,
      },
    ];
  },

  // Map unprefixed (English) URLs onto the /en segment of the [locale] route
  // tree. Explicit per-route list on purpose: deterministic, and filesystem
  // matches (/api/*, public assets, sitemap.xml, robots.txt) stay untouched
  // because array-form rewrites run after the filesystem check.
  async rewrites() {
    const englishRoutes = [
      '/properties',
      '/properties/:id',
      '/about',
      '/services',
      '/events',
      '/blog',
      '/blog/:slug',
      '/faq',
      '/reservation',
      '/contact',
      '/terms',
      '/privacy',
      '/cancellation',
      '/data-deletion',
      '/cookies',
      '/admin',
      '/admin/:path*',
    ];
    return {
      // Before the filesystem, or the .webp file would be served first: browsers
      // that accept AVIF get the twin of the same name. No function involved.
      beforeFiles: [
        // Before the AVIF rule, which then applies to them too.
        ...OLD_PICTURE_REWRITES,
        {
          source: '/_img/:path(.*)\\.webp',
          has: [{ type: 'header', key: 'accept', value: '.*image/avif.*' }],
          destination: '/_img/:path.avif',
        },
        // Not with the others: on Vercel an in-app navigation asks for `/index.rsc` once past the
        // files, and a rule placed there answers it with HTML (full page load of the home).
        { source: '/', destination: '/en' },
      ],
      afterFiles: englishRoutes.map(route => ({
        source: route,
        destination: `/en${route}`,
      })),
    };
  },

  // Configure headers for better performance
  async headers() {
    return [
      {
        // 31 days, as the optimizer did. A replaced photo needs a new file name.
        source: '/_img/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=2678400' },
          // The same .webp address answers in AVIF or WebP.
          { key: 'Vary', value: 'Accept' },
        ],
      },
      { source: '/_next/image', headers: [{ key: 'Vary', value: 'Accept' }] },
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin',
          },
        ],
      },
      {
        // 3D tour of the studio: file names carry a content hash.
        source: '/studio/3d/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        // File names are stable across re-encodes, so no `immutable`.
        source: '/videos/events/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=86400, stale-while-revalidate=604800',
          },
        ],
      },
    ];
  },

  // Configure output for Vercel deployment
  output: 'standalone',

  // Vercel-specific optimizations
  poweredByHeader: false,
  compress: true,

  // Webpack configuration to resolve dependency issues
  webpack: (config, { isServer, webpack }) => {
    // Fix for native dependencies on client side
    if (!isServer) {
      // Strip Next.js's unconditional client polyfill bundle (polyfill-module),
      // which Next requires into the client runtime for every browser. It
      // polyfills Array.prototype.at/flat/flatMap, Object.fromEntries/hasOwn and
      // String.prototype.trimStart/trimEnd — all natively supported by our
      // browserslist target — so shipping it is dead weight that PageSpeed flags
      // as unnecessary "legacy JavaScript". It is required via a relative path
      // inside Next, so resolve.alias can't catch it; replace the module instead.
      config.plugins.push(
        new webpack.NormalModuleReplacementPlugin(
          /[\\/]polyfills[\\/]polyfill-module(\.js)?$/,
          emptyModulePath,
        ),
      );
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false,
        crypto: false,
        stream: false,
        url: false,
        zlib: false,
        http: false,
        https: false,
        assert: false,
        os: false,
        path: false,
        'tunnel-agent': false,
      };
    }

    // Only externalize canvas as it's not handled by serverExternalPackages
    config.externals = config.externals || [];
    config.externals.push({
      'canvas': 'commonjs canvas',
    });

    return config;
  },
};

export default nextConfig;
