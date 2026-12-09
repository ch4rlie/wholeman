import createMDX from "@next/mdx";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // MDX files are imported as data by the content registry, never routed
  // directly, so pageExtensions is deliberately left alone.
};

const withMDX = createMDX({});

export default withMDX(nextConfig);
