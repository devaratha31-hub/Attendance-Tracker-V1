import { defineConfig, loadEnv } from 'vite'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  const proxyKey = env.PROXY_KEY

  const makeProxy = (prefix, target) => ({
    target,
    changeOrigin: true,
    secure: true,
    rewrite: (path) => path.replace(new RegExp(`^${prefix}`), ''),
    configure: (proxy) => {
      proxy.on('proxyReq', (proxyReq) => {
        if (proxyKey) proxyReq.setHeader('X-Proxy-Key', proxyKey)
      })
    },
  })

  return {
    plugins: [tailwindcss()],
    server: {
      proxy: {
        '/api/render': makeProxy('/api/render', env.RENDER_URL),
        '/api/vercel': makeProxy('/api/vercel', env.ATTENDANCE_API_URL),
        '/api/db': makeProxy('/api/db', env.DATABASE_URL),
      },
    },
  }
})
