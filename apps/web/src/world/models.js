import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// Model low-poly prosedural (tanpa file model). Tiap model berpusat di (0,0), alas di y=0.
// Geometri & material dibuat sekali per kit lalu dipakai bersama semua salinan.

export const PALETTE = {
  grass: '#4d7059',
  earth: '#8b7155',
  stone: '#8e8878',
  stoneDark: '#5d5a55',
  water: '#2d4d72',
  plaster: '#ddd2ba',
  timber: '#4b3628',
  roof: '#2e3850',
  accent: '#c9542b', // merah bara: hanya gerbang & menara
  lantern: '#f2c14e',
  leaf: '#386650',
  trunk: '#5b3e2c',
}

// Atap pelana: prisma segitiga, panjang mengikuti sumbu z.
function gableGeometry(width, height, length) {
  const shape = new THREE.Shape([
    new THREE.Vector2(-width / 2, 0),
    new THREE.Vector2(width / 2, 0),
    new THREE.Vector2(0, height),
  ])
  const geo = new THREE.ExtrudeGeometry(shape, { depth: length, bevelEnabled: false })
  geo.translate(0, 0, -length / 2)
  return geo
}

// Atap limas 4 sisi (menara).
function hipGeometry(radius, height) {
  const geo = new THREE.ConeGeometry(radius, height, 4, 1)
  geo.rotateY(Math.PI / 4)
  geo.translate(0, height / 2, 0)
  return geo
}

const box = (w, h, d) => new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0)

export function createKit() {
  const mat = (color, extra = {}) =>
    new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.95, metalness: 0, ...extra })

  const mats = Object.fromEntries(Object.entries(PALETTE).map(([k, c]) => [k, mat(c)]))
  mats.water = mat(PALETTE.water, { roughness: 0.4, emissive: '#16263d', emissiveIntensity: 0.6 })
  mats.glow = mat(PALETTE.lantern, { emissive: PALETTE.lantern, emissiveIntensity: 1.6 })

  const geo = {
    houseBase: box(1.8, 0.2, 1.8),
    houseWall: box(1.5, 0.9, 1.3),
    houseBand: box(1.56, 0.1, 1.36),
    houseDoor: box(0.06, 0.55, 0.42),
    houseRoof: gableGeometry(2.0, 0.75, 1.9),
    towerBase: box(3.6, 0.6, 3.6),
    towerTier1: box(2.8, 1.4, 2.8),
    towerRoof1: hipGeometry(2.5, 0.9),
    towerTier2: box(1.9, 1.1, 1.9),
    towerRoof2: hipGeometry(1.8, 1.0),
    towerPillar: box(0.18, 1.4, 0.18),
    spire: new THREE.ConeGeometry(0.12, 0.7, 4).translate(0, 0.35, 0),
    gatePost: box(0.32, 2.4, 0.32),
    gateBeam: box(4.4, 0.22, 0.4),
    gateTie: box(3.4, 0.14, 0.24),
    gateCap: gableGeometry(0.6, 0.25, 4.6).rotateY(Math.PI / 2),
    lanternPost: box(0.14, 0.7, 0.14),
    lanternBox: box(0.3, 0.34, 0.3),
    lanternCap: hipGeometry(0.28, 0.16),
    bridgeDeck: box(1.9, 0.16, 2.6),
    bridgeRail: box(0.1, 0.35, 2.6),
    trunk: new THREE.CylinderGeometry(0.08, 0.12, 0.5, 5).translate(0, 0.25, 0),
    foliage: mergeGeometries([
      new THREE.ConeGeometry(0.55, 0.9, 6).translate(0, 0.85, 0),
      new THREE.ConeGeometry(0.4, 0.75, 6).translate(0, 1.35, 0),
    ]),
  }

  const part = (g, m, x = 0, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(geo[g], mats[m])
    mesh.position.set(x, y, z)
    mesh.castShadow = true
    mesh.receiveShadow = true
    return mesh
  }
  const group = (type, ...children) => {
    const g = new THREE.Group()
    g.userData.type = type
    g.add(...children)
    return g
  }

  return {
    mats,
    geo,
    // Pintu menghadap +x sebelum diputar; atap memanjang searah z.
    house: () => group('house',
      part('houseBase', 'stoneDark'),
      part('houseWall', 'plaster', 0, 0.2),
      part('houseBand', 'timber', 0, 0.75),
      part('houseDoor', 'timber', 0.76, 0.2),
      part('houseRoof', 'roof', 0, 1.1),
    ),
    tower: () => {
      const pillars = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) =>
        part('towerPillar', 'accent', sx * 1.42, 0.6, sz * 1.42))
      return group('tower',
        part('towerBase', 'stone'),
        part('towerTier1', 'plaster', 0, 0.6),
        ...pillars,
        part('towerRoof1', 'roof', 0, 2.0),
        part('towerTier2', 'plaster', 0, 2.5),
        part('towerRoof2', 'accent', 0, 3.6),
        part('spire', 'timber', 0, 4.6),
      )
    },
    gate: () => group('gate',
      part('gatePost', 'accent', -1.5, 0, 0),
      part('gatePost', 'accent', 1.5, 0, 0),
      part('gateTie', 'accent', 0, 1.85, 0),
      part('gateBeam', 'timber', 0, 2.3, 0),
      part('gateCap', 'roof', 0, 2.52, 0),
    ),
    lantern: () => {
      const glow = part('lanternBox', 'glow', 0, 0.7)
      glow.name = 'lantern-glow'
      glow.castShadow = false
      return group('lantern', part('lanternPost', 'timber'), glow, part('lanternCap', 'roof', 0, 1.04))
    },
    bridge: () => group('bridge',
      part('bridgeDeck', 'timber', 0, 0.02),
      part('bridgeRail', 'accent', -0.92, 0.18),
      part('bridgeRail', 'accent', 0.92, 0.18),
    ),
  }
}
