import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { GRID } from './layout'

// Sudut isometrik klasik: kamera ±35° di atas tanah (polar ±55° dari atas), dikunci.
export const ISO_POLAR = Math.atan(Math.SQRT2)
export const MIN_ZOOM = 0.6
export const MAX_ZOOM = 3
const VIEW_HALF = 12 // setengah tinggi pandangan (unit dunia) pada zoom 1
const START_AZIMUTH = Math.PI / 4
const DISTANCE = 40
const PAN_LIMIT = GRID / 2

function startPosition() {
  return new THREE.Vector3().setFromSphericalCoords(DISTANCE, ISO_POLAR, START_AZIMUTH)
}

// Kamera + kontrol: seret = putar, klik kanan/dua jari = geser, scroll/cubit = zoom.
export function createCameraRig(domElement, width, height) {
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200)
  camera.position.copy(startPosition())

  const controls = new OrbitControls(camera, domElement)
  Object.assign(controls, {
    enableDamping: true,
    dampingFactor: 0.08,
    minPolarAngle: ISO_POLAR,
    maxPolarAngle: ISO_POLAR,
    minZoom: MIN_ZOOM,
    maxZoom: MAX_ZOOM,
    screenSpacePanning: false, // geser sejajar tanah
  })

  // Batasi geser: target tetap di atas peta; kamera ikut bergeser sejauh koreksi.
  const clampTarget = () => {
    const t = controls.target
    const fix = new THREE.Vector3(
      THREE.MathUtils.clamp(t.x, -PAN_LIMIT, PAN_LIMIT) - t.x,
      -t.y,
      THREE.MathUtils.clamp(t.z, -PAN_LIMIT, PAN_LIMIT) - t.z,
    )
    if (fix.lengthSq() > 0) {
      t.add(fix)
      camera.position.add(fix)
    }
  }
  controls.addEventListener('change', clampTarget)

  function update() {
    clampTarget()
    controls.update()
  }

  function resize(w, h) {
    const aspect = w / Math.max(h, 1)
    Object.assign(camera, { left: -VIEW_HALF * aspect, right: VIEW_HALF * aspect, top: VIEW_HALF, bottom: -VIEW_HALF })
    camera.updateProjectionMatrix()
  }

  function zoomBy(factor) {
    camera.zoom = THREE.MathUtils.clamp(camera.zoom * factor, MIN_ZOOM, MAX_ZOOM)
    camera.updateProjectionMatrix()
    update()
  }

  function rotateBy(angle) {
    const offset = camera.position.clone().sub(controls.target)
    offset.applyAxisAngle(THREE.Object3D.DEFAULT_UP, angle)
    camera.position.copy(controls.target).add(offset)
    update()
  }

  function reset() {
    controls.target.set(0, 0, 0)
    camera.position.copy(startPosition())
    camera.zoom = 1
    camera.updateProjectionMatrix()
    update()
  }

  resize(width, height)
  update()

  return { camera, controls, update, resize, zoomBy, rotateBy, reset, dispose: () => controls.dispose() }
}
