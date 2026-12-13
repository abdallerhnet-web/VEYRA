import type { NextConfig } from "next";

const config: NextConfig = {
  // Room images are capped at 2 MB; leave headroom for the rest of the form.
  experimental: { serverActions: { bodySizeLimit: "3mb" } },
};

export default config;
