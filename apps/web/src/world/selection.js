import * as THREE from 'three'

// Cincin sorot di tanah di bawah avatar yang sedang dibuka kartunya.
const COLOR = '#f2c14e' // lentera

export function createSelectionRing(scene) {
  const geometry = new THREE.RingGeometry(0.32, 0.42, 24).rotateX(-Math.PI / 2)
  const material = new THREE.MeshBasicMaterial({ color: COLOR, transparent: true, opacity: 0.9, depthWrite: false })
  const ring = new THREE.Mesh(geometry, material)
  ring.name = 'selection'
  ring.visible = false
  scene.add(ring)

  // Ikuti titik (x, z) atau sembunyikan bila null; berdenyut pelan agar mudah ditemukan.
  function follow(point, time = 0) {
    ring.visible = point != null
    if (!point) return
    ring.position.set(point.x, 0.02, point.z)
    ring.scale.setScalar(1 + Math.sin(time * 4) * 0.06)
  }

  function dispose() {
    scene.remove(ring)
    geometry.dispose()
    material.dispose()
  }

  return { follow, dispose }
}
