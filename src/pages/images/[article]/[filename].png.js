import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';

// Preserve the article-only image URLs that existed before category folders.
const formerFolders = {
  '安全研究': [
    'Shellshock-CVE-2014-6271', 'Shiro-CVE-2016-4437', 'Shiro认证绕过CVE-2020-1957',
    'Vite-CVE-2025-30208', 'cve-2026-142748-nemesiis', 'next.js'
  ],
  CTF: ['ISCC-2025-APP', 'qwb-2026'],
  '实验分析': ['ssrf-vul-for-new'],
  '工具与环境': ['docker-拉取失败-clash-for-linux丝滑拉取']
};

export async function getStaticPaths() {
  const routes = [];
  for (const [category, articles] of Object.entries(formerFolders)) {
    for (const article of articles) {
      const folder = path.join('public', 'images', category, article);
      for (const entry of await readdir(folder, { withFileTypes: true })) {
        if (!entry.isFile() || !entry.name.endsWith('.png')) continue;
        routes.push({
          params: { article, filename: entry.name.slice(0, -4) },
          props: { file: path.join(folder, entry.name) }
        });
      }
    }
  }
  return routes;
}

export async function GET({ props }) {
  return new Response(new Uint8Array(await readFile(props.file)), {
    headers: { 'Content-Type': 'image/png' }
  });
}
