import { defineConfig } from 'vite'
import path from "path"
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
    plugins: [react()],
    base: '/',
    resolve: {
        alias: {
            "@repo/ui": path.resolve(process.cwd(), "../../packages/ui/src"),
            "@repo/utils": path.resolve(process.cwd(), "../../packages/utils/src"),
            "@repo/config": path.resolve(process.cwd(), "../../packages/config")
        }
    },
    server: {
        port: 5000,
    }
})
