import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {defineConfig} from 'vite';

const root = path.dirname(fileURLToPath(import.meta.url));

// The photo (images/) and the CV PDF live at the repo root. This copies them
// into dist/ after the build so the links on the site resolve once deployed.
export default defineConfig({
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'copy-root-files',
      apply: 'build',
      closeBundle(error?: Error): void {
        if (error) return;
        const dist = path.resolve(root, 'dist');
        if (!fs.existsSync(dist)) return;

        const images = path.resolve(root, 'images');
        if (fs.existsSync(images)) {
          fs.cpSync(images, path.resolve(dist, 'images'), {recursive: true, force: true});
        }
        const cv = path.resolve(root, 'Abdullah Bhatti - CV.pdf');
        if (fs.existsSync(cv)) {
          fs.copyFileSync(cv, path.resolve(dist, 'Abdullah Bhatti - CV.pdf'));
        }
      },
    },
  ],
});
