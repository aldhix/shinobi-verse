import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import WorldPage from './WorldPage'
import { supportsWebGL } from '../world/webgl'
import { createWorld } from '../world/createWorld'
import { apiGet } from '../lib/api'

vi.mock('../world/webgl', () => ({ supportsWebGL: vi.fn() }))
vi.mock('../world/createWorld', () => ({ createWorld: vi.fn() }))
vi.mock('../lib/api', () => ({ apiGet: vi.fn() }))

const fakeWorld = () => ({
  zoomBy: vi.fn(), rotateBy: vi.fn(), reset: vi.fn(), setShinobis: vi.fn(), selectShinobi: vi.fn(), dispose: vi.fn(),
})
const SHINOBIS = [{ id: 1, name: 'Raiden', village: { id: 1, name: 'Daun' } }]
const STATS = { totals: { shinobi: 1, villages: 1, clans: 0 }, ranks: [{ id: 1, name: 'Genin', level: 1, count: 1 }] }
// API publik palsu: ringkasan (bisa diganti), daftar shinobi, endpoint lain dari `others`
const serve = (list, others = {}, stats = () => STATS) =>
  apiGet.mockImplementation(async (url) => (url === '/public/stats' ? stats() : url === '/public/shinobis' ? list() : others[url]))

describe('WorldPage', () => {
  beforeEach(() => {
    supportsWebGL.mockReturnValue(true)
    serve(() => SHINOBIS)
  })
  afterEach(() => vi.clearAllMocks())

  it('menampilkan "Menyiapkan desa…" sampai peta siap, lalu tombol kamera', async () => {
    let resolve
    createWorld.mockReturnValue(new Promise((r) => (resolve = r)))
    render(<WorldPage />, { wrapper: MemoryRouter })
    expect(screen.getByRole('heading', { level: 1, name: 'Dunia Shinobi' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Menyiapkan desa…')
    expect(screen.queryByRole('button', { name: 'Perbesar' })).not.toBeInTheDocument()

    await act(async () => resolve(fakeWorld()))
    expect(screen.queryByText('Menyiapkan desa…')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Perbesar' })).toBeInTheDocument()
  })

  it('tombol kamera menggerakkan peta; keluar halaman membersihkan peta', async () => {
    const world = fakeWorld()
    createWorld.mockResolvedValue(world)
    const { unmount } = render(<WorldPage />, { wrapper: MemoryRouter })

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

  it('tombol Masuk admin; bila sudah login menjadi Dashboard admin', async () => {
    createWorld.mockResolvedValue(fakeWorld())
    const { unmount } = render(<WorldPage />, { wrapper: MemoryRouter })
    expect(screen.getByRole('link', { name: 'Masuk admin' })).toHaveAttribute('href', '/login')
    await screen.findByRole('button', { name: 'Perbesar' })
    unmount()
    render(<WorldPage signedIn />, { wrapper: MemoryRouter })
    expect(screen.getByRole('link', { name: 'Dashboard admin' })).toHaveAttribute('href', '/admin')
    await screen.findByRole('button', { name: 'Perbesar' })
  })

  it('petunjuk hilang setelah peta disentuh', async () => {
    createWorld.mockResolvedValue(fakeWorld())
    render(<WorldPage />, { wrapper: MemoryRouter })
    expect(await screen.findAllByText(/seret untuk memutar/i)).not.toHaveLength(0)
    fireEvent.pointerDown(screen.getByRole('region', { name: 'Peta desa' }))
    expect(screen.queryAllByText(/seret untuk memutar/i)).toHaveLength(0)
  })

  it('memuat data shinobi lalu menaruh avatarnya di peta', async () => {
    const world = fakeWorld()
    createWorld.mockResolvedValue(world)
    render(<WorldPage />, { wrapper: MemoryRouter })
    await waitFor(() => expect(world.setShinobis).toHaveBeenCalledWith(SHINOBIS))
    expect(apiGet).toHaveBeenCalledWith('/public/shinobis')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('ringkasan desa tampil setelah data termuat: total + per peringkat', async () => {
    createWorld.mockResolvedValue(fakeWorld())
    render(<WorldPage />, { wrapper: MemoryRouter })
    const totals = await screen.findByRole('list', { name: 'Total' })
    expect(totals).toHaveTextContent('1shinobi1desa0klan')
    expect(screen.getByRole('list', { name: 'Shinobi per peringkat' })).toHaveTextContent('Genin1')
  })

  it('ringkasan gagal dimuat: pesan di panel, peta tetap bisa dipakai', async () => {
    createWorld.mockResolvedValue(fakeWorld())
    serve(() => SHINOBIS, {}, () => { throw new Error('HTTP 500') })
    render(<WorldPage />, { wrapper: MemoryRouter })
    expect(await screen.findByRole('alert')).toHaveTextContent(/ringkasan gagal dimuat/i)
    expect(screen.getByRole('button', { name: 'Perbesar' })).toBeInTheDocument()
  })

  it('belum ada shinobi: peta tetap tampil tanpa pesan error', async () => {
    const world = fakeWorld()
    createWorld.mockResolvedValue(world)
    serve(() => [])
    render(<WorldPage />, { wrapper: MemoryRouter })
    await waitFor(() => expect(world.setShinobis).toHaveBeenCalledWith([]))
    expect(screen.getByRole('button', { name: 'Perbesar' })).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('data shinobi gagal dimuat: pesan jelas, peta tetap bisa dipakai', async () => {
    createWorld.mockResolvedValue(fakeWorld())
    apiGet.mockRejectedValue(new Error('HTTP 500'))
    render(<WorldPage />, { wrapper: MemoryRouter })
    expect(await screen.findByRole('alert')).toHaveTextContent(/data shinobi gagal dimuat/i)
    expect(screen.queryByText(/HTTP 500/)).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Perbesar' })).toBeInTheDocument()
  })

  it('sinkronisasi gagal 3x setelah berhasil: pesan terputus, lalu hilang saat pulih', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const world = fakeWorld()
    createWorld.mockResolvedValue(world)
    render(<WorldPage />, { wrapper: MemoryRouter })
    await waitFor(() => expect(world.setShinobis).toHaveBeenCalledWith(SHINOBIS))

    apiGet.mockRejectedValue(new Error('HTTP 500'))
    for (let i = 0; i < 3; i++) await act(async () => vi.advanceTimersByTime(10_000))
    expect(screen.getByRole('alert')).toHaveTextContent(/sinkronisasi terputus/i)

    serve(() => SHINOBIS)
    await act(async () => vi.advanceTimersByTime(10_000))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    vi.useRealTimers()
  })

  describe('kartu profil', () => {
    const RAIDEN = {
      id: 1, name: 'Raiden', signature_jutsu: 'Tebasan Petir', bio: null, photo_url: null,
      village: { id: 1, name: 'Daun' }, clan: null, rank: { id: 1, name: 'Genin', level: 1 }, elements: [],
    }
    let list, world

    // Buka halaman, tunggu avatar dimuat, lalu "klik" avatar lewat onPick dari createWorld.
    async function openWorld() {
      serve(() => list)
      return openWorldWith()
    }
    async function openWorldWith() {
      list = [RAIDEN]
      world = fakeWorld()
      createWorld.mockResolvedValue(world)
      render(<WorldPage />, { wrapper: MemoryRouter })
      await waitFor(() => expect(world.setShinobis).toHaveBeenCalledWith(list))
      return (id) => act(() => createWorld.mock.calls[0][1].onPick(id))
    }
    const panel = () => screen.queryByRole('complementary', { name: 'Raiden' })

    it('klik avatar membuka panel + menyorot avatar; klik area kosong menutup', async () => {
      const pick = await openWorld()
      await pick(1)
      expect(panel()).toHaveTextContent('Tebasan Petir')
      expect(world.selectShinobi).toHaveBeenLastCalledWith(1)
      await pick(null)
      expect(panel()).not.toBeInTheDocument()
      expect(world.selectShinobi).toHaveBeenLastCalledWith(null)
    })


    it('kartu baca-saja: tanpa tombol Ubah/Hapus', async () => {
      const pick = await openWorld()
      await pick(1)
      expect(panel()).toBeInTheDocument()
      expect(screen.queryByRole('button', { name: 'Ubah' })).not.toBeInTheDocument()
      expect(screen.queryByRole('button', { name: 'Hapus' })).not.toBeInTheDocument()
    })

    it('data diubah admin → avatar dan ringkasan ikut berubah saat polling berikutnya', async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true })
      let total = 1
      serve(() => list, {}, () => ({ ...STATS, totals: { ...STATS.totals, shinobi: total } }))
      await openWorldWith()
      expect(await screen.findByRole('list', { name: 'Total' })).toHaveTextContent('1shinobi')
      list = []
      total = 0
      await act(async () => vi.advanceTimersByTime(10_000))
      expect(world.setShinobis).toHaveBeenLastCalledWith([])
      expect(screen.getByRole('list', { name: 'Total' })).toHaveTextContent('0shinobi')
      vi.useRealTimers()
    })

    it('Esc menutup panel', async () => {
      const pick = await openWorld()
      await pick(1)
      fireEvent.keyDown(document, { key: 'Escape' })
      expect(panel()).not.toBeInTheDocument()
    })



    it('shinobi terpilih dihapus di tab lain → panel tertutup saat data berikutnya tiba', async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true })
      const pick = await openWorld()
      await pick(1)
      list = []
      await act(async () => vi.advanceTimersByTime(10_000))
      expect(panel()).not.toBeInTheDocument()
      vi.useRealTimers()
    })
  })

  it('browser tanpa WebGL: pesan jelas, tanpa tombol kamera', () => {
    supportsWebGL.mockReturnValue(false)
    render(<WorldPage />, { wrapper: MemoryRouter })
    expect(screen.getByRole('alert')).toHaveTextContent(/belum mendukung tampilan 3D/i)
    expect(createWorld).not.toHaveBeenCalled()
    expect(screen.queryByRole('button', { name: 'Perbesar' })).not.toBeInTheDocument()
  })

  it('peta gagal dibuat: pesan jelas', async () => {
    createWorld.mockRejectedValue(new Error('context lost'))
    render(<WorldPage />, { wrapper: MemoryRouter })
    expect(await screen.findByRole('alert')).toHaveTextContent(/peta gagal dimuat/i)
    expect(screen.queryByText(/context lost/)).not.toBeInTheDocument()
  })
})
