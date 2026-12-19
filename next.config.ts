import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Sous Windows, le chargeur CSS peut perdre sa connexion locale au processus Node.
  experimental: process.platform === "win32" ? { turbopackPluginRuntimeStrategy: "workerThreads" } : {},
  async redirects() {
    // Le lien historique du Hero ouvre la galerie de l’accueil.
    return [{ source: "/realisations", destination: "/#realisations", permanent: false }];
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
        port: "",
        pathname: "/storage/v1/object/public/realisations/**",
        search: "",
      },
    ],
  },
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
