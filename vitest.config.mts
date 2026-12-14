import { defineConfig } from "vitest/config";

// Lets tests use the "@/..." import paths from tsconfig.json.
export default defineConfig({
  resolve: { tsconfigPaths: true },
});
