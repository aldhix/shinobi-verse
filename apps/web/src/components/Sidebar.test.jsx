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
    renderAt('/admin')
    const links = { Dashboard: '/admin', Shinobi: '/admin/shinobi', Desa: '/admin/master/desa', Klan: '/admin/master/klan', Peringkat: '/admin/master/peringkat', Elemen: '/admin/master/elemen' }
    for (const [name, href] of Object.entries(links)) {
      expect(screen.getByRole('link', { name })).toHaveAttribute('href', href)
    }
    expect(screen.getByText('Data Master')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Dunia' })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Lihat Dunia publik' })).toHaveAttribute('href', '/')
  })

  it('menandai menu aktif sesuai alamat', () => {
    renderAt('/admin/master/klan')
    expect(screen.getByRole('link', { name: 'Klan' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Dashboard' })).not.toHaveAttribute('aria-current')
  })

  it('menampilkan nama admin, status API, dan tombol Keluar', async () => {
    const onLogout = vi.fn()
    renderAt('/admin', { onLogout })
    expect(screen.getByText('Hokage')).toBeInTheDocument()
    expect(await screen.findByText('API terhubung')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Keluar' }))
    expect(onLogout).toHaveBeenCalled()
  })

  it('memanggil onNavigate saat menu diklik (menutup laci HP)', () => {
    const onNavigate = vi.fn()
    renderAt('/admin', { onNavigate })
    fireEvent.click(screen.getByRole('link', { name: 'Shinobi' }))
    expect(onNavigate).toHaveBeenCalled()
  })
})
