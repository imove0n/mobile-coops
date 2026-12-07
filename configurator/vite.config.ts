import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Port 5175 so it can run beside the ErnteMAXX planner on 5174.
export default defineConfig({
  base: '/',
  plugins: [react(), tailwindcss()],
  server: { port: 5175 },
  build: { outDir: 'dist', sourcemap: false },
  test: {
    globals: true,
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
})
