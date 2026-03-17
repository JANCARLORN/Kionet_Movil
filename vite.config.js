import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

export default defineConfig({
  base: '/Kionet-movil/',

  plugins: [react()],

  server: {
    proxy: {
      '/kionet': {
        target: 'https://mobiwork.creixer.mx',
        changeOrigin: true,
        secure: true, // tu dominio es https válido
      },
    },
  },
})
