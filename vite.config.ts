import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react(), {
    name: 'aprevo-release',
    generateBundle(_, bundle) {
      const entry = Object.values(bundle).find(file => file.type === 'chunk' && file.isEntry);
      if (entry) this.emitFile({ type: 'asset', fileName: 'release.json', source: JSON.stringify({ entry: '/' + entry.fileName }) });
    },
  }],
  server: {
    host: true,
    port: 5173,
    allowedHosts: true,
  },
});
