// Kabar "data berubah" antar-tab di browser yang sama (BroadcastChannel).
// Browser tanpa BroadcastChannel: diam saja, polling yang menyusul.
const CHANNEL = 'shinobi-verse:data'
const supported = () => typeof BroadcastChannel !== 'undefined'
let sender = null

export function notifyChange(endpoint) {
  if (!supported()) return
  sender ??= new BroadcastChannel(CHANNEL)
  sender.postMessage({ endpoint })
}

// Panggil callback saat endpoint ini berubah di tab lain; kembalikan fungsi berhenti.
export function onChange(endpoint, callback) {
  if (!supported()) return () => {}
  const channel = new BroadcastChannel(CHANNEL)
  channel.onmessage = (event) => event.data?.endpoint === endpoint && callback()
  return () => channel.close()
}
