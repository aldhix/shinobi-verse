import { afterEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import App from './App'

describe('halaman awal', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('menampilkan "API terhubung" saat health OK', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({ status: 'ok' }) }))
    render(<App />)
    expect(screen.getByRole('heading', { name: /shinobi verse/i })).toBeInTheDocument()
    expect(await screen.findByText('API terhubung')).toBeInTheDocument()
    expect(fetch).toHaveBeenCalledWith('/api/health', expect.anything())
  })

  it('menampilkan pesan gagal saat API mati', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('down')))
    render(<App />)
    expect(await screen.findByText('API tidak terhubung')).toBeInTheDocument()
  })
})
