// Halaman sementara untuk menu yang belum dibuat; page dari navigation.js
export default function ComingSoon({ page }) {
  const Icon = page.icon
  return (
    <section className="mx-auto max-w-3xl px-6 py-10 md:px-10 md:py-14">
      <h1 className="font-display text-4xl font-extrabold tracking-wide text-kertas md:text-5xl">{page.label}</h1>
      <p className="mt-3 max-w-prose text-kabut">{page.desc}</p>

      <div className="mt-10 flex items-start gap-4 rounded-lg border border-dashed border-malam-3 p-6">
        <Icon aria-hidden="true" className="mt-0.5 size-6 shrink-0 text-bara" strokeWidth={1.5} />
        <div>
          <p className="font-medium text-kertas">Segera hadir di {page.fitur}</p>
          <p className="mt-1 text-sm text-kabut">Halaman ini akan aktif setelah fitur {page.fitur} selesai dibangun.</p>
        </div>
      </div>
    </section>
  )
}
