import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
    plugins: [react()],
    resolve: {
        alias: {
            "@repo/ui": path.resolve(process.cwd(), "../../packages/ui/src"),
            "@repo/utils": path.resolve(process.cwd(), "../../packages/utils/src"),
            "@repo/config": path.resolve(process.cwd(), "../../packages/config")
        }
    }
})
