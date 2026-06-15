import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import dns from "dns";
import path from "path";

dns.setDefaultResultOrder("ipv4first");

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, path.resolve(__dirname, ".."), "");
  const serverPort = env.SERVER_PORT || 3002;
  const clientPort = parseInt(env.CLIENT_PORT || "5173", 10);

  return {
    plugins: [react()],
    server: {
      port: clientPort,
      proxy: {
        "/api": {
          target: `http://127.0.0.1:${serverPort}`,
          changeOrigin: true,
        },
      },
    },
  };
});
