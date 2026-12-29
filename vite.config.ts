import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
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
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
      // Copies the standalone Free4Talk Mushaf assets/ folder and icon.png verbatim
      // into dist/ so the built output can also be deployed directly as a Free4Talk
      // External App package without missing classic scripts or icons.
      {
        name: 'copy-mushaf-static-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const appAssets = path.resolve(__dirname, 'assets');
          const distAppAssets = path.resolve(distDir, 'assets');
          const iconSrc = path.resolve(__dirname, 'icon.png');
          const iconDist = path.resolve(distDir, 'icon.png');
          if (fs.existsSync(distDir) && fs.existsSync(appAssets)) {
            fs.cpSync(appAssets, distAppAssets, {recursive: true, force: true});
          }
          if (fs.existsSync(distDir) && fs.existsSync(iconSrc)) {
            fs.copyFileSync(iconSrc, iconDist);
          }
        },
      },
      // Serves root-level icon.png cleanly during local Vite dev preview.
      {
        name: 'serve-mushaf-icon',
        configureServer(server) {
          server.middlewares.use((req, res, next) => {
            if (req.url === '/icon.png') {
              const iconPath = path.resolve(__dirname, 'icon.png');
              if (fs.existsSync(iconPath)) {
                res.setHeader('Content-Type', 'image/png');
                fs.createReadStream(iconPath).pipe(res);
                return;
              }
            }
            next();
          });
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
