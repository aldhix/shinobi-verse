import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '../App'

// Dunia dimuat lazy (three.js): impor pertama di jsdom bisa > 1 detik
const SLOW = { timeout: 10000 }
const json = (status, data) => ({ ok: status < 400, status, json: async () => data })

function renderAt(path) {
  return render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)
}

describe('AppShell (layout + rute)', () => {
  beforeEach(() => {
    localStorage.setItem('sv_token', 't')
    vi.stubGlobal('fetch', vi.fn(async (url) => (url.endsWith('/me') ? json(200, { name: 'Hokage' }) : json(200, []))))
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    localStorage.clear()
  })

  it('/ diarahkan ke halaman Dunia', async () => {
    renderAt('/')
    expect(await screen.findByRole('heading', { level: 1, name: 'Dunia' }, SLOW)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Dunia' })).toHaveAttribute('aria-current', 'page')
  })

  it('klik menu membuka halaman itu (Dunia dimuat terpisah)', async () => {
    renderAt('/shinobi')
    fireEvent.click(await screen.findByRole('link', { name: 'Dunia' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Dunia' }, SLOW)).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Peta desa' })).toBeInTheDocument()
  })

  it('alamat langsung (refresh) tetap di halaman yang sama', async () => {
    renderAt('/shinobi')
    expect(await screen.findByRole('heading', { level: 1, name: 'Shinobi' })).toBeInTheDocument()
  })

  it('laci HP: tombol menu membuka, memilih menu menutup', async () => {
    renderAt('/dunia')
    fireEvent.click(await screen.findByRole('button', { name: 'Buka menu' }))
    const drawer = screen.getByRole('dialog', { name: 'Menu' })
    fireEvent.click(within(drawer).getByRole('link', { name: 'Elemen' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(await screen.findByRole('heading', { level: 1, name: 'Elemen' })).toBeInTheDocument()
  })

  it('laci HP tertutup dengan tombol Tutup menu', async () => {
    renderAt('/dunia')
    fireEvent.click(await screen.findByRole('button', { name: 'Buka menu' }))
    fireEvent.click(screen.getByRole('button', { name: 'Tutup menu' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
