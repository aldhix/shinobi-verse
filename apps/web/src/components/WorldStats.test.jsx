import { afterEach, describe, expect, it } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import WorldStats, { STORAGE_KEY } from './WorldStats'

const STATS = {
  totals: { shinobi: 3, villages: 2, clans: 1 },
  ranks: [
    { id: 1, name: 'Genin', level: 1, count: 2 },
    { id: 2, name: 'Chunin', level: 2, count: 0 },
    { id: 3, name: 'Kage', level: 5, count: 1 },
  ],
}

describe('WorldStats', () => {
  afterEach(() => localStorage.clear())

  it('menampilkan total shinobi, desa, dan klan', () => {
    render(<WorldStats stats={STATS} error={false} />)
    const totals = screen.getByRole('list', { name: 'Total' })
    expect(within(totals).getByText('3').parentElement).toHaveTextContent('3shinobi')
    expect(within(totals).getByText('2').parentElement).toHaveTextContent('2desa')
    expect(within(totals).getByText('1').parentElement).toHaveTextContent('1klan')
  })

  it('statistik per peringkat urut level, peringkat kosong tampil 0', () => {
    render(<WorldStats stats={STATS} error={false} />)
    const rows = within(screen.getByRole('list', { name: 'Shinobi per peringkat' })).getAllByRole('listitem')
    expect(rows.map((r) => r.textContent)).toEqual(['Genin2', 'Chunin0', 'Kage1'])
  })

  it('bisa diciutkan dan pilihan diingat', () => {
    const { unmount } = render(<WorldStats stats={STATS} error={false} />)
    fireEvent.click(screen.getByRole('button', { name: /ringkasan/i }))
    expect(screen.queryByRole('list', { name: 'Total' })).not.toBeInTheDocument()
    expect(localStorage.getItem(STORAGE_KEY)).toBe('closed')
    unmount()

    render(<WorldStats stats={STATS} error={false} />)
    expect(screen.queryByRole('list', { name: 'Total' })).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /ringkasan/i }))
    expect(screen.getByRole('list', { name: 'Total' })).toBeInTheDocument()
    expect(localStorage.getItem(STORAGE_KEY)).toBe('open')
  })

  it('memuat: status terlihat', () => {
    render(<WorldStats stats={null} error={false} />)
    expect(screen.getByRole('status')).toHaveTextContent('Memuat ringkasan')
  })

  it('gagal: pesan jelas, angka lama tetap tampil', () => {
    render(<WorldStats stats={STATS} error />)
    expect(screen.getByRole('alert')).toHaveTextContent(/belum terbaru/)
    expect(screen.getByRole('list', { name: 'Total' })).toBeInTheDocument()
  })

  it('gagal tanpa data: pesan coba lagi otomatis', () => {
    render(<WorldStats stats={null} error />)
    expect(screen.getByRole('alert')).toHaveTextContent(/gagal dimuat/)
  })

  it('belum ada peringkat: arahkan ke menu Peringkat', () => {
    render(<WorldStats stats={{ ...STATS, ranks: [] }} error={false} />)
    expect(screen.getByText(/menu Peringkat/)).toBeInTheDocument()
  })
})
