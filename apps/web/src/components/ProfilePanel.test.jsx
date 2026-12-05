import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import ProfilePanel from './ProfilePanel'

const RAIDEN = {
  id: 1, name: 'Raiden', photo_url: null, signature_jutsu: 'Tebasan Petir',
  village: { id: 1, name: 'Desa Daun' }, clan: { id: 2, name: 'Klan Kilat' }, rank: { id: 3, name: 'Jonin' },
  elements: [{ id: 1, name: 'Petir', color: '#ffd400' }],
}

const setup = (props = {}) => {
  const handlers = { onClose: vi.fn() }
  render(<ProfilePanel shinobi={RAIDEN} {...handlers} {...props} />)
  return handlers
}

describe('ProfilePanel', () => {
  it('menampilkan info lengkap shinobi', () => {
    setup()
    const panel = screen.getByRole('complementary', { name: 'Raiden' })
    for (const text of ['Jonin', 'Desa Daun', 'Klan Kilat', 'Tebasan Petir', 'Petir']) {
      expect(panel).toHaveTextContent(text)
    }
  })

  it('data kosong tidak menampilkan baris kosong', () => {
    setup({ shinobi: { id: 2, name: 'Tobi', elements: [] } })
    expect(screen.queryByText('Jurus andalan')).not.toBeInTheDocument()
  })

  it('fokus ke tombol tutup; ✕ dan Esc menutup', () => {
    const { onClose } = setup()
    const close = screen.getByRole('button', { name: 'Tutup profil' })
    expect(close).toHaveFocus()
    fireEvent.click(close)
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledTimes(2)
  })


  it('baca-saja: tanpa tombol Ubah/Hapus', () => {
    setup()
    expect(screen.queryByRole('button', { name: 'Ubah' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Hapus' })).not.toBeInTheDocument()
  })
})
