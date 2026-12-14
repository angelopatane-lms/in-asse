import type { NextConfig } from "next";

// Il modulo pubblico può essere incorporato nelle pagine della piattaforma LMS;
// l'area riservata non può essere incorporata da nessun sito.
const FRAME_PUBBLICO = "frame-ancestors 'self' https://app.leonemasterschool.it https://*.leonemasterschool.it";

const nextConfig: NextConfig = {
  reactCompiler: true,
  async headers() {
    return [
      { source: "/:path*", headers: [
        { key: "Content-Security-Policy", value: FRAME_PUBBLICO },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "X-Content-Type-Options", value: "nosniff" },
      ] },
      { source: "/(admin|accesso)(.*)", headers: [{ key: "Content-Security-Policy", value: "frame-ancestors 'none'" }] },
    ];
  },
};

export default nextConfig;
