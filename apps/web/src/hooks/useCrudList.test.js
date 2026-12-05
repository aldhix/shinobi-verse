import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, renderHook, waitFor } from '@testing-library/react'
import useCrudList from './useCrudList'
import { apiDelete, apiGet } from '../lib/api'
import { notifyChange } from '../lib/sync'

vi.mock('../lib/api', () => ({ apiGet: vi.fn(), apiDelete: vi.fn() }))
vi.mock('../lib/sync', () => ({ notifyChange: vi.fn() }))

describe('useCrudList', () => {
  afterEach(() => vi.clearAllMocks())

  it('simpan dan hapus mengabari tab lain lewat endpoint-nya', async () => {
    apiGet.mockResolvedValue([{ id: 1, name: 'Raiden' }])
    apiDelete.mockResolvedValue(null)
    const { result } = renderHook(() => useCrudList('/shinobis', { label: 'Shinobi' }))
    await waitFor(() => expect(result.current.rows).toHaveLength(1))
    expect(notifyChange).not.toHaveBeenCalled() // memuat saja bukan perubahan

    act(() => result.current.saved({ id: 2, name: 'Tobi' }))
    expect(notifyChange).toHaveBeenLastCalledWith('/shinobis')

    act(() => result.current.askDelete({ id: 1, name: 'Raiden' }))
    await act(() => result.current.remove())
    expect(notifyChange).toHaveBeenCalledTimes(2)
    expect(result.current.rows.map((r) => r.id)).toEqual([2])
  })
})
