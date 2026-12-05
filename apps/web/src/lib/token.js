// Penyimpanan token login (localStorage) + pemberitahuan saat sesi habis (401).
const KEY = 'sv_token'
const listeners = new Set()

export const getToken = () => localStorage.getItem(KEY)
export const setToken = (token) => localStorage.setItem(KEY, token)
export const clearToken = () => localStorage.removeItem(KEY)

export function onUnauthorized(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export function notifyUnauthorized() {
  clearToken()
  listeners.forEach((fn) => fn())
}
