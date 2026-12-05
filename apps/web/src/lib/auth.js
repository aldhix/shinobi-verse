import { ApiError, apiGet, apiPost } from './api'
import { clearToken, getToken, onUnauthorized, setToken } from './token'

export { getToken, onUnauthorized }

export async function login(email, password) {
  try {
    const { token, user } = await apiPost('/login', { email, password })
    setToken(token)
    return user
  } catch (e) {
    if (e instanceof ApiError && e.status === 429) {
      throw new Error('Terlalu banyak percobaan. Coba lagi dalam 1 menit.')
    }
    if (e instanceof ApiError && e.status === 422) throw e
    throw new Error('Tidak dapat terhubung ke server. Coba lagi.')
  }
}

export const fetchMe = () => apiGet('/me')

export async function logout() {
  try {
    await apiPost('/logout')
  } catch {
    // Token tetap dihapus di browser walau server gagal.
  } finally {
    clearToken()
  }
}
