const getProxyRoutes = () => ({
  '/api/render': process.env.RENDER_URL,
  '/api/vercel': process.env.ATTENDANCE_API_URL,
  '/api/db': process.env.DATABASE_URL,
})

export default async function middleware(request) {
  const proxyKey = process.env.PROXY_KEY
  if (!proxyKey) {
    return new Response('Proxy not configured', { status: 503 })
  }

  const url = new URL(request.url)

  for (const [prefix, target] of Object.entries(getProxyRoutes())) {
    if (!url.pathname.startsWith(prefix)) continue

    if (!target) {
      return new Response('Proxy not configured', { status: 503 })
    }

    const path = url.pathname.slice(prefix.length) || '/'
    const dest = new URL(`${path}${url.search}`, target)
    const headers = new Headers(request.headers)
    headers.set('X-Proxy-Key', proxyKey)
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
