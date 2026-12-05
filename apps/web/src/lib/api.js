import { config } from '../config'
import { getToken, notifyUnauthorized } from './token'

export class ApiError extends Error {
  constructor(status, data) {
    super(firstError(data) || `HTTP ${status}`)
    this.status = status
    this.data = data
  }
}

function firstError(data) {
  const errors = data?.errors && Object.values(data.errors)[0]
  return errors?.[0] || data?.message
}

export async function apiRequest(path, { method = 'GET', body } = {}) {
  const headers = { Accept: 'application/json' }
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`
  const isForm = body instanceof FormData // multipart: browser yang mengisi Content-Type
  if (body !== undefined && !isForm) headers['Content-Type'] = 'application/json'

  const res = await fetch(`${config.apiUrl}/api${path}`, {
    method,
    headers,
    body: body === undefined || isForm ? body : JSON.stringify(body),
  })
  const data = res.status === 204 ? null : await res.json().catch(() => null)

  if (res.status === 401 && token) notifyUnauthorized()
  if (!res.ok) throw new ApiError(res.status, data)
  return data
}

export const apiGet = (path) => apiRequest(path)
export const apiPost = (path, body) => apiRequest(path, { method: 'POST', body })
export const apiPut = (path, body) => apiRequest(path, { method: 'PUT', body })
export const apiDelete = (path) => apiRequest(path, { method: 'DELETE' })
