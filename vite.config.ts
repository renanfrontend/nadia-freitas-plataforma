import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// BASE_PATH vem do workflow do GitHub Pages (/<repo>/). Em outros hosts, como a Vercel, fica na raiz.
export default defineConfig({
  base: process.env.BASE_PATH ?? '/',
  plugins: [react()],
});
