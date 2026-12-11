import { readFile } from 'node:fs/promises';
import path from 'node:path';

// These flat URLs were published before images were grouped by article.
const archives = {
  'Shiro-CVE-2016-4437': [
    '20250306101153831', '20250306112846388', '20250306115621653',
    '20250306120252462', '20250306120324856'
  ],
  'Shiro认证绕过CVE-2020-1957': [
    '20250326154808543', '20250326154940212', '20250326155227524', '20250326155755134'
  ],
  'Vite-CVE-2025-30208': [
    '20250328084850570', '20250328084938374', '20250328085224706',
    '20250328085553859', '20250328090245447', '20250328094258812'
  ]
};

export function getStaticPaths() {
  const alias = (id, folder, source = id) => ({
    params: { legacyImage: `image-${id}` },
    props: { file: path.join('public', 'images', '安全研究', folder, `image-${source}.png`) }
  });
  return [
    ...Object.entries(archives).flatMap(([folder, ids]) => ids.map(id => alias(id, folder))),
    alias('20250326155717710', 'Shiro认证绕过CVE-2020-1957', '20250326155755134'),
    alias('20250328094248216', 'Vite-CVE-2025-30208', '20250328094258812')
  ];
}

export const GET = async ({ props }) =>
  new Response(new Uint8Array(await readFile(props.file)), {
    headers: { 'Content-Type': 'image/png' }
  });
