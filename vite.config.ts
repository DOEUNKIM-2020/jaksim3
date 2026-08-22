import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ command }) => ({
  // GitHub Pages는 https://<계정>.github.io/jaksim3/ 하위 경로로 서빙되어 base가 필요.
  // 로컬 dev 서버는 계속 루트(/)로 띄워야 지금까지 쓰던 localhost:5175 링크가 안 깨짐.
  base: command === "build" ? "/jaksim3/" : "/",
  plugins: [react()],
  server: { port: 5175 },
}));
