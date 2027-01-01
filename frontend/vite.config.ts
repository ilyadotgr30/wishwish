import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [tailwindcss()],
  build: {
    rollupOptions: {
      onwarn(warning, warn) {
        // This client-only bundle does not need React Server Component directives.
        if (warning.code === 'MODULE_LEVEL_DIRECTIVE' && warning.message.includes('use client'))
          return;
        warn(warning);
      },
      output: {
        manualChunks(id) {
          if (id.includes('/node_modules/framer-motion/') || id.includes('/node_modules/motion-'))
            return 'motion';
        },
      },
    },
  },
});
