import type { Post } from './posts';

const articleText = (post: Post) => [post.data.title, ...(post.data.tags || [])].join(' ');

export const topics = [
  {
    slug: 'shiro',
    title: 'Apache Shiro 漏洞分析',
    description: '认证绕过与 rememberMe 反序列化漏洞。',
    matches: (post: Post) => /shiro/i.test(articleText(post))
  },
  {
    slug: 'web-components',
    title: 'Web 组件漏洞分析',
    description: 'Next.js 中间件鉴权与 Vite 文件访问控制。',
    matches: (post: Post) => /\b(?:next\.js|vite)\b/i.test(articleText(post))
  },
  {
    slug: 'ssrf',
    title: 'SSRF 与内网访问',
    description: '基于靶场的 SSRF 复现与内网访问分析。',
    matches: (post: Post) => /ssrf/i.test(articleText(post))
  }
];

export function articleSignals(post: Post): { label: string; url: string }[] {
  const text = articleText(post);
  const cve = text.match(/CVE-\d{4}-\d{4,7}/i)?.[0].toUpperCase();
  if (cve && !post.data.title.toUpperCase().includes(cve)) {
    return [{ label: cve, url: `/articles/?q=${encodeURIComponent(cve)}` }];
  }
  if (/shiro/i.test(text)) return [{ label: 'Apache Shiro', url: '/topics/shiro/' }];
  if (post.data.categories === 'CTF') {
    const year = post.data.title.match(/ISCC[-\s]*(20\d{2})/i)?.[1];
    return (post.data.tags || []).slice(0, 2).map(tag => ({
      label: tag.toLowerCase() === 'iscc' && year ? `ISCC ${year}` : tag.toLowerCase() === 'mobile' ? 'Mobile' : tag,
      url: `/articles/?tag=${encodeURIComponent(tag)}`
    }));
  }
  if (/ssrf/i.test(text)) return [{ label: 'SSRF', url: '/topics/ssrf/' }];
  const tag = post.data.tags?.[0];
  if (!tag) return [];
  const label = /^docker/i.test(tag) ? 'Docker' : tag === 'vite' ? 'Vite' : tag === 'linux' ? 'Linux' : tag;
  return [{ label, url: `/articles/?tag=${encodeURIComponent(tag)}` }];
}
