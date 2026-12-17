import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, loadEnv } from 'vite';
import { assertSafeViteEnv, parseDevPort } from './src/config/envGuard.ts';

const ROOT_DIR = import.meta.dirname;

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  // Security guard: fail fast if any secret-like VITE_* key or credential prefix is present
  assertSafeViteEnv({ ...process.env, ...env });

  const isDev = mode === 'development';
  const isStaging = mode === 'staging';
  const devPort = parseDevPort(env.APP_DEV_PORT ?? process.env.APP_DEV_PORT, 3000);

  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(ROOT_DIR, 'dist');
          const srcAssets = path.resolve(ROOT_DIR, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, { recursive: true, force: true });
          }
        },
      },
    ],
    define: {
      __APP_BUILD_MODE__: JSON.stringify(mode),
    },
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(ROOT_DIR, 'src'),
        '@config': path.resolve(ROOT_DIR, 'src/config'),
        '@data': path.resolve(ROOT_DIR, 'src/data'),
        '@utils': path.resolve(ROOT_DIR, 'src/utils'),
        '@assets': path.resolve(ROOT_DIR, 'src/assets'),
        '@styles': path.resolve(ROOT_DIR, 'src/styles'),
      },
    },
    build: {
      outDir: 'dist',
      emptyOutDir: true,
      sourcemap: isDev ? true : isStaging ? 'hidden' : false,
      minify: isDev ? false : 'oxc',
      assetsInlineLimit: 4096,
      chunkSizeWarningLimit: 500,
      reportCompressedSize: true,
      rollupOptions: {
        output: {
          entryFileNames: 'assets/js/[name]-[hash].js',
          chunkFileNames: 'assets/js/[name]-[hash].js',
          assetFileNames: 'assets/[ext]/[name]-[hash].[ext]',
          manualChunks(id: string) {
            const normalized = id.replace(/\\/g, '/');
            if (
              normalized.includes('node_modules/react/') ||
              normalized.includes('node_modules/react-dom/')
            ) {
              return 'vendor-react';
            }
            if (normalized.includes('node_modules/lucide-react/')) {
              return 'vendor-icons';
            }
            if (normalized.includes('/src/data/')) {
              return 'catalog-engine';
            }
            return undefined;
          },
        },
      },
    },
    server: {
      port: devPort,
      host: '0.0.0.0',
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
