import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, Plugin } from 'vite';
import {
  initiateTransaction,
  updateTransactionStatus,
  getTransaction,
  getAllTransactions,
  getPesepayConfig,
  PESEPAY_CHANNELS,
} from './src/server/pesepay.ts';

function pesepayApiPlugin(): Plugin {
  return {
    name: 'pesepay-api-plugin',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url || !req.url.startsWith('/api/pesepay')) {
          return next();
        }

        res.setHeader('Content-Type', 'application/json');

        const url = new URL(req.url, 'http://localhost:3000');
        const pathname = url.pathname;

        if (pathname === '/api/pesepay/config' && req.method === 'GET') {
          return res.end(JSON.stringify(getPesepayConfig()));
        }

        if (pathname === '/api/pesepay/transactions' && req.method === 'GET') {
          return res.end(JSON.stringify(getAllTransactions()));
        }

        if (pathname === '/api/pesepay/check-status' && req.method === 'GET') {
          const ref = url.searchParams.get('referenceNumber');
          if (!ref) {
            res.statusCode = 400;
            return res.end(JSON.stringify({ error: 'Missing referenceNumber' }));
          }
          const tx = getTransaction(ref);
          return res.end(JSON.stringify(tx || { status: 'PENDING', referenceNumber: ref }));
        }

        if (pathname === '/api/pesepay/initiate' && req.method === 'POST') {
          let body = '';
          req.on('data', (chunk) => {
            body += chunk;
          });
          req.on('end', async () => {
            try {
              const data = JSON.parse(body || '{}');
              const result = await initiateTransaction(data);
              return res.end(JSON.stringify(result));
            } catch (err: any) {
              res.statusCode = 500;
              return res.end(JSON.stringify({ error: err?.message || 'Initiation failed' }));
            }
          });
          return;
        }

        if (pathname === '/api/pesepay/simulate-status' && req.method === 'POST') {
          let body = '';
          req.on('data', (chunk) => {
            body += chunk;
          });
          req.on('end', async () => {
            try {
              const data = JSON.parse(body || '{}');
              const updated = updateTransactionStatus(data.referenceNumber, data.status);
              return res.end(JSON.stringify({ success: true, transaction: updated }));
            } catch (err: any) {
              res.statusCode = 500;
              return res.end(JSON.stringify({ error: err?.message || 'Update failed' }));
            }
          });
          return;
        }

        next();
      });
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), pesepayApiPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});

