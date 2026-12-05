import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import ProfilePanel from './ProfilePanel'

const RAIDEN = {
  id: 1, name: 'Raiden', photo_url: null, signature_jutsu: 'Tebasan Petir', bio: 'Penjaga gerbang timur.',
  village: { id: 1, name: 'Desa Daun' }, clan: { id: 2, name: 'Klan Kilat' }, rank: { id: 3, name: 'Jonin' },
  elements: [{ id: 1, name: 'Petir', color: '#ffd400' }],
}

const setup = (props = {}) => {
  const handlers = { onClose: vi.fn(), onEdit: vi.fn(), onDelete: vi.fn() }
  render(<ProfilePanel shinobi={RAIDEN} {...handlers} {...props} />)
  return handlers
}

describe('ProfilePanel', () => {
  it('menampilkan info lengkap shinobi', () => {
    setup()
    const panel = screen.getByRole('complementary', { name: 'Raiden' })
    for (const text of ['Jonin', 'Desa Daun', 'Klan Kilat', 'Tebasan Petir', 'Penjaga gerbang timur.', 'Petir']) {
      expect(panel).toHaveTextContent(text)
    }
  })

  it('data kosong tidak menampilkan baris kosong', () => {
    setup({ shinobi: { id: 2, name: 'Tobi', elements: [] } })
    expect(screen.queryByText('Jurus andalan')).not.toBeInTheDocument()
    expect(screen.queryByText('Biografi')).not.toBeInTheDocument()
  })

  it('fokus ke tombol tutup; ✕ dan Esc menutup', () => {
    const { onClose } = setup()
    const close = screen.getByRole('button', { name: 'Tutup profil' })
    expect(close).toHaveFocus()
    fireEvent.click(close)
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledTimes(2)
  })

  it('Esc diabaikan saat dialog lain terbuka (escape=false)', () => {
    const { onClose } = setup({ escape: false })
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onClose).not.toHaveBeenCalled()
  })

  it('Ubah dan Hapus mengirim shinobi', () => {
    const { onEdit, onDelete } = setup()
    fireEvent.click(screen.getByRole('button', { name: 'Ubah' }))
    fireEvent.click(screen.getByRole('button', { name: 'Hapus' }))
    expect(onEdit).toHaveBeenCalledWith(RAIDEN)
    expect(onDelete).toHaveBeenCalledWith(RAIDEN)
  })
})
