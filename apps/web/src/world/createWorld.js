import * as THREE from 'three'
import { CSS2DRenderer } from 'three/examples/jsm/renderers/CSS2DRenderer.js'
import { createAvatarLayer } from './avatars'
import { buildScene } from './buildScene'
import { createCameraRig } from './cameraRig'
import { createPicker } from './picker'

// Pasang dunia 3D ke elemen container: renderer + scene + kamera + loop gambar + resize.
// onPick(id | null): klik pada avatar (id shinobi) atau area kosong (null).
// Mengembalikan kontrol kamera, setShinobis, selectShinobi, dan dispose() untuk membersihkan semuanya.
export async function createWorld(container, { onPick = () => {} } = {}) {
  const width = container.clientWidth || 1
  const height = container.clientHeight || 1

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.setSize(width, height)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.domElement.style.display = 'block'

  const { scene, dispose: disposeScene } = buildScene()
  const rig = createCameraRig(renderer.domElement, width, height)
  const avatars = createAvatarLayer(scene)
  const stopPicking = createPicker(renderer.domElement, rig.camera, avatars.group, onPick)

  // Label nama (HTML) di atas kanvas; tidak menangkap klik agar kontrol kamera tetap jalan.
  const labels = new CSS2DRenderer()
  labels.setSize(width, height)
  Object.assign(labels.domElement.style, { position: 'absolute', inset: '0', pointerEvents: 'none' })
  const timer = new THREE.Timer()

  function dispose() {
    renderer.setAnimationLoop(null)
    stopPicking()
    observer.disconnect()
    rig.dispose()
    avatars.dispose()
    labels.domElement.remove()
    disposeScene()
    renderer.dispose()
    renderer.forceContextLoss()
    renderer.domElement.remove()
  }

  const observer = new ResizeObserver(([entry]) => {
    const { width: w, height: h } = entry.contentRect
    if (w === 0 || h === 0) return
    renderer.setSize(w, h)
    rig.resize(w, h)
    labels.setSize(w, h)
  })

  try {
    // Kompilasi shader dulu agar frame pertama tidak tersendat.
    await renderer.compileAsync(scene, rig.camera)
  } catch (error) {
    dispose()
    throw error
  }

  container.appendChild(renderer.domElement)
  container.appendChild(labels.domElement)
  observer.observe(container)
  renderer.setAnimationLoop((time) => {
    timer.update(time)
    avatars.update(Math.min(timer.getDelta(), 0.1)) // tab kembali aktif: jangan melompat jauh
    rig.update()
    renderer.render(scene, rig.camera)
    labels.render(scene, rig.camera)
  })

  return { zoomBy: rig.zoomBy, rotateBy: rig.rotateBy, reset: rig.reset, setShinobis: avatars.set, selectShinobi: avatars.select, dispose }
}
