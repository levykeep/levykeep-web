import type { NextConfig } from "next";

const config: NextConfig = {
  output: "export",
  trailingSlash: true,
  // GitHub Pages serves the site from /<repository>.
  basePath: process.env.BASE_PATH ?? "",
  transpilePackages: ["@levykeep/sdk"],
};

export default config;
