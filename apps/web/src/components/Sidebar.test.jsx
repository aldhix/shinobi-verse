import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Sidebar from './Sidebar'

function renderAt(path, props = {}) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Sidebar user={{ name: 'Hokage' }} onLogout={() => {}} {...props} />
    </MemoryRouter>,
  )
}

describe('Sidebar', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, status: 200, json: async () => ({}) })))
  })
  afterEach(() => vi.unstubAllGlobals())

  it('menampilkan semua menu dengan alamatnya', () => {
    renderAt('/dunia')
    const links = { Dunia: '/dunia', Shinobi: '/shinobi', Desa: '/master/desa', Klan: '/master/klan', Peringkat: '/master/peringkat', Elemen: '/master/elemen' }
    for (const [name, href] of Object.entries(links)) {
      expect(screen.getByRole('link', { name })).toHaveAttribute('href', href)
    }
    expect(screen.getByText('Data Master')).toBeInTheDocument()
  })

  it('menandai menu aktif sesuai alamat', () => {
    renderAt('/master/klan')
    expect(screen.getByRole('link', { name: 'Klan' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Dunia' })).not.toHaveAttribute('aria-current')
  })

  it('menampilkan nama admin, status API, dan tombol Keluar', async () => {
    const onLogout = vi.fn()
    renderAt('/dunia', { onLogout })
    expect(screen.getByText('Hokage')).toBeInTheDocument()
    expect(await screen.findByText('API terhubung')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Keluar' }))
    expect(onLogout).toHaveBeenCalled()
  })

  it('memanggil onNavigate saat menu diklik (menutup laci HP)', () => {
    const onNavigate = vi.fn()
    renderAt('/dunia', { onNavigate })
    fireEvent.click(screen.getByRole('link', { name: 'Shinobi' }))
    expect(onNavigate).toHaveBeenCalled()
  })
})
