import type { NextConfig } from "next";

// Plain files only: no server, no database, nothing to keep running.
const config: NextConfig = { output: "export", reactStrictMode: true };

export default config;
