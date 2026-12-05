import * as THREE from 'three'

// Avatar ninja low-poly prosedural. Menghadap +z, alas di y=0, tinggi ±0.85 unit.
// Geometri & material dibuat sekali per kit; warna jubah mengikuti desa.

// Warna jubah per desa (redup agar serasi dengan senja; tidak memakai merah bara milik gerbang).
const ROBES = ['#3f5f8a', '#5f7a3c', '#7a4f7c', '#2f6f6a', '#8a6a3a', '#5a5f75', '#7c4848', '#3d6f45']
const NO_VILLAGE = '#6b6b6b'

const COLORS = {
  skin: '#e2b894',
  hair: '#1d1a22',
  wrap: '#2a2730', // celana & pembalut kaki
  band: '#44464f', // kain ikat kepala
  plate: '#c9ccd3', // pelat logam ikat kepala
  scarf: '#b8452a',
}

const SHADOW_PARTS = new Set(['robe', 'head', 'leg'])

const box = (w, h, d, y = 0) => new THREE.BoxGeometry(w, h, d).translate(0, y, 0)

export const villageColor = (villageId) =>
  villageId == null ? NO_VILLAGE : ROBES[Math.abs(Number(villageId)) % ROBES.length]

export function createAvatarKit() {
  const mat = (color) => new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.9, metalness: 0 })
  const mats = Object.fromEntries(Object.entries(COLORS).map(([k, c]) => [k, mat(c)]))
  mats.plate.metalness = 0.6
  mats.plate.roughness = 0.4
  const robes = new Map()
  const robeMat = (color) => robes.get(color) ?? robes.set(color, mat(color)).get(color)

  // Kaki & lengan menggantung dari titik putar (pinggul/bahu) di y=0 lokal.
  const geo = {
    leg: box(0.11, 0.32, 0.12, -0.16),
    arm: box(0.08, 0.28, 0.09, -0.14),
    hand: box(0.07, 0.06, 0.07, -0.3),
    robe: new THREE.CylinderGeometry(0.15, 0.2, 0.36, 6).translate(0, 0.18, 0),
    belt: new THREE.CylinderGeometry(0.205, 0.205, 0.05, 6),
    head: new THREE.IcosahedronGeometry(0.13, 0),
    hair: new THREE.ConeGeometry(0.13, 0.12, 5).translate(0, 0.06, 0),
    band: new THREE.CylinderGeometry(0.135, 0.135, 0.045, 8),
    plate: box(0.1, 0.05, 0.02),
    scarf: new THREE.TorusGeometry(0.12, 0.035, 4, 8).rotateX(Math.PI / 2),
    tail: box(0.05, 0.02, 0.22, 0).translate(0, 0, -0.11),
    hit: new THREE.CylinderGeometry(0.4, 0.4, 1.1, 6).translate(0, 0.55, 0),
  }
  mats.hit = new THREE.MeshBasicMaterial({ visible: false }) // tak digambar, tetap kena raycast

  const part = (name, g, m, x = 0, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(geo[g], m)
    mesh.name = name
    mesh.position.set(x, y, z)
    mesh.castShadow = SHADOW_PARTS.has(g) // bagian kecil tanpa bayangan: hemat GPU saat avatar banyak
    return mesh
  }
  const pivot = (name, x, y, ...children) => {
    const g = new THREE.Group()
    g.name = name
    g.position.set(x, y, 0)
    g.add(...children)
    return g
  }

  function create(villageId) {
    const robe = robeMat(villageColor(villageId))
    const body = new THREE.Group()
    body.name = 'body'
    body.add(
      part('robe', 'robe', robe, 0, 0.32),
      part('belt', 'belt', mats.wrap, 0, 0.36),
      pivot('armL', 0.19, 0.64, part('', 'arm', robe), part('', 'hand', mats.skin)),
      pivot('armR', -0.19, 0.64, part('', 'arm', robe), part('', 'hand', mats.skin)),
      part('scarf', 'scarf', mats.scarf, 0, 0.67),
      part('scarfTail', 'tail', mats.scarf, 0.04, 0.67, -0.1),
      part('head', 'head', mats.skin, 0, 0.8),
      part('hair', 'hair', mats.hair, 0, 0.84, -0.01),
      part('headband', 'band', mats.band, 0, 0.83),
      part('plate', 'plate', mats.plate, 0, 0.83, 0.13),
    )
    const avatar = new THREE.Group()
    avatar.userData.type = 'avatar'
    avatar.add(
      pivot('legL', 0.07, 0.32, part('', 'leg', mats.wrap)),
      pivot('legR', -0.07, 0.32, part('', 'leg', mats.wrap)),
      body,
      part('hit', 'hit', mats.hit), // area klik lebih besar dari tubuh: avatar kecil tetap mudah diklik
    )
    return avatar
  }

  function dispose() {
    for (const item of [...Object.values(geo), ...Object.values(mats), ...robes.values()]) item.dispose()
  }

  return { create, dispose }
}

// Atur pose per frame. phase = waktu berjalan (detik) milik walker.
export function poseAvatar(avatar, mode, phase) {
  const [legL, legR, body, armL, armR, tail] = ['legL', 'legR', 'body', 'armL', 'armR', 'scarfTail']
    .map((name) => avatar.getObjectByName(name))
  if (mode === 'walk') {
    const s = Math.sin(phase * Math.PI * 2 * 1.6)
    legL.rotation.x = s * 0.6
    legR.rotation.x = -s * 0.6
    armL.rotation.x = -s * 0.5
    armR.rotation.x = s * 0.5
    body.position.y = Math.abs(s) * 0.03
    tail.rotation.x = 0.1 + Math.abs(s) * 0.25 // syal berkibar ke belakang
  } else {
    legL.rotation.x = legR.rotation.x = armL.rotation.x = armR.rotation.x = 0
    body.position.y = (Math.sin(phase * 2) + 1) * 0.008 // napas pelan
    tail.rotation.x = -0.9 + Math.sin(phase * 1.3) * 0.08 // syal menjuntai
  }
}
