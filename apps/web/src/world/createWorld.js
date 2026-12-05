import * as THREE from 'three'
import { buildScene } from './buildScene'
import { createCameraRig } from './cameraRig'

// Pasang dunia 3D ke elemen container: renderer + scene + kamera + loop gambar + resize.
// Mengembalikan kontrol kamera dan dispose() untuk membersihkan semuanya.
export async function createWorld(container) {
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

  function dispose() {
    renderer.setAnimationLoop(null)
    observer.disconnect()
    rig.dispose()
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
  })

  try {
    // Kompilasi shader dulu agar frame pertama tidak tersendat.
    await renderer.compileAsync(scene, rig.camera)
  } catch (error) {
    dispose()
    throw error
  }

  container.appendChild(renderer.domElement)
  observer.observe(container)
  renderer.setAnimationLoop(() => {
    rig.update()
    renderer.render(scene, rig.camera)
  })

  return { zoomBy: rig.zoomBy, rotateBy: rig.rotateBy, reset: rig.reset, dispose }
}
