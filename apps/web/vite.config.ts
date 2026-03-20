import {ConfigEnv, defineConfig, loadEnv} from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({mode}: ConfigEnv) => {
    const env: Record<string, string> = loadEnv(mode, process.cwd(), '')

    return {
        plugins: [
            react(),
            tailwindcss()
        ],
        server: {
            proxy: {
                "/api": {
                    target: env.VITE_API_URL,
                    changeOrigin: true,
                    secure: false,
                    rewrite: (path) => path.replace(/^\/api/, ""),
                },
            },
        },
    }
});
