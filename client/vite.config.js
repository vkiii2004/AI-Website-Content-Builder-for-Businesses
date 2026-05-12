import { readFileSync, existsSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const __dirname = dirname(fileURLToPath(import.meta.url));

/** Match Express `PORT` in `server/.env` so the dev proxy does not ECONNREFUSED. */
function readServerPort() {
  const envPath = join(__dirname, '..', 'server', '.env');
  if (!existsSync(envPath)) return '5000';
  try {
    const text = readFileSync(envPath, 'utf8');
    for (const line of text.split(/\r?\n/)) {
      const t = line.trim();
      if (!t || t.startsWith('#')) continue;
      const m = /^PORT\s*=\s*(\d+)\s*$/i.exec(t);
      if (m) return m[1];
    }
  } catch {
    /* ignore */
  }
  return '5000';
}

const apiPort = readServerPort();
const apiTarget = `http://127.0.0.1:${apiPort}`;

let clientVersion = '1.0.0';
try {
  const pkgPath = join(__dirname, 'package.json');
  clientVersion = JSON.parse(readFileSync(pkgPath, 'utf8')).version || clientVersion;
} catch {
  /* keep default */
}

export default defineConfig({
  define: {
    'import.meta.env.VITE_APP_VERSION': JSON.stringify(clientVersion),
  },
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': { target: apiTarget, changeOrigin: true },
    },
  },
});
