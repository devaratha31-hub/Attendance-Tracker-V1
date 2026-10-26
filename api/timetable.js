import { run } from './_lib/portal.js'

export default async function handler(req, res) {
  const { status, body } = await run('timetable', req.query)
  res.status(status).json(body)
}
