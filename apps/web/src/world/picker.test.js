import { describe, expect, it, vi } from 'vitest'
import * as THREE from 'three'
import { CLICK_SLOP, createPicker, idFromObject } from './picker'

// Kamera ortografis dari atas, layar 200×200 px: x dunia -10..10 ↔ px 0..200.
function setup() {
  const camera = new THREE.OrthographicCamera(-10, 10, 10, -10, 0.1, 100)
  camera.position.set(0, 50, 0)
  camera.lookAt(0, 0, 0)
  camera.updateMatrixWorld()
  const root = new THREE.Group()
  const avatar = new THREE.Group()
  avatar.userData.shinobiId = 7
  avatar.add(new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2)))
  root.add(avatar)
  root.updateMatrixWorld()
  const dom = document.createElement('div')
  dom.getBoundingClientRect = () => ({ left: 0, top: 0, width: 200, height: 200 })
  const onPick = vi.fn()
  const stop = createPicker(dom, camera, root, onPick)
  const press = (x, y, x2 = x, y2 = y, button = 0) => {
    dom.dispatchEvent(new MouseEvent('pointerdown', { clientX: x, clientY: y, button }))
    dom.dispatchEvent(new MouseEvent('pointerup', { clientX: x2, clientY: y2, button }))
  }
  return { onPick, press, stop, dom }
}

describe('idFromObject', () => {
  it('naik ke induk sampai menemukan id shinobi', () => {
    const avatar = new THREE.Group()
    avatar.userData.shinobiId = 3
    const arm = new THREE.Mesh()
    avatar.add(new THREE.Group().add(arm))
    expect(idFromObject(arm)).toBe(3)
    expect(idFromObject(new THREE.Mesh())).toBeNull()
  })
})

describe('createPicker', () => {
  it('klik di atas avatar → id shinobi', () => {
    const { onPick, press } = setup()
    press(100, 100)
    expect(onPick).toHaveBeenCalledWith(7)
  })

  it('klik di area kosong → null', () => {
    const { onPick, press } = setup()
    press(20, 20)
    expect(onPick).toHaveBeenCalledWith(null)
  })

  it('seret (geser ≥ batas) tidak dihitung klik', () => {
    const { onPick, press } = setup()
    press(100, 100, 100 + CLICK_SLOP, 100)
    expect(onPick).not.toHaveBeenCalled()
  })

  it('sentuhan dua jari (cubit) tidak dihitung klik', () => {
    const { onPick, dom } = setup()
    const ev = (type) => new MouseEvent(type, { clientX: 100, clientY: 100, button: 0 })
    const fire = (type, pointerId) => {
      const e = ev(type)
      Object.defineProperty(e, 'pointerId', { value: pointerId })
      dom.dispatchEvent(e)
    }
    fire('pointerdown', 1)
    fire('pointerdown', 2)
    fire('pointerup', 2)
    fire('pointerup', 1)
    expect(onPick).not.toHaveBeenCalled()
  })

  it('klik kanan diabaikan; setelah dilepas tidak lagi mendengar', () => {
    const { onPick, press, stop } = setup()
    press(100, 100, 100, 100, 2)
    stop()
    press(100, 100)
    expect(onPick).not.toHaveBeenCalled()
  })
})
