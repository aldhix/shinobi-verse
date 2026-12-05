import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import ShinobiPage from './ShinobiPage'
import { NAV_ITEMS } from '../navigation'

const json = (status, data) => ({ ok: status < 400, status, json: async () => data })
const page = NAV_ITEMS.find((p) => p.to === '/admin/shinobi')

const RAKA = {
  id: 1, name: 'Raka Bayu', signature_jutsu: 'Pusaran Bara', bio: null,
  photo_url: 'http://api/storage/shinobi/raka.jpg',
  village: { id: 1, name: 'Desa Kabut' }, clan: { id: 1, name: 'Klan Gagak' }, rank: { id: 1, name: 'Genin', level: 1 },
  elements: [{ id: 1, name: 'Api', color: '#E8772E' }],
}
const SEKAR = {
  id: 2, name: 'Sekar', signature_jutsu: null, bio: null, photo_url: null,
  village: { id: 2, name: 'Desa Pasir' }, clan: null, rank: { id: 2, name: 'Chunin', level: 2 },
  elements: [{ id: 2, name: 'Air', color: '#2E86DE' }],
}
const OPTIONS = {
  'GET /villages': [200, [{ id: 1, name: 'Desa Kabut' }, { id: 2, name: 'Desa Pasir' }]],
  'GET /clans': [200, [{ id: 1, name: 'Klan Gagak', village_id: 1 }, { id: 3, name: 'Klan Pasir Merah', village_id: 2 }]],
  'GET /ranks': [200, [{ id: 1, name: 'Genin', level: 1 }, { id: 2, name: 'Chunin', level: 2 }]],
  'GET /elements': [200, [{ id: 1, name: 'Api', color: '#E8772E' }, { id: 2, name: 'Air', color: '#2E86DE' }]],
}

// routes: { 'GET /shinobis': [status, data] | fn(body) }
function stubApi(routes) {
  const fetch = vi.fn(async (url, opts = {}) => {
    const key = `${opts.method || 'GET'} ${url.replace(/^.*\/api/, '')}`
    const hit = routes[key]
    if (!hit) return json(404, { message: `tidak ada ${key}` })
    return json(...(typeof hit === 'function' ? hit(opts.body) : hit))
  })
  vi.stubGlobal('fetch', fetch)
  return fetch
}

