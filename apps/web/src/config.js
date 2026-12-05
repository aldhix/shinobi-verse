// Satu-satunya tempat membaca env di web. Hanya nilai publik (VITE_*).
export const config = {
  // Kosong = lokal: request ke /api diteruskan dev server ke Laravel (:8000).
  get apiUrl() {
    return (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')
  },
}
