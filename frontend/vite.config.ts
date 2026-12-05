import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: { outDir: "dist-rebuilt", chunkSizeWarningLimit: 4000 },
  server: { port: 5173, host: true },
});
