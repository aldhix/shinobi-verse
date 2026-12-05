// Cek dukungan WebGL sekali; konteks uji langsung dilepas agar tidak memakan jatah browser.
export function supportsWebGL() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2')
      ?? document.createElement('canvas').getContext('webgl')
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    return Boolean(gl)
  } catch {
    return false
  }
}
