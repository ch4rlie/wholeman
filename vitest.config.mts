import { configDefaults, defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [react(), tsconfigPaths()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./test/setup.ts"],
    // Skill packs under .claude/skills ship example test files as
    // documentation; they are not this repo's tests and do not resolve here.
    exclude: [...configDefaults.exclude, ".claude/**"],
  },
});
