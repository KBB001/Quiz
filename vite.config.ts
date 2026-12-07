import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    base: process.env.VITE_BASE_PATH || './',
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'inline-singlefile-html',
        apply: 'build',
        enforce: 'post',
        generateBundle(_options, bundle) {
          const htmlEntry = Object.values(bundle).find(
            (item) => item.type === 'asset' && item.fileName === 'index.html',
          );
          if (!htmlEntry || htmlEntry.type !== 'asset') return;

          let html =
            typeof htmlEntry.source === 'string'
              ? htmlEntry.source
              : Buffer.from(htmlEntry.source).toString('utf8');

          const cssTags: string[] = [];
          const jsScripts: string[] = [];

          for (const [fileName, item] of Object.entries(bundle)) {
            if (item.type === 'asset' && fileName.endsWith('.css')) {
              const cssText =
                typeof item.source === 'string'
                  ? item.source
                  : Buffer.from(item.source).toString('utf8');
              cssTags.push(`<style>${cssText.replace(/<\/style>/gi, '<\\/style>')}</style>`);
              delete bundle[fileName];
            } else if (item.type === 'chunk' && fileName.endsWith('.js')) {
              const safeJs = item.code.replace(/<\/script>/gi, '<\\/script>');
              jsScripts.push(`<script>${safeJs}</script>`);
              delete bundle[fileName];
            }
          }

          // Strip external stylesheet, modulepreload, and script references
          html = html.replace(/<link\b[^>]*rel=["']stylesheet["'][^>]*>\s*/gi, '');
          html = html.replace(/<link\b[^>]*rel=["']modulepreload["'][^>]*>\s*/gi, '');
          html = html.replace(/<script\b[^>]*\bsrc=["'][^"']+["'][^>]*><\/script>\s*/gi, '');

          if (cssTags.length > 0) {
            html = html.replace('</head>', () => `  ${cssTags.join('\n  ')}\n  </head>`);
          }
          if (jsScripts.length > 0) {
            html = html.replace('</body>', () => `  ${jsScripts.join('\n  ')}\n  </body>`);
          }

          htmlEntry.source = html;
        },
      },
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
    ],
    build: {
      cssCodeSplit: false,
      assetsInlineLimit: 100_000_000,
      rollupOptions: {
        output: {
          format: 'iife',
          inlineDynamicImports: true,
        },
      },
    },
    resolve: {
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

