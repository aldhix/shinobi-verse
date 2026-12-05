// Aturan & helper data shinobi (sama dengan validasi API).
export const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp']
export const PHOTO_MAX = 2 * 1024 * 1024

export function photoError(file) {
  if (!PHOTO_TYPES.includes(file.type)) return 'Foto harus JPG, PNG, atau WebP.'
  if (file.size > PHOTO_MAX) return 'Ukuran foto maksimal 2 MB.'
  return ''
}

export const initials = (name = '') =>
  name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() || '').join('')

export const matchesName = (shinobi, query) =>
  shinobi.name.toLowerCase().includes(query.trim().toLowerCase())

export function toFormData(values, photo, isEdit) {
  const form = new FormData()
  if (isEdit) form.append('_method', 'PUT') // PHP hanya membaca multipart pada POST
  ;['name', 'village_id', 'clan_id', 'rank_id', 'signature_jutsu', 'bio'].forEach((k) => form.append(k, values[k] ?? ''))
  values.element_ids.forEach((id) => form.append('element_ids[]', String(id)))
  if (photo) form.append('photo', photo)
  return form
}

// Pesan error pertama untuk kolom, termasuk turunan seperti element_ids.0.
export function fieldError(errors, name) {
  const key = Object.keys(errors).find((k) => k === name || k.startsWith(`${name}.`))
  return key ? errors[key][0] : undefined
}
