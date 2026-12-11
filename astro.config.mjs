import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';

export default defineConfig({
  site: 'https://ydnd.github.io',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  vite: {
    plugins: [{
      name: 'astro-preview-script-url',
      apply: 'serve',
      configureServer(server) {
        server.middlewares.use((req, _res, next) => {
          // Some preview clients send the HTML-escaped script URL literally.
          if (req.url?.includes('.astro?astro&amp;type=script&amp;index=')) {
            req.url = req.url.replaceAll('&amp;', '&');
          }
          next();
        });
      }
    }]
  },
  markdown: {
    processor: satteri({
      hastPlugins: [{
        name: 'lazy-article-images',
        element: {
          filter: ['img'],
          visit(node, context) {
            context.setProperty(node, 'loading', 'lazy');
            context.setProperty(node, 'decoding', 'async');
          }
        }
      }]
    }),
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
      defaultColor: false,
      wrap: false
    }
  }
});
