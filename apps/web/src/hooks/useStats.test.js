import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import useStats from './useStats'
import { apiGet } from '../lib/api'

vi.mock('../lib/api', () => ({ apiGet: vi.fn() }))

const STATS = { totals: { shinobi: 2, villages: 1, clans: 1 }, ranks: [{ id: 1, name: 'Genin', level: 1, count: 2 }] }
const flush = () => act(async () => {})

describe('useStats', () => {
  beforeEach(() => {
    apiGet.mockResolvedValue(STATS)
  })
  afterEach(() => vi.clearAllMocks())

  it('tanpa sinyal belum memuat', () => {
    const { result } = renderHook(() => useStats(null))
    expect(apiGet).not.toHaveBeenCalled()
    expect(result.current).toEqual({ stats: null, error: false })
  })

  it('memuat /stats dan memuat ulang setiap sinyal berubah', async () => {
    const { result, rerender } = renderHook(({ signal }) => useStats(signal), { initialProps: { signal: [] } })
    await flush()
    expect(apiGet).toHaveBeenCalledWith('/stats')
    expect(result.current.stats).toEqual(STATS)

    rerender({ signal: [] }) // daftar baru dari sync = sinyal baru
    await flush()
    expect(apiGet).toHaveBeenCalledTimes(2)
  })

  it('bisa memakai endpoint publik', async () => {
    renderHook(() => useStats(true, '/public/stats'))
    await flush()
    expect(apiGet).toHaveBeenCalledWith('/public/stats')
  })

  it('gagal → error, data lama tetap; berhasil lagi → error hilang', async () => {
    const { result, rerender } = renderHook(({ signal }) => useStats(signal), { initialProps: { signal: [] } })
    await flush()
    apiGet.mockRejectedValueOnce(new Error('500'))
    rerender({ signal: [] })
    await flush()
    expect(result.current).toEqual({ stats: STATS, error: true })

    rerender({ signal: [] })
    await flush()
    expect(result.current.error).toBe(false)
  })

  it('jawaban lama yang datang terlambat diabaikan', async () => {
    let resolveOld
    apiGet.mockReturnValueOnce(new Promise((r) => (resolveOld = r)))
    const { result, rerender } = renderHook(({ signal }) => useStats(signal), { initialProps: { signal: [] } })
    rerender({ signal: [] })
    await flush()
    await act(async () => resolveOld({ totals: { shinobi: 99 }, ranks: [] }))
    expect(result.current.stats).toEqual(STATS)
  })
})
