import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'three-core',
              test: /node_modules[\\/]three[\\/]/,
              maxSize: 400 * 1024,
              priority: 10,
            },
            {
              name: 'three-fiber',
              test: /node_modules[\\/](?:@react-three[\\/]fiber|react-reconciler|zustand|suspend-react|react-use-measure|its-fine)[\\/]/,
              maxSize: 400 * 1024,
              priority: 5,
            },
          ],
        },
      },
    },
  },
})
