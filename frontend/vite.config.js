import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import basicSsl from '@vitejs/plugin-basic-ssl'

// https://vite.dev/config/
export default defineConfig({
    plugins: [
        react(),
        basicSsl(),
    ],
    server: {
        host: true, // This enables listening on all local IPs (0.0.0.0)
        https: true, // This enables a secure HTTPS tunnel so your mobile browser doesn't block the camera
        proxy: {
            '/api': {
                target: 'http://localhost:5000',
                changeOrigin: true,
                secure: false,
                configure: (proxy, _options) => {
                    proxy.on('proxyReq', (proxyReq, req, _res) => {
                        // If we are connecting from a mobile device (a network IP),
                        // the Host header won't be localhost. It'll be the network IP.
                        // We can rewrite the target on the fly to match the incoming IP address so it reaches the backend.
                        const host = req.headers.host;
                        if (host && !host.includes('localhost')) {
                            // Determine base IP from the host header (e.g. 192.168.1.15:5173 -> 192.168.1.15)
                            const ip = host.split(':')[0];
                            proxyReq.host = ip;
                        }
                    });
                }
            },
        },
    },
})
