import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, defaultClientConditions } from 'vite';

const require = createRequire(import.meta.url);

export default defineConfig({
  base: './',
  build: {
    license: { fileName: 'THIRD_PARTY_LICENSES.md' },
    modulePreload: { polyfill: false },
  },
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'openshield-distribution-licenses',
      apply: 'build',
      generateBundle() {
        const tailwind = dirname(require.resolve('tailwindcss/package.json'));
        this.emitFile({
          type: 'asset',
          fileName: 'LICENSE',
          source: readFileSync(new URL('../../LICENSE', import.meta.url)),
        });
        this.emitFile({
          type: 'asset',
          fileName: 'TAILWIND_LICENSE.txt',
          source: readFileSync(join(tailwind, 'LICENSE')),
        });
      },
    },
    {
      name: 'openshield-content-security-policy',
      apply: 'build',
      transformIndexHtml() {
        return [
          {
            tag: 'meta',
            attrs: {
              'http-equiv': 'Content-Security-Policy',
              content:
                "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'none'; base-uri 'none'; form-action 'none'; object-src 'none'",
            },
            injectTo: 'head-prepend',
          },
        ];
      },
    },
  ],
  resolve: { conditions: ['openshield-source', ...defaultClientConditions] },
});
