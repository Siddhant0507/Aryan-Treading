import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // The Projects pages used to live under /approvals.
  redirects: () =>
    ["/admin", "/app"].flatMap((area) => [
      { source: `${area}/approvals`, destination: `${area}/projects`, permanent: false },
      {
        source: `${area}/approvals/:path*`,
        destination: `${area}/projects/:path*`,
        permanent: false,
      },
    ]),
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
