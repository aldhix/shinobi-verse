import { describe, expect, it, vi } from 'vitest'
import { createAvatarKit, poseAvatar } from './avatar'

const robeOf = (avatar) => avatar.getObjectByName('robe').material.color.getHexString()

describe('avatar', () => {
  it('desa sama → warna jubah sama; desa beda → warna beda', () => {
    const kit = createAvatarKit()
    expect(robeOf(kit.create(1))).toBe(robeOf(kit.create(1)))
    expect(robeOf(kit.create(1))).not.toBe(robeOf(kit.create(2)))
    expect(robeOf(kit.create(null))).toBeTruthy() // tanpa desa tetap punya warna
  })

  it('punya kepala, ikat kepala, syal, lengan dan kaki', () => {
    const avatar = createAvatarKit().create(1)
    for (const name of ['head', 'headband', 'scarf', 'armL', 'armR', 'legL', 'legR']) {
      expect(avatar.getObjectByName(name), name).toBeTruthy()
    }
    expect(avatar.userData.type).toBe('avatar')
  })

  it('pose jalan mengayun kaki & lengan berlawanan; pose diam berdiri tegak', () => {
    const avatar = createAvatarKit().create(1)
    const legL = avatar.getObjectByName('legL')
    const legR = avatar.getObjectByName('legR')
    const armL = avatar.getObjectByName('armL')

    poseAvatar(avatar, 'walk', 0.15)
    expect(Math.abs(legL.rotation.x)).toBeGreaterThan(0.1)
    expect(legR.rotation.x).toBeCloseTo(-legL.rotation.x)
    expect(Math.sign(armL.rotation.x)).toBe(-Math.sign(legL.rotation.x))

    poseAvatar(avatar, 'idle', 0.15)
    expect(legL.rotation.x).toBe(0)
    expect(armL.rotation.x).toBe(0)
  })

  it('dispose membersihkan geometri & material bersama', () => {
    const kit = createAvatarKit()
    const avatar = kit.create(3)
    const spy = vi.spyOn(avatar.getObjectByName('robe').material, 'dispose')
    kit.dispose()
    expect(spy).toHaveBeenCalled()
  })
})
