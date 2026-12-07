import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';
import tailwindcss from '@tailwindcss/vite';

const BASE = '/Pragathi-Fertiliser';

function prefixStaticHtmlWithBase(base) {
  const cleanBase = base.replace(/\/+$/, '');
  const walkHtml = (dir) => {
    const out = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) out.push(...walkHtml(full));
      else if (entry.name.endsWith('.html')) out.push(full);
    }
    return out;
  };

  return {
    name: 'prefix-static-html-base',
    hooks: {
      'astro:build:done': ({ dir }) => {
        if (!cleanBase || cleanBase === '/') return;
        const outDir = fileURLToPath(dir);
        const noSlash = cleanBase.replace(/^\/+/, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const attrRe = new RegExp(
          `(\\b(?:href|src)=["'])(\\/(?!\\/|${noSlash}(?:\\/|"|'|\\?|$))[^"']*)`,
          'gi'
        );
        const refreshRe = new RegExp(
          `(url=)(\\/(?!\\/|${noSlash}(?:\\/|"|'|\\?|;|\\s|$))[^"';\\s]*)`,
          'gi'
        );

        for (const file of walkHtml(outDir)) {
          const raw = fs.readFileSync(file, 'utf8');
          const next = raw
            .replace(attrRe, (_, pfx, urlPath) =>
              `${pfx}${urlPath === '/' ? `${cleanBase}/` : `${cleanBase}${urlPath}`}`
            )
            .replace(refreshRe, (_, pfx, urlPath) =>
              `${pfx}${urlPath === '/' ? `${cleanBase}/` : `${cleanBase}${urlPath}`}`
            );
          if (next !== raw) fs.writeFileSync(file, next, 'utf8');
        }
      },
    },
  };
}

export default defineConfig({
  site: 'https://vinyasgm.github.io',
  base: BASE,
  output: 'static',
  integrations: [preact(), prefixStaticHtmlWithBase(BASE)],
  vite: {
    plugins: [tailwindcss()],
    build: {
      minify: 'esbuild',
    },
  },
});
