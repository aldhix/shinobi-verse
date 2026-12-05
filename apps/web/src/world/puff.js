import * as THREE from 'three'

// Kepulan asap low-poly singkat (gaya "muncul/menghilang" ninja) di sebuah titik.
export const PUFF_TIME = 0.6
const BLOBS = 7
const RISE = 0.5
const SPREAD = 0.45

export function createPuffLayer(scene, rand = Math.random) {
  const group = new THREE.Group()
  group.name = 'puffs'
  scene.add(group)
  const geometry = new THREE.IcosahedronGeometry(0.16, 0)
  const puffs = [] // { root, material, age }

  function spawn(x, z) {
    const material = new THREE.MeshStandardMaterial({
      color: '#e8e4dc', flatShading: true, roughness: 1, transparent: true, opacity: 0.85, depthWrite: false,
    })
    const root = new THREE.Group()
    root.position.set(x, 0.3, z)
    for (let i = 0; i < BLOBS; i++) {
      const blob = new THREE.Mesh(geometry, material)
      const angle = (i / BLOBS) * Math.PI * 2 + rand() * 0.6
      blob.userData.dir = new THREE.Vector3(Math.cos(angle), 0.4 + rand() * 0.6, Math.sin(angle))
      blob.rotation.set(rand() * 3, rand() * 3, 0)
      root.add(blob)
    }
    group.add(root)
    puffs.push({ root, material, age: 0 })
    apply(puffs.at(-1))
  }

  function apply({ root, material, age }) {
    const t = Math.min(age / PUFF_TIME, 1)
    const out = 1 - (1 - t) ** 3 // cepat di awal, melambat di akhir
    root.children.forEach((blob) => {
      const { dir } = blob.userData
      blob.position.set(dir.x * SPREAD * out, dir.y * RISE * out, dir.z * SPREAD * out)
      blob.scale.setScalar(0.6 + out * 0.9)
    })
    material.opacity = 0.85 * (1 - t)
  }

  function update(dt) {
    for (let i = puffs.length - 1; i >= 0; i--) {
      const puff = puffs[i]
      puff.age += dt
      if (puff.age >= PUFF_TIME) {
        group.remove(puff.root)
        puff.material.dispose()
        puffs.splice(i, 1)
      } else apply(puff)
    }
  }

  function dispose() {
    puffs.forEach((p) => p.material.dispose())
    puffs.length = 0
    scene.remove(group)
    geometry.dispose()
  }

  return { group, spawn, update, dispose }
}
