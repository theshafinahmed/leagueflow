import { defineConfig, type Plugin } from "vite";
import path from "node:path";

/**
 * Lets the design system showcase live at the clean `/design` URL in dev,
 * instead of `/design.html`. Production hosting will need an equivalent
 * rewrite rule once we wire up deployment — not needed yet.
 */
function cleanUrls(): Plugin {
  return {
    name: "leagueflow-clean-urls",
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        if (req.url === "/design") {
          req.url = "/design.html";
        }
        next();
      });
    },
  };
}

export default defineConfig({
  // "/" for a normal root deployment (dev, InfinityFree). Set the
  // VITE_BASE_PATH env var at build time (e.g. "/leagueflow/") when this
  // build will be copied into a subfolder instead — see src/utils/base-path.ts
  // for how the router/API layer picks the same value up.
  base: process.env.VITE_BASE_PATH || "/",
  plugins: [cleanUrls()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
  server: {
    port: 5173,
    proxy: {
      // Forward API calls to the PHP backend during development.
      "/api": {
        target: "http://localhost:8010",
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, "index.html"),
        design: path.resolve(__dirname, "design.html"),
      },
    },
  },
});
