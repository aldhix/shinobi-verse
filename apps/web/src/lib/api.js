import { config } from '../config'

export async function apiGet(path) {
  const res = await fetch(`${config.apiUrl}/api${path}`, {
    headers: { Accept: 'application/json' },
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}
