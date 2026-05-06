import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],


server: {
    port: 5173,
    proxy: {
      // Proxy API → backend ASP.NET sur port 5000
      '/api': {
		target: 'https://localhost:7277',  // ← votre port réel

        //target: 'http://localhost:5152',
        // target: 'http://localhost:5000',
        changeOrigin: true,
		secure: false,                     // ← certificat dev auto-signé
      }
    }
  },
  resolve: {
    alias: { '@': '/src' }
  }

})
/*
proxy: {
  '/api': {
    target: 'https://localhost:7277',  // ← votre port réel
    changeOrigin: true,
    secure: false,                     // ← certificat dev auto-signé
  }
} */