import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '../App'

const json = (status, data) => ({ ok: status < 400, status, json: async () => data })
const STATS = { totals: { shinobi: 0, villages: 0, clans: 0 }, ranks: [] }

function renderAt(path) {
  return render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)
}

describe('AppShell (layout + rute admin)', () => {
  beforeEach(() => {
    localStorage.setItem('sv_token', 't')
    vi.stubGlobal('fetch', vi.fn(async (url) =>
      url.endsWith('/me') ? json(200, { name: 'Hokage' }) : url.endsWith('/stats') ? json(200, STATS) : json(200, [])))
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    localStorage.clear()
  })

  it('/admin membuka Dashboard', async () => {
    renderAt('/admin')
    expect(await screen.findByRole('heading', { level: 1, name: 'Dashboard' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Dashboard' })).toHaveAttribute('aria-current', 'page')
  })

  it('klik menu membuka halaman itu', async () => {
    renderAt('/admin')
    fireEvent.click(await screen.findByRole('link', { name: 'Shinobi' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Shinobi' })).toBeInTheDocument()
  })

  it('alamat langsung (refresh) tetap di halaman yang sama', async () => {
    renderAt('/admin/shinobi')
    expect(await screen.findByRole('heading', { level: 1, name: 'Shinobi' })).toBeInTheDocument()
  })

  it('alamat admin tak dikenal → Dashboard', async () => {
    renderAt('/admin/entah')
    expect(await screen.findByRole('heading', { level: 1, name: 'Dashboard' })).toBeInTheDocument()
  })

  it('laci HP: tombol menu membuka, memilih menu menutup', async () => {
    renderAt('/admin')
    fireEvent.click(await screen.findByRole('button', { name: 'Buka menu' }))
    const drawer = screen.getByRole('dialog', { name: 'Menu' })
    fireEvent.click(within(drawer).getByRole('link', { name: 'Elemen' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(await screen.findByRole('heading', { level: 1, name: 'Elemen' })).toBeInTheDocument()
  })

  it('laci HP tertutup dengan tombol Tutup menu', async () => {
    renderAt('/admin')
    fireEvent.click(await screen.findByRole('button', { name: 'Buka menu' }))
    fireEvent.click(screen.getByRole('button', { name: 'Tutup menu' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
