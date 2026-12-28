import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [svelte()],
  // Relative addresses, since GitHub Pages serves the site under /confetti/.
  base: "./",
  build: {
    modulePreload: false,
    rollupOptions: {
      input: ["index.html", "src/v1.ts"],
      // Sites load v1.js by its address, so it keeps its name in every build.
      output: { entryFileNames: "[name].js" },
    },
  },
  test: { environment: "jsdom" },
});
