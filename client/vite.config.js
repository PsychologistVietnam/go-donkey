
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],

  server: {
    port: 5173,
    open: true,
    proxy: {
      "/api": {
        target: "http://localhost:3000",
        changeOrigin: true,
      },
      "/auth": {
        target: "http://localhost:3000",
        changeOrigin: true,
      },
      "/posts": {
        target: "http://localhost:3000",
        changeOrigin: true,
      },
      "/inquiries": {
        target: "http://localhost:3000",
        changeOrigin: true,
      },
      "/donations": {
        target: "http://localhost:3000",
        changeOrigin: true,
      },
    },
  },
});
