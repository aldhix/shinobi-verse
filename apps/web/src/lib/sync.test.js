import { describe, expect, it, vi } from 'vitest'
import { notifyChange, onChange } from './sync'

const nextMessage = () => new Promise((r) => setTimeout(r, 20))

describe('sync antar-tab', () => {
  it('pendengar endpoint yang sama menerima kabar, endpoint lain tidak', async () => {
    const shinobi = vi.fn()
    const villages = vi.fn()
    const stopA = onChange('/shinobis', shinobi)
    const stopB = onChange('/villages', villages)
    notifyChange('/shinobis')
    await nextMessage()
    expect(shinobi).toHaveBeenCalledTimes(1)
    expect(villages).not.toHaveBeenCalled()
    stopA()
    stopB()
  })

  it('setelah berhenti, kabar tidak diterima lagi', async () => {
    const cb = vi.fn()
    const stop = onChange('/shinobis', cb)
    stop()
    notifyChange('/shinobis')
    await nextMessage()
    expect(cb).not.toHaveBeenCalled()
  })
})
