import { defineConfig, loadEnv } from 'vite';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({mode}) => {
  const { AARVISH_ADOBE_KIT_ID: kit } = { ...loadEnv(mode, '.', 'AARVISH_'), ...process.env };
  if (kit && !/^[a-z0-9]+$/i.test(kit)) throw new Error('Enter the Adobe Fonts web project ID.');
  return {
    base: './',
    plugins: [tailwindcss(), {
      name: 'aarvish-brand-font',
      transformIndexHtml() {
        return kit ? [{ tag: 'link', attrs: { rel:'stylesheet', href:`https://use.typekit.net/${kit}.css` }, injectTo:'head' }] : [];
      }
    }]
  };
});
