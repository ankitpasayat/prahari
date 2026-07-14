/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// singlefile inlines the whole build into dist/index.html: the dashboard stays
// a self-contained, offline-openable document (the sovereign-hosting story).
export default defineConfig({
  plugins: [react(), viteSingleFile()],
  server: {
    proxy: { '/api': 'http://localhost:8000' },
  },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
  },
})
