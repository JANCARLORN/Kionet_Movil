import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react-swc";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const proxyTarget =
    env.VITE_PROXY_TARGET || "http://127.0.0.1:8000";

  return {
    base: "/Kionet-movil/",
    plugins: [react()],
    server: {
      proxy: {
        "/kionet": {
          target: proxyTarget,
          changeOrigin: true,
          secure: proxyTarget.startsWith("https://"),
        },
      },
    },
  };
});
