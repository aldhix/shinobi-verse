import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import DashboardPage from './DashboardPage'
import { NAV_ITEMS } from '../navigation'
import { apiGet } from '../lib/api'

vi.mock('../lib/api', () => ({ apiGet: vi.fn() }))

const page = NAV_ITEMS.find((p) => p.to === '/admin')
const STATS = { totals: { shinobi: 7, villages: 2, clans: 3 }, ranks: [{ id: 1, name: 'Genin', level: 1, count: 7 }] }
const show = () => render(<MemoryRouter><DashboardPage page={page} /></MemoryRouter>)

describe('DashboardPage', () => {
  beforeEach(() => {
    apiGet.mockResolvedValue(STATS)
  })
  afterEach(() => vi.clearAllMocks())

  it('menampilkan ringkasan dari /stats (endpoint admin)', async () => {
    show()
    expect(screen.getByRole('heading', { level: 1, name: 'Dashboard' })).toBeInTheDocument()
    expect(await screen.findByRole('list', { name: 'Total' })).toHaveTextContent('7shinobi2desa3klan')
    expect(within(screen.getByRole('list', { name: 'Shinobi per peringkat' })).getByText('Genin')).toBeInTheDocument()
    expect(apiGet).toHaveBeenCalledWith('/stats')
  })

  it('tautan ke kelola shinobi dan Dunia publik', () => {
    show()
    expect(screen.getByRole('link', { name: /kelola shinobi/i })).toHaveAttribute('href', '/admin/shinobi')
    expect(screen.getByRole('link', { name: /lihat dunia publik/i })).toHaveAttribute('href', '/')
  })

  it('gagal dimuat: pesan jelas', async () => {
    apiGet.mockRejectedValue(new Error('500'))
    show()
    expect(await screen.findByRole('alert')).toHaveTextContent(/gagal dimuat/)
  })
})
