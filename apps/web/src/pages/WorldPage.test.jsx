import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen } from '@testing-library/react'
import WorldPage from './WorldPage'
import { NAV_ITEMS } from '../navigation'
import { supportsWebGL } from '../world/webgl'
import { createWorld } from '../world/createWorld'

vi.mock('../world/webgl', () => ({ supportsWebGL: vi.fn() }))
vi.mock('../world/createWorld', () => ({ createWorld: vi.fn() }))

const page = NAV_ITEMS.find((p) => p.to === '/dunia')
const fakeWorld = () => ({ zoomBy: vi.fn(), rotateBy: vi.fn(), reset: vi.fn(), dispose: vi.fn() })

describe('WorldPage', () => {
  beforeEach(() => supportsWebGL.mockReturnValue(true))
  afterEach(() => vi.clearAllMocks())

  it('menampilkan "Menyiapkan desa…" sampai peta siap, lalu tombol kamera', async () => {
    let resolve
    createWorld.mockReturnValue(new Promise((r) => (resolve = r)))
    render(<WorldPage page={page} />)
    expect(screen.getByRole('heading', { level: 1, name: 'Dunia' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Menyiapkan desa…')
    expect(screen.queryByRole('button', { name: 'Perbesar' })).not.toBeInTheDocument()

    await act(async () => resolve(fakeWorld()))
    expect(screen.queryByText('Menyiapkan desa…')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Perbesar' })).toBeInTheDocument()
  })

  it('tombol kamera menggerakkan peta; keluar halaman membersihkan peta', async () => {
    const world = fakeWorld()
    createWorld.mockResolvedValue(world)
    const { unmount } = render(<WorldPage page={page} />)

    fireEvent.click(await screen.findByRole('button', { name: 'Perbesar' }))
    expect(world.zoomBy.mock.calls[0][0]).toBeGreaterThan(1)
    fireEvent.click(screen.getByRole('button', { name: 'Perkecil' }))
    expect(world.zoomBy.mock.calls[1][0]).toBeLessThan(1)
    fireEvent.click(screen.getByRole('button', { name: 'Putar 90°' }))
    expect(world.rotateBy).toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Pandangan awal' }))
    expect(world.reset).toHaveBeenCalled()

    unmount()
    expect(world.dispose).toHaveBeenCalled()
  })

  it('petunjuk hilang setelah peta disentuh', async () => {
    createWorld.mockResolvedValue(fakeWorld())
    render(<WorldPage page={page} />)
    expect(await screen.findAllByText(/seret untuk memutar/i)).not.toHaveLength(0)
    fireEvent.pointerDown(screen.getByRole('region', { name: 'Peta desa' }))
    expect(screen.queryAllByText(/seret untuk memutar/i)).toHaveLength(0)
  })

  it('browser tanpa WebGL: pesan jelas, tanpa tombol kamera', () => {
    supportsWebGL.mockReturnValue(false)
    render(<WorldPage page={page} />)
    expect(screen.getByRole('alert')).toHaveTextContent(/belum mendukung tampilan 3D/i)
    expect(createWorld).not.toHaveBeenCalled()
    expect(screen.queryByRole('button', { name: 'Perbesar' })).not.toBeInTheDocument()
  })

  it('peta gagal dibuat: pesan jelas', async () => {
    createWorld.mockRejectedValue(new Error('context lost'))
    render(<WorldPage page={page} />)
    expect(await screen.findByRole('alert')).toHaveTextContent(/peta gagal dimuat/i)
    expect(screen.queryByText(/context lost/)).not.toBeInTheDocument()
  })
})
