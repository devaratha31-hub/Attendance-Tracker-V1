import { defineConfig, loadEnv } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import { isRoute, run } from './api/_lib/portal.js'

// Serves /api/{attendance,timetable,register,details} in `npm run dev`,
// using the same handlers Vercel runs in production.
const portalApi = () => ({
  name: 'portal-api',
  configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      const url = new URL(req.url, 'http://localhost')
      const name = url.pathname.replace(/^\/api\/(?:render\/|vercel\/)?/, '')
      if (!/^\/api\/(?:(?:render|vercel)\/)?[a-z]+$/.test(url.pathname) || !isRoute(name)) return next()
      const { status, body } = await run(name, Object.fromEntries(url.searchParams))
      res.statusCode = status
      res.setHeader('Content-Type', 'application/json')
      res.end(JSON.stringify(body))
    })
  },
})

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
    plugins: [tailwindcss(), portalApi()],
    server: {
      proxy: {
        '/api/db': makeProxy('/api/db', env.DATABASE_URL),
      },
    },
  }
})
