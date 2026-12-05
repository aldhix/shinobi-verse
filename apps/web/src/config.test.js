import { afterEach, describe, expect, it, vi } from 'vitest'
import { config } from './config'

describe('config', () => {
  afterEach(() => vi.unstubAllEnvs())

  it('kosong saat VITE_API_URL tidak diisi (pakai proxy lokal)', () => {
    vi.stubEnv('VITE_API_URL', '')
    expect(config.apiUrl).toBe('')
  })

  it('membaca VITE_API_URL tanpa garis miring di akhir', () => {
    vi.stubEnv('VITE_API_URL', 'https://api.example.com/')
    expect(config.apiUrl).toBe('https://api.example.com')
  })
})
