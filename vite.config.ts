import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base relativa: o site funciona em qualquer pasta (GitHub Pages etc.)
export default defineConfig({ base: './', plugins: [react()] })
