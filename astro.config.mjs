// @ts-check
import { defineConfig } from 'astro/config';

import sitemap from '@astrojs/sitemap';
import mdx from '@astrojs/mdx';
import tailwindcss from "@tailwindcss/vite";

/** @type {import('shiki').ShikiTransformer} */
const codeTitle = {
  name: 'code-title',
  pre(node) {
    const title = /title="([^"]+)"/.exec(this.options.meta?.__raw ?? '')?.[1];
    if (title) node.properties['data-title'] = title;
  },
};

// https://astro.build/config
export default defineConfig({
  site: 'https://relmymathieu.me',
  integrations: [sitemap(), mdx()],
  image: {
    domains: ['raw.githubusercontent.com'],
  },
  markdown: {
    shikiConfig: {
      theme: 'css-variables',
      transformers: [codeTitle],
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
