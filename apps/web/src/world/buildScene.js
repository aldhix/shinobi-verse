import * as THREE from 'three'
import { GRID, OBJECTS, PLAZA, RIVER, ROAD, objectCenter, tileCenter } from './layout'
import { createKit } from './models'

export const SKY = '#141c2d'

// Kotak tipis di atas tanah untuk persegi panjang petak (jalan, alun-alun, tepian).
function slab(rect, height, top, material) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(rect.w, height, rect.d), material)
  mesh.position.set(rect.x + rect.w / 2 - GRID / 2, top - height / 2, rect.z + rect.d / 2 - GRID / 2)
  mesh.receiveShadow = true
  return mesh
}

function buildGround(kit) {
  const { mats } = kit
  const ground = new THREE.Group()
  const riverEnd = RIVER.z + RIVER.depth
  // Daratan utara & selatan sungai: rumput di atas, tanah di bawah (pulau melayang).
  for (const land of [{ x: 0, z: 0, w: GRID, d: RIVER.z }, { x: 0, z: riverEnd, w: GRID, d: GRID - riverEnd }]) {
    ground.add(slab(land, 0.2, 0, mats.grass), slab(land, 1.2, -0.2, mats.earth))
  }
  const riverRect = { x: 0, z: RIVER.z, w: GRID, d: RIVER.depth }
  ground.add(slab(riverRect, 0.4, -1.0, mats.stoneDark), slab(riverRect, 0.75, -0.3, mats.water))
  // Jalan (terpotong sungai) + alun-alun batu
  ground.add(
    slab({ ...ROAD, d: RIVER.z - ROAD.z }, 0.04, 0.02, mats.earth),
    slab({ ...ROAD, z: riverEnd, d: GRID - riverEnd }, 0.04, 0.02, mats.earth),
    slab(PLAZA, 0.05, 0.03, mats.stone),
  )
  return ground
}

function buildTrees(kit) {
  const trees = OBJECTS.filter((o) => o.type === 'tree')
  const meshes = [
    new THREE.InstancedMesh(kit.geo.trunk, kit.mats.trunk, trees.length),
    new THREE.InstancedMesh(kit.geo.foliage, kit.mats.leaf, trees.length),
  ]
  const m = new THREE.Matrix4()
  const q = new THREE.Quaternion()
  trees.forEach((t, i) => {
    const { x, z } = tileCenter(t.x, t.z)
    const s = 0.85 + ((i * 37) % 30) / 100 // variasi tinggi tetap (tanpa acak)
    m.compose(new THREE.Vector3(x, 0, z), q.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, t.rot), new THREE.Vector3(s, s, s))
    meshes.forEach((mesh) => mesh.setMatrixAt(i, m))
  })
  for (const mesh of meshes) {
    mesh.userData.type = 'tree'
    mesh.castShadow = true
  }
  return meshes
}

function buildLights() {
  const hemi = new THREE.HemisphereLight('#7083b8', '#2a2233', 1.1)
  // Matahari senja: rendah dari barat, hangat, membuat bayangan panjang.
  const sun = new THREE.DirectionalLight('#ffb27a', 2.4)
  sun.userData.type = 'sun'
  sun.position.set(-16, 11, 6)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 50 })
  sun.shadow.bias = -0.0008
  return [hemi, sun]
}

// Cahaya lentera hanya di 4 sudut alun-alun (hemat GPU); lentera lain cukup bercahaya sendiri.
function lanternLights(lantern) {
  const corner = [PLAZA.x, PLAZA.x + PLAZA.w - 1].includes(lantern.x) && [PLAZA.z, PLAZA.z + PLAZA.d - 1].includes(lantern.z)
  if (!corner) return null
  const light = new THREE.PointLight('#f2c14e', 6, 5, 2)
  light.position.y = 0.9
  return light
}

export function buildScene() {
  const kit = createKit()
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(SKY)
  scene.fog = new THREE.Fog(SKY, 34, 80)

  scene.add(buildGround(kit), ...buildTrees(kit), ...buildLights())

  for (const obj of OBJECTS) {
    if (obj.type === 'tree') continue
    const model = kit[obj.type]()
    const { x, z } = objectCenter(obj)
    model.position.set(x, 0, z)
    model.rotation.y = obj.rot
    if (obj.type === 'lantern') {
      const light = lanternLights(obj)
      if (light) model.add(light)
    }
    scene.add(model)
  }

  function dispose() {
    const items = new Set()
    scene.traverse((o) => {
      if (o.geometry) items.add(o.geometry)
      if (o.material) items.add(o.material)
      if (o.isInstancedMesh) items.add(o)
    })
    for (const item of items) item.dispose()
  }

  return { scene, dispose }
}
