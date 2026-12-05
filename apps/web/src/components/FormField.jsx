import { useId } from 'react'

// Label + isian + pesan error di bawahnya. children(props) menerima id & atribut aria.
export default function FormField({ label, error, children }) {
  const id = useId()
  const props = {
    id,
    'aria-invalid': error ? 'true' : undefined,
    'aria-describedby': error ? `${id}-err` : undefined,
  }
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-sm text-kertas/80">{label}</label>
      {children(props)}
      {error && <p id={`${id}-err`} className="text-sm text-red-300">{error}</p>}
    </div>
  )
}
