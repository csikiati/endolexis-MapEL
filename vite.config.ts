import { defineConfig } from 'vite'

export default defineConfig({
  root: '.',
  build: {
    outDir: 'dist',
    sourcemap: true
  },
  server: {
    port: 3000,
    open: true,
    // Exports saved into the project (logs/) and observation output must not be
    // watched: on Windows a browser still writing a 100 MB file holds it locked,
    // and the watcher's EBUSY error stopped the dev server.
    watch: {
      ignored: ['**/logs/**', '**/reports/**', '**/*.json.crdownload', '**/*.slim.json', '**/*.digest.md']
    }
  }
})