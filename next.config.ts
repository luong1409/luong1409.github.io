import type { NextConfig } from "next";

const config: NextConfig = {
  output: "export", // GitHub Pages serves files only
  trailingSlash: true, // writes /about/index.html, which any static server can find
};
export default config;
