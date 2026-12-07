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
        const escaped = cleanBase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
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
          const relFromOut = path.relative(outDir, file).replace(/\\/g, '/');
          const isEnPage = relFromOut === 'en/index.html' || relFromOut.startsWith('en/');
          let next = raw
            .replace(attrRe, (_, pfx, urlPath) =>
              `${pfx}${urlPath === '/' ? `${cleanBase}/` : `${cleanBase}${urlPath}`}`
            )
            .replace(refreshRe, (_, pfx, urlPath) =>
              `${pfx}${urlPath === '/' ? `${cleanBase}/` : `${cleanBase}${urlPath}`}`
            );

          if (isEnPage) {
            const enSkip = '(_astro|images|api|sw\\.js|manifest\\.webmanifest|en(?:/|"|\'|\\?|$))';
            const enTagRe = new RegExp(
              `<a\\b[^>]*\\bhref=["']${escaped}\\/(?!${enSkip})[^"']*["'][^>]*>`,
              'gi'
            );
            const enAttrRe = new RegExp(
              `(\\bhref=["'])(${escaped}\\/(?!${enSkip})[^"']*)`,
              'i'
            );
            const enRefreshRe = new RegExp(
              `(url=)(${escaped}\\/(?!${enSkip})[^"';\\s]*)`,
              'gi'
            );
            next = next
              .replace(enTagRe, (tag) => {
                if (tag.includes('data-locale-toggle')) return tag;
                return tag.replace(enAttrRe, (_, pfx, urlStr) => {
                  const sub = urlStr.slice(cleanBase.length) || '/';
                  const [pOnly, qOnly = ''] = sub.split('?');
                  const cleanQ = qOnly
                    .replace(/(&amp;|&)?lang=(?:en|kn)/g, '')
                    .replace(/^(&amp;|&)+/, '');
                  const mappedPath = pOnly === '/' ? `${cleanBase}/en/` : `${cleanBase}/en${pOnly}`;
                  return `${pfx}${mappedPath}${cleanQ ? `?${cleanQ}` : ''}`;
                });
              })
              .replace(enRefreshRe, (_, pfx, urlStr) => {
                const sub = urlStr.slice(cleanBase.length) || '/';
                const mappedPath = sub === '/' ? `${cleanBase}/en/` : `${cleanBase}/en${sub}`;
                return `${pfx}${mappedPath}`;
              });
          }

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
      rollupOptions: {
        maxParallelFileOps: 2,
      },
    },
  },
});
