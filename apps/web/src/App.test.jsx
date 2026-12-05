import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from './App'

const json = (status, data) => ({ ok: status < 400, status, json: async () => data })

function stubApi(routes) {
  vi.stubGlobal('fetch', vi.fn(async (url) => {
    const r = routes[url.replace(/^\/api/, '')]
    if (r instanceof Error) throw r
    return r ?? json(404, {})
  }))
}

describe('App (gerbang login)', () => {
  beforeEach(() => localStorage.clear())
  afterEach(() => vi.unstubAllGlobals())

  it('tanpa token → halaman login', async () => {
    stubApi({})
    render(<MemoryRouter><App /></MemoryRouter>)
    expect(await screen.findByRole('button', { name: 'Masuk' })).toBeInTheDocument()
  })

  it('token valid → halaman utama dengan nama admin dan status API', async () => {
    localStorage.setItem('sv_token', 't')
    stubApi({ '/me': json(200, { name: 'Hokage' }), '/health': json(200, { status: 'ok' }) })
    render(<MemoryRouter><App /></MemoryRouter>)
    expect(await screen.findByText(/Hokage/)).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Menu utama' })).toBeInTheDocument()
    expect(await screen.findByText('API terhubung')).toBeInTheDocument()
  })

  it('token kedaluwarsa (401) → kembali ke login', async () => {
    localStorage.setItem('sv_token', 'lama')
    stubApi({ '/me': json(401, {}), '/health': json(200, {}) })
    render(<MemoryRouter><App /></MemoryRouter>)
    expect(await screen.findByRole('button', { name: 'Masuk' })).toBeInTheDocument()
    expect(localStorage.getItem('sv_token')).toBeNull()
  })

  it('tombol Keluar → token dihapus, kembali ke login', async () => {
    localStorage.setItem('sv_token', 't')
    stubApi({ '/me': json(200, { name: 'Hokage' }), '/health': json(200, {}), '/logout': json(204, null) })
    render(<MemoryRouter><App /></MemoryRouter>)
    fireEvent.click(await screen.findByRole('button', { name: 'Keluar' }))
    expect(await screen.findByRole('button', { name: 'Masuk' })).toBeInTheDocument()
    expect(localStorage.getItem('sv_token')).toBeNull()
    expect(fetch).toHaveBeenCalledWith('/api/logout', expect.objectContaining({ method: 'POST' }))
  })

  it('API mati saat cek sesi → pesan gagal', async () => {
    localStorage.setItem('sv_token', 't')
    stubApi({ '/me': new Error('down') })
    render(<MemoryRouter><App /></MemoryRouter>)
    expect(await screen.findByRole('alert')).toHaveTextContent(/tidak dapat terhubung/i)
  })
})
