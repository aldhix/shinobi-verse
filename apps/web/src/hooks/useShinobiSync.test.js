import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import useShinobiSync, { POLL_MS } from './useShinobiSync'
import { apiGet } from '../lib/api'
import { onChange } from '../lib/sync'

vi.mock('../lib/api', () => ({ apiGet: vi.fn() }))
vi.mock('../lib/sync', () => ({ onChange: vi.fn() }))

const LIST = [{ id: 1, name: 'Raiden' }]
const flush = () => act(async () => {})
const tick = (ms = POLL_MS) => act(async () => vi.advanceTimersByTime(ms))
const setHidden = (hidden) => {
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden })
  document.dispatchEvent(new Event('visibilitychange'))
}

describe('useShinobiSync', () => {
  let world, changed, stop
  beforeEach(() => {
    vi.useFakeTimers()
    world = { setShinobis: vi.fn() }
    stop = vi.fn()
    onChange.mockImplementation((endpoint, cb) => ((changed = cb), stop))
    apiGet.mockResolvedValue(LIST)
  })
  afterEach(() => {
    setHidden(false)
    vi.useRealTimers()
    vi.clearAllMocks()
  })

  it('tanpa world belum memuat apa pun', () => {
    renderHook(() => useShinobiSync(null))
    expect(apiGet).not.toHaveBeenCalled()
  })

  it('memuat saat siap, lalu mengulang tiap 10 detik', async () => {
    renderHook(() => useShinobiSync(world))
    await flush()
    expect(world.setShinobis).toHaveBeenCalledWith(LIST)
    await tick()
    await tick()
    expect(apiGet).toHaveBeenCalledTimes(3)
    expect(apiGet).toHaveBeenCalledWith('/public/shinobis')
  })

  it('kabar dari tab lain langsung memuat ulang', async () => {
    renderHook(() => useShinobiSync(world))
    await flush()
    expect(onChange).toHaveBeenCalledWith('/shinobis', expect.any(Function))
    await act(async () => changed())
    expect(apiGet).toHaveBeenCalledTimes(2)
  })

  it('tab tersembunyi: polling berhenti; terlihat lagi: langsung memuat', async () => {
    renderHook(() => useShinobiSync(world))
    await flush()
    setHidden(true)
    await tick(POLL_MS * 3)
    expect(apiGet).toHaveBeenCalledTimes(1)
    await act(async () => setHidden(false))
    expect(apiGet).toHaveBeenCalledTimes(2)
  })

  it('muat pertama gagal → "load"; gagal 3x setelah pernah berhasil → "lost"; pulih → null', async () => {
    apiGet.mockRejectedValueOnce(new Error('500'))
    const { result } = renderHook(() => useShinobiSync(world))
    await flush()
    expect(result.current.problem).toBe('load')

    await tick() // berhasil
    expect(result.current.problem).toBe(null)
    apiGet.mockRejectedValue(new Error('500'))
    await tick()
    await tick()
    expect(result.current.problem).toBe(null) // 2x gagal: masih diam
    await tick()
    expect(result.current.problem).toBe('lost')
    expect(world.setShinobis).toHaveBeenCalledTimes(1) // avatar lama dibiarkan

    apiGet.mockResolvedValue(LIST)
    await tick()
    expect(result.current.problem).toBe(null)
  })

  it('mengembalikan daftar terbaru untuk kartu profil', async () => {
    const { result } = renderHook(() => useShinobiSync(world))
    expect(result.current.list).toBe(null)
    await flush()
    expect(result.current.list).toEqual(LIST)
  })

  it('refresh(): muat ulang segera; bila sedang memuat, diulang sesudahnya (data tidak basi)', async () => {
    let finish
    apiGet.mockReturnValueOnce(new Promise((r) => (finish = r)))
    const { result } = renderHook(() => useShinobiSync(world))
    const fresh = [{ id: 1, name: 'Raiden Baru' }]
    apiGet.mockResolvedValue(fresh)
    await act(async () => { result.current.refresh() }) // datang saat muat pertama belum selesai
    await act(async () => finish(LIST))
    await flush()
    expect(apiGet).toHaveBeenCalledTimes(2)
    expect(result.current.list).toEqual(fresh)
  })

  it('keluar halaman: timer dan pendengar dihentikan', async () => {
    const { unmount } = renderHook(() => useShinobiSync(world))
    await flush()
    unmount()
    expect(stop).toHaveBeenCalled()
    await tick(POLL_MS * 2)
    expect(apiGet).toHaveBeenCalledTimes(1)
  })
})
