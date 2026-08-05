const PROXY_ROUTES = {
  '/api/render': process.env.RENDER_URL || 'https://bunker-flask-api.onrender.com',
  '/api/vercel': process.env.VERCEL_URL || 'https://bunker-fast-api.vercel.app',
  '/api/db': process.env.DATABASE_URL || 'https://database-9qqy.onrender.com',
}

const PROXY_KEY = process.env.PROXY_KEY || 'pavani'

export default async function middleware(request) {
  const url = new URL(request.url)

  for (const [prefix, target] of Object.entries(PROXY_ROUTES)) {
    if (!url.pathname.startsWith(prefix)) continue

    const path = url.pathname.slice(prefix.length) || '/'
    const dest = new URL(`${path}${url.search}`, target)
    const headers = new Headers(request.headers)
    headers.set('X-Proxy-Key', PROXY_KEY)
    headers.delete('host')

    return fetch(dest.toString(), {
      method: request.method,
      headers,
      body: request.method !== 'GET' && request.method !== 'HEAD' ? request.body : undefined,
    })
  }
}

export const config = {
  matcher: ['/api/render/:path*', '/api/vercel/:path*', '/api/db/:path*'],
}
