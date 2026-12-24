import { defineConfig } from 'vite';
// Relative addresses, so that the built site works from any folder of any host.
export default defineConfig({ base: './', worker: { format: 'es' }, build: { target: 'es2022', chunkSizeWarningLimit: 1200, assetsInlineLimit: 0 }, server: { watch: { ignored: ['**/shots/**', '**/e2e/**', '**/dist/**'] } } });
