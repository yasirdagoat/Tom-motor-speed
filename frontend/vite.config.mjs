import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  envPrefix: 'REACT_APP_',
  preview: { host: '127.0.0.1', port: 3011, strictPort: true },
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  environments: { ssr: { build: { copyPublicDir: false } } },
  build: { outDir: 'build' },
});
