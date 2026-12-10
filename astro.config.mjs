import { defineConfig } from 'astro/config';

// BASE chỉ dùng khi đăng bản nháp dưới một thư mục con; web thật để trống.
export default defineConfig({
  site: 'https://vinfastsamcobinhtan.com',
  base: process.env.BASE || '/',
  trailingSlash: 'always',
  build: { format: 'directory' },
  prefetch: { prefetchAll: true },
});
