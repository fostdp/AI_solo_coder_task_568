import { defineConfig } from 'vite';
import dts from 'vite-plugin-dts';
import { resolve } from 'path';

export default defineConfig({
  plugins: [
    dts({
      insertTypesEntry: true,
      outDir: 'dist/types',
    }),
  ],
  build: {
    lib: {
      entry: resolve(__dirname, 'src/lib/index.ts'),
      name: 'GardenCanvasRenderer',
      formats: ['es', 'umd', 'cjs'],
      fileName: (format) => `garden-canvas-renderer.${format}.js`,
    },
    outDir: 'dist/lib',
    sourcemap: true,
  },
});
