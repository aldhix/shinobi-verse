import { afterEach, describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { GRID } from './layout'
import { ISO_POLAR, MAX_ZOOM, MIN_ZOOM, createCameraRig } from './cameraRig'

let rig
const make = () => (rig = createCameraRig(document.createElement('div'), 800, 600))
afterEach(() => rig?.dispose())

describe('cameraRig', () => {
  it('kamera ortografis bersudut isometrik', () => {
    make()
    expect(rig.camera).toBeInstanceOf(THREE.OrthographicCamera)
    expect(rig.controls.getPolarAngle()).toBeCloseTo(ISO_POLAR, 3)
  })

  it('zoom dibatasi', () => {
    make()
    rig.zoomBy(100)
    expect(rig.camera.zoom).toBe(MAX_ZOOM)
    rig.zoomBy(0.0001)
    expect(rig.camera.zoom).toBe(MIN_ZOOM)
  })

  it('putar mengubah arah pandang tapi sudut kemiringan tetap', () => {
    make()
    const before = rig.controls.getAzimuthalAngle()
    rig.rotateBy(Math.PI / 4)
    const diff = Math.atan2(Math.sin(rig.controls.getAzimuthalAngle() - before), Math.cos(rig.controls.getAzimuthalAngle() - before))
    expect(Math.abs(diff)).toBeCloseTo(Math.PI / 4, 3)
    expect(rig.controls.getPolarAngle()).toBeCloseTo(ISO_POLAR, 3)
  })

  it('geser tidak bisa keluar jauh dari peta', () => {
    make()
    rig.controls.target.set(100, 0, -100)
    rig.camera.position.add(new THREE.Vector3(100, 0, -100))
    rig.update()
    expect(rig.controls.target.x).toBeLessThanOrEqual(GRID / 2)
    expect(rig.controls.target.z).toBeGreaterThanOrEqual(-GRID / 2)
    expect(rig.controls.getPolarAngle()).toBeCloseTo(ISO_POLAR, 3)
  })

  it('reset mengembalikan pandangan awal', () => {
    make()
    const start = rig.camera.position.clone()
    rig.zoomBy(2)
    rig.rotateBy(1)
    rig.controls.target.set(3, 0, 3)
    rig.reset()
    expect(rig.camera.zoom).toBe(1)
    expect(rig.controls.target.length()).toBe(0)
    expect(rig.camera.position.distanceTo(start)).toBeLessThan(1e-6)
  })

  it('resize menjaga proporsi (tidak gepeng)', () => {
    make()
    rig.resize(1200, 300)
    const { left, right, top, bottom } = rig.camera
    expect((right - left) / (top - bottom)).toBeCloseTo(4, 5)
  })
})
