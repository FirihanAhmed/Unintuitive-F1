import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    { // every supported browser reads woff2, so drop KaTeX's older font formats
      name: 'woff2-only', enforce: 'pre',
      transform: (code, id) => id.includes('katex.min.css') ? code.replace(/,url\([^)]*\.(woff|ttf)\) format\("[a-z]+"\)/g, '') : undefined,
    },
    // `vite build --mode single` makes one self-contained HTML file.
    ...(mode === 'single' ? [viteSingleFile()] : []),
    {
      // Serves the optional explanation route during `npm run dev`.
      name: 'explain-route',
      async configureServer(server) {
        const { explain } = await import('./server/explain.mjs' as string);
        const env = { ...process.env, ...loadEnv(mode, process.cwd(), 'COHERE') };
        server.middlewares.use('/api/explain', (req, res) => explain(req, res, env));
      },
    },
  ],
  build: { outDir: mode === 'single' ? 'dist-single' : 'dist', chunkSizeWarningLimit: 1500, assetsInlineLimit: mode === 'single' ? 1e8 : 4096 },
}));
