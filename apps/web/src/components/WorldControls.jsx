import { LocateFixed, RotateCw, ZoomIn, ZoomOut } from 'lucide-react'

const ZOOM_STEP = 1.25

// Tombol kamera di pojok peta; world = hasil createWorld().
export default function WorldControls({ world }) {
  const buttons = [
    { label: 'Perbesar', icon: ZoomIn, onClick: () => world.zoomBy(ZOOM_STEP) },
    { label: 'Perkecil', icon: ZoomOut, onClick: () => world.zoomBy(1 / ZOOM_STEP) },
    { label: 'Putar 90°', icon: RotateCw, onClick: () => world.rotateBy(Math.PI / 2) },
    { label: 'Pandangan awal', icon: LocateFixed, onClick: () => world.reset() },
  ]
  return (
    <div role="toolbar" aria-label="Kamera" aria-orientation="vertical"
      className="absolute bottom-6 right-6 flex flex-col overflow-hidden rounded-lg border border-malam-3 bg-malam-2/90 shadow-lg backdrop-blur md:bottom-8 md:right-8">
      {buttons.map(({ label, icon: Icon, onClick }) => (
        <button key={label} type="button" onClick={onClick} aria-label={label} title={label}
          className="p-3 text-kabut hover:bg-malam-3 hover:text-lentera focus-visible:-outline-offset-2 [&:not(:last-child)]:border-b [&:not(:last-child)]:border-malam-3">
          <Icon aria-hidden="true" className="size-5" strokeWidth={1.75} />
        </button>
      ))}
    </div>
  )
}
