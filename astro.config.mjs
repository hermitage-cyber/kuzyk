import { readFile, rmdir, unlink, writeFile } from 'node:fs/promises';
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://xn--g1afb8a6c.xn--p1ai',
  output: 'static',
  devToolbar: { enabled: false },
  integrations: [{
    name: 'legacy-html-url',
    hooks: {
      async 'astro:build:done'({ dir }) {
        // Astro writes dotted page routes as directories in its default format.
        const legacyFile = new URL('page79241766.html', dir);
        const indexFile = new URL('page79241766.html/index.html', dir);
        const html = await readFile(indexFile);
        await unlink(indexFile);
        await rmdir(legacyFile);
        await writeFile(legacyFile, html);
      },
    },
  }],
  build: {
    inlineStylesheets: 'never',
  },
  vite: {
    build: {
      assetsInlineLimit: 0,
    },
  },
});
