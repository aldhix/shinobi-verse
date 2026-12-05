import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from './App'
import { supportsWebGL } from './world/webgl'

// Dunia publik tanpa WebGL di jsdom: halaman tampil dengan pesan; three.js tidak ikut dimuat (cepat)
vi.mock('./world/webgl', () => ({ supportsWebGL: vi.fn(() => false) }))
vi.mock('./world/createWorld', () => ({ createWorld: vi.fn() }))

// Dunia dimuat lazy: beri waktu lebih untuk impor pertama
const SLOW = { timeout: 4000 }
const json = (status, data) => ({ ok: status < 400, status, json: async () => data })

function stubApi(routes) {
  vi.stubGlobal('fetch', vi.fn(async (url) => {
    const r = routes[url.replace(/^\/api/, '')]
    if (r instanceof Error) throw r
    return r ?? json(404, {})
  }))
}
const renderAt = (path) => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)

describe('App (rute publik + gerbang admin)', () => {
  beforeEach(() => localStorage.clear())
  afterEach(() => vi.unstubAllGlobals())

  it('/ tanpa login → Dunia publik dengan tombol Masuk admin', async () => {
    stubApi({})
    renderAt('/')
    expect(await screen.findByRole('heading', { level: 1, name: 'Dunia Shinobi' }, SLOW)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Masuk admin' })).toHaveAttribute('href', '/login')
    expect(supportsWebGL).toHaveBeenCalled()
  })

  it('alamat tak dikenal → Dunia publik', async () => {
    stubApi({})
    renderAt('/dunia')
    expect(await screen.findByRole('heading', { level: 1, name: 'Dunia Shinobi' }, SLOW)).toBeInTheDocument()
  })

  it('/admin tanpa login → halaman login', async () => {
    stubApi({})
    renderAt('/admin/shinobi')
    expect(await screen.findByRole('button', { name: 'Masuk' })).toBeInTheDocument()
  })

  it('login berhasil → Dashboard admin', async () => {
    stubApi({
      '/login': json(200, { token: 't', user: { name: 'Hokage' } }),
      '/stats': json(200, { totals: { shinobi: 0, villages: 0, clans: 0 }, ranks: [] }),
      '/health': json(200, {}),
    })
    renderAt('/login')
    fireEvent.change(await screen.findByLabelText('Email'), { target: { value: 'a@b.c' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'rahasia' } })
    fireEvent.click(screen.getByRole('button', { name: 'Masuk' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Dashboard' })).toBeInTheDocument()
  })

  it('token valid → admin dengan nama, status API, tanpa menu Dunia', async () => {
    localStorage.setItem('sv_token', 't')
    stubApi({ '/me': json(200, { name: 'Hokage' }), '/health': json(200, { status: 'ok' }), '/stats': json(200, null) })
    renderAt('/admin')
    expect(await screen.findByText(/Hokage/)).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Menu utama' })).toBeInTheDocument()
    expect(await screen.findByText('API terhubung')).toBeInTheDocument()
  })

  it('token kedaluwarsa (401) → kembali ke login', async () => {
    localStorage.setItem('sv_token', 'lama')
    stubApi({ '/me': json(401, {}), '/health': json(200, {}) })
    renderAt('/admin')
    expect(await screen.findByRole('button', { name: 'Masuk' })).toBeInTheDocument()
    expect(localStorage.getItem('sv_token')).toBeNull()
  })

  it('tombol Keluar → token dihapus, kembali ke Dunia publik', async () => {
    localStorage.setItem('sv_token', 't')
    stubApi({ '/me': json(200, { name: 'Hokage' }), '/health': json(200, {}), '/logout': json(204, null) })
    renderAt('/admin')
    fireEvent.click(await screen.findByRole('button', { name: 'Keluar' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Dunia Shinobi' }, SLOW)).toBeInTheDocument()
    expect(localStorage.getItem('sv_token')).toBeNull()
    expect(fetch).toHaveBeenCalledWith('/api/logout', expect.objectContaining({ method: 'POST' }))
  })

  it('API mati saat cek sesi → pesan gagal', async () => {
    localStorage.setItem('sv_token', 't')
    stubApi({ '/me': new Error('down') })
    renderAt('/admin')
    expect(await screen.findByRole('alert')).toHaveTextContent(/tidak dapat terhubung/i)
  })
})
