import { defineConfig } from 'vite'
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

export default defineConfig({
  plugins: [tailwindcss(), portalApi()],
})
