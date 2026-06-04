import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

// `vite build` produces the normal multi-file dist/ used for online deployment.
// `vite build --mode singlefile` inlines all JS and CSS into one self-contained
// index.html that runs by double-clicking it from disk (file://), fully offline.
export default defineConfig(({ mode }) => {
  const singlefile = mode === 'singlefile'
  return {
    base: singlefile ? './' : '/',
    plugins: [react(), tailwindcss(), ...(singlefile ? [viteSingleFile()] : [])],
  }
})
