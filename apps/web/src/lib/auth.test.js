import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { apiGet } from './api'
import { getToken, login, logout, onUnauthorized } from './auth'

const reply = (status, data = {}) =>
  vi.fn().mockResolvedValue({ ok: status < 400, status, json: async () => data })

describe('auth', () => {
  beforeEach(() => localStorage.clear())
  afterEach(() => vi.unstubAllGlobals())

  it('login menyimpan token dan mengembalikan user', async () => {
    vi.stubGlobal('fetch', reply(200, { token: 'abc', user: { name: 'Admin' } }))
    const user = await login('a@b.c', 'x')
    expect(user).toEqual({ name: 'Admin' })
    expect(getToken()).toBe('abc')
    const [url, opts] = fetch.mock.calls[0]
    expect(url).toBe('/api/login')
    expect(opts.method).toBe('POST')
    expect(JSON.parse(opts.body)).toEqual({ email: 'a@b.c', password: 'x' })
  })

  it('login gagal 422 → pesan dari server, token tidak disimpan', async () => {
    vi.stubGlobal('fetch', reply(422, { errors: { email: ['Email atau password salah.'] } }))
    await expect(login('a@b.c', 'x')).rejects.toThrow('Email atau password salah.')
    expect(getToken()).toBeNull()
  })

  it('login 429 → pesan terlalu banyak percobaan', async () => {
    vi.stubGlobal('fetch', reply(429))
    await expect(login('a@b.c', 'x')).rejects.toThrow(/terlalu banyak percobaan/i)
  })

  it('request mengirim header Bearer bila ada token', async () => {
    localStorage.setItem('sv_token', 'abc')
    vi.stubGlobal('fetch', reply(200, {}))
    await apiGet('/me')
    expect(fetch.mock.calls[0][1].headers.Authorization).toBe('Bearer abc')
  })

  it('401 menghapus token dan memberi tahu listener', async () => {
    localStorage.setItem('sv_token', 'abc')
    const listener = vi.fn()
    const off = onUnauthorized(listener)
    vi.stubGlobal('fetch', reply(401))
    await expect(apiGet('/me')).rejects.toThrow()
    expect(getToken()).toBeNull()
    expect(listener).toHaveBeenCalled()
    off()
  })

  it('logout menghapus token walau server gagal', async () => {
    localStorage.setItem('sv_token', 'abc')
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('down')))
    await logout()
    expect(getToken()).toBeNull()
  })
})
