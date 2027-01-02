import { defineConfig } from 'vite';
import campusGame, { copyrightNotice } from './vite.campus65.config.js';
import { fileURLToPath } from 'node:url';

// 兩次獨立打包，避免 MPA 共用 chunk 提前執行 gameplay，破壞房間註冊順序。
// 第二次保留主遊戲產物，工作台仍使用相對路徑支援 GitHub Pages 子目錄。
export default defineConfig(({ mode }) => ({
  base: './',
  ...(['wardrobe', 'cards', 'legacy'].includes(mode) ? { plugins: [copyrightNotice] } : campusGame({ mode })),
  build: {
    outDir: mode === 'campus65' ? 'dist/campus65' : mode === 'legacy' ? 'test-results/legacy' : 'dist',
    target: 'es2020', chunkSizeWarningLimit: 1500,
    emptyOutDir: !['wardrobe','cards'].includes(mode),
    copyPublicDir: !['wardrobe','cards'].includes(mode),
    assetsDir: mode === 'cards' ? 'cards/assets' : mode === 'wardrobe' ? 'wardrobe/assets' : 'assets',
    rollupOptions: { input: mode === 'cards'
      ? fileURLToPath(new URL('./cards/index.html', import.meta.url))
      : mode === 'wardrobe'
      ? fileURLToPath(new URL('./wardrobe/index.html', import.meta.url))
      : fileURLToPath(new URL('./index.html', import.meta.url)),
    },
  },
}));