describe('ShinobiPage', () => {
  beforeEach(() => {
    localStorage.setItem('sv_token', 't')
    URL.createObjectURL = vi.fn(() => 'blob:pratinjau')
    URL.revokeObjectURL = vi.fn()
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    localStorage.clear()
  })

  it('menampilkan kartu dan pencarian nama menyaring kartu', async () => {
    stubApi({ 'GET /shinobis': [200, [RAKA, SEKAR]] })
    render(<ShinobiPage page={page} />)

    const card = (await screen.findByText('Raka Bayu')).closest('article')
    expect(within(card).getByText('Genin')).toBeInTheDocument()
    expect(within(card).getByText('Klan Gagak, Desa Kabut')).toBeInTheDocument()
    expect(within(card).getByRole('img', { name: 'Foto Raka Bayu' })).toHaveAttribute('src', RAKA.photo_url)
    expect(within(screen.getByText('Sekar').closest('article')).getByText('S')).toBeInTheDocument() // inisial

    fireEvent.change(screen.getByLabelText('Cari nama'), { target: { value: 'sek' } })
    expect(screen.queryByText('Raka Bayu')).not.toBeInTheDocument()
    expect(screen.getByText('Sekar')).toBeInTheDocument()
  })

  it('daftar kosong mengajak menambah shinobi', async () => {
    stubApi({ 'GET /shinobis': [200, []] })
    render(<ShinobiPage page={page} />)
    expect(await screen.findByText(/belum ada shinobi/i)).toBeInTheDocument()
  })

  it('tambah shinobi: klan menyesuaikan desa, elemen ganda, foto ikut terkirim', async () => {
    let sent
    stubApi({
      ...OPTIONS,
      'GET /shinobis': [200, []],
      'POST /shinobis': (body) => {
        sent = body
        return [201, { ...SEKAR, id: 5, name: 'Bima' }]
      },
    })
    render(<ShinobiPage page={page} />)
    await screen.findByText(/belum ada shinobi/i)
    fireEvent.click(screen.getByRole('button', { name: 'Tambah shinobi' }))
    const dialog = screen.getByRole('dialog', { name: 'Tambah shinobi' })

    fireEvent.change(within(dialog).getByLabelText('Nama'), { target: { value: 'Bima' } })
    await within(dialog).findByRole('option', { name: 'Desa Pasir' })
    fireEvent.change(within(dialog).getByLabelText('Desa'), { target: { value: '2' } })
    const clan = within(dialog).getByLabelText('Klan (opsional)')
    expect(within(clan).queryByRole('option', { name: 'Klan Gagak' })).not.toBeInTheDocument()
    fireEvent.change(clan, { target: { value: '3' } })
    fireEvent.change(within(dialog).getByLabelText('Peringkat'), { target: { value: '2' } })
    fireEvent.click(within(dialog).getByLabelText('Api'))
    fireEvent.click(within(dialog).getByLabelText('Air'))
    const file = new File(['x'], 'bima.png', { type: 'image/png' })
    fireEvent.change(within(dialog).getByLabelText('Foto'), { target: { files: [file] } })
    expect(within(dialog).getByRole('img', { name: 'Pratinjau foto' })).toHaveAttribute('src', 'blob:pratinjau')
    fireEvent.click(within(dialog).getByRole('button', { name: 'Simpan' }))

    expect(await screen.findByText('Bima')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Shinobi disimpan.')
    expect(sent.get('name')).toBe('Bima')
    expect(sent.get('village_id')).toBe('2')
    expect(sent.get('clan_id')).toBe('3')
    expect(sent.getAll('element_ids[]')).toEqual(['1', '2'])
    expect(sent.get('photo')).toBe(file)
  })

  it('ganti desa mengosongkan klan dari desa lain', async () => {
    stubApi({ ...OPTIONS, 'GET /shinobis': [200, [RAKA]] })
    render(<ShinobiPage page={page} />)
    fireEvent.click(await screen.findByRole('button', { name: 'Ubah Raka Bayu' }))
    const dialog = screen.getByRole('dialog', { name: 'Ubah shinobi' })
    await within(dialog).findByRole('option', { name: 'Klan Gagak' })
    expect(within(dialog).getByLabelText('Klan (opsional)')).toHaveValue('1')

    fireEvent.change(within(dialog).getByLabelText('Desa'), { target: { value: '2' } })
    expect(within(dialog).getByLabelText('Klan (opsional)')).toHaveValue('')
  })

  it('error validasi tampil di bawah kolomnya', async () => {
    stubApi({
      ...OPTIONS,
      'GET /shinobis': [200, []],
      'POST /shinobis': [422, { message: 'x', errors: { name: ['Nama ini sudah dipakai.'], rank_id: ['Peringkat wajib dipilih.'] } }],
    })
    render(<ShinobiPage page={page} />)
    await screen.findByText(/belum ada shinobi/i)
    fireEvent.click(screen.getByRole('button', { name: 'Tambah shinobi' }))
    const dialog = screen.getByRole('dialog')
    fireEvent.click(within(dialog).getByRole('button', { name: 'Simpan' }))

    expect(await within(dialog).findByText('Nama ini sudah dipakai.')).toBeInTheDocument()
    expect(within(dialog).getByLabelText('Nama')).toHaveAttribute('aria-invalid', 'true')
    expect(within(dialog).getByText('Peringkat wajib dipilih.')).toBeInTheDocument()
  })

  it('foto salah tipe atau > 2 MB ditolak sebelum dikirim', async () => {
    stubApi({ ...OPTIONS, 'GET /shinobis': [200, []] })
    render(<ShinobiPage page={page} />)
    await screen.findByText(/belum ada shinobi/i)
    fireEvent.click(screen.getByRole('button', { name: 'Tambah shinobi' }))
    const input = within(screen.getByRole('dialog')).getByLabelText('Foto')

    fireEvent.change(input, { target: { files: [new File(['x'], 'a.gif', { type: 'image/gif' })] } })
    expect(screen.getByText('Foto harus JPG, PNG, atau WebP.')).toBeInTheDocument()

    const big = new File([new Uint8Array(2 * 1024 * 1024 + 1)], 'b.jpg', { type: 'image/jpeg' })
    fireEvent.change(input, { target: { files: [big] } })
    expect(screen.getByText('Ukuran foto maksimal 2 MB.')).toBeInTheDocument()
    expect(screen.queryByRole('img', { name: 'Pratinjau foto' })).not.toBeInTheDocument()
  })

  it('hapus foto langsung lewat API dan kartu ikut berubah', async () => {
    const fetch = stubApi({ ...OPTIONS, 'GET /shinobis': [200, [RAKA]], 'DELETE /shinobis/1/photo': [200, { ...RAKA, photo_url: null }] })
    render(<ShinobiPage page={page} />)
    fireEvent.click(await screen.findByRole('button', { name: 'Ubah Raka Bayu' }))
    const dialog = screen.getByRole('dialog')
    fireEvent.click(within(dialog).getByRole('button', { name: 'Hapus foto' }))

    await waitFor(() => expect(within(dialog).queryByRole('img', { name: 'Pratinjau foto' })).not.toBeInTheDocument())
    expect(fetch.mock.calls.some(([u, o]) => u.endsWith('/shinobis/1/photo') && o.method === 'DELETE')).toBe(true)
    fireEvent.click(within(dialog).getByRole('button', { name: 'Batal' }))
    expect(screen.queryByRole('img', { name: 'Foto Raka Bayu' })).not.toBeInTheDocument()
  })

  it('ubah memakai POST + _method PUT dan hapus minta konfirmasi', async () => {
    const fetch = stubApi({
      ...OPTIONS,
      'GET /shinobis': [200, [RAKA]],
      'POST /shinobis/1': (body) => [200, { ...RAKA, name: body.get('name') }],
      'DELETE /shinobis/1': [204, null],
    })
    render(<ShinobiPage page={page} />)
    fireEvent.click(await screen.findByRole('button', { name: 'Ubah Raka Bayu' }))
    const dialog = screen.getByRole('dialog')
    await within(dialog).findByRole('option', { name: 'Klan Gagak' })
    fireEvent.change(within(dialog).getByLabelText('Nama'), { target: { value: 'Raka Senja' } })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Simpan' }))
    expect(await screen.findByText('Raka Senja')).toBeInTheDocument()
    const post = fetch.mock.calls.find(([u, o]) => u.endsWith('/shinobis/1') && o.method === 'POST')
    expect(post[1].body.get('_method')).toBe('PUT')

    fireEvent.click(screen.getByRole('button', { name: 'Hapus Raka Senja' }))
    const confirm = screen.getByRole('dialog', { name: 'Hapus shinobi?' })
    fireEvent.click(within(confirm).getByRole('button', { name: 'Hapus' }))
    await waitFor(() => expect(screen.queryByText('Raka Senja')).not.toBeInTheDocument())
    expect(screen.getByRole('status')).toHaveTextContent('Shinobi dihapus.')
  })
})
