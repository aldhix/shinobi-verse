import * as THREE from 'three'

// Pointer bergeser kurang dari ini (px) antara tekan dan lepas = klik, bukan seret kamera.
export const CLICK_SLOP = 5

// Id shinobi dari bagian avatar yang terkena: naik ke induk sampai ketemu userData.shinobiId.
export function idFromObject(object) {
  for (let o = object; o; o = o.parent) if (o.userData.shinobiId != null) return o.userData.shinobiId
  return null
}

// Klik kiri/sentuh pada kanvas → onPick(id shinobi) atau onPick(null) bila area kosong.
// Mengembalikan fungsi untuk berhenti mendengar.
export function createPicker(dom, camera, root, onPick) {
  const raycaster = new THREE.Raycaster()
  const pointer = new THREE.Vector2()
  let down = null
  const pressed = new Set() // pointer yang sedang menekan; dua jari (cubit/geser) bukan klik

  const onDown = (e) => {
    pressed.add(e.pointerId)
    down = e.button === 0 && pressed.size === 1 ? { x: e.clientX, y: e.clientY } : null
  }
  const onUp = (e) => {
    pressed.delete(e.pointerId)
    if (!down) return
    const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y)
    down = null
    if (moved >= CLICK_SLOP) return
    const rect = dom.getBoundingClientRect()
    pointer.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1)
    raycaster.setFromCamera(pointer, camera)
    const hit = raycaster.intersectObject(root, true).find((h) => idFromObject(h.object) != null)
    onPick(hit ? idFromObject(hit.object) : null)
  }

  const onCancel = (e) => {
    pressed.delete(e.pointerId)
    down = null
  }

  dom.addEventListener('pointerdown', onDown)
  dom.addEventListener('pointerup', onUp)
  dom.addEventListener('pointercancel', onCancel)
  return () => {
    dom.removeEventListener('pointerdown', onDown)
    dom.removeEventListener('pointerup', onUp)
    dom.removeEventListener('pointercancel', onCancel)
  }
}
