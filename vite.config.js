import { defineConfig } from 'vite'

// Rutas relativas: funciona en GitHub Pages y en cualquier dominio.
export default defineConfig({ base: './', build: { chunkSizeWarningLimit: 700 } })
