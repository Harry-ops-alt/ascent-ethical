import type { NextConfig } from "next";

// Prototype: plain rendering (no Cache Components) so mock data and the
// client-side role switcher behave simply. Revisit for the real back end.
const nextConfig: NextConfig = {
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
