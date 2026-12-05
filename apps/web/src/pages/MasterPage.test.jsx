import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import MasterPage from './MasterPage'
import { MASTERS } from '../lib/masters'
import { MASTER_ITEMS } from '../navigation'

const json = (status, data) => ({ ok: status < 400, status, json: async () => data })
const page = (to) => MASTER_ITEMS.find((p) => p.to === to)

// routes: { 'GET /villages': [status, data] | fn(body) }
function stubApi(routes) {
  const fetch = vi.fn(async (url, opts = {}) => {
    const key = `${opts.method || 'GET'} ${url.replace(/^.*\/api/, '')}`
    const hit = routes[key]
    if (!hit) return json(404, { message: `tidak ada ${key}` })
    const [status, data] = typeof hit === 'function' ? hit(JSON.parse(opts.body || 'null')) : hit
    return json(status, data)
  })
  vi.stubGlobal('fetch', fetch)
  return fetch
}

const show = (to) => render(<MasterPage page={page(to)} master={MASTERS[to]} />)

describe('MasterPage', () => {
  beforeEach(() => localStorage.setItem('sv_token', 't'))
  afterEach(() => {
    vi.unstubAllGlobals()
    localStorage.clear()
  })

  it('menampilkan daftar desa', async () => {
    stubApi({ 'GET /villages': [200, [{ id: 1, name: 'Desa Kabut Bambu', description: 'Berkabut' }]] })
    show('/admin/master/desa')
    expect(await screen.findByText('Desa Kabut Bambu')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Desa' })).toBeInTheDocument()
  })

  it('daftar kosong mengajak menambah data', async () => {
    stubApi({ 'GET /villages': [200, []] })
    show('/admin/master/desa')
    expect(await screen.findByText(/belum ada desa/i)).toBeInTheDocument()
  })

  it('klan menampilkan nama desa dan form memilih desa dari daftar', async () => {
    const fetch = stubApi({
      'GET /clans': [200, [{ id: 1, name: 'Klan Sayap Gagak', village_id: 2, village: { id: 2, name: 'Desa A' } }]],
      'GET /villages': [200, [{ id: 2, name: 'Desa A' }, { id: 3, name: 'Desa B' }]],
      'POST /clans': (body) => [201, { id: 9, ...body, village: { id: 3, name: 'Desa B' } }],
    })
    show('/admin/master/klan')
    const row = (await screen.findByText('Klan Sayap Gagak')).closest('tr')
    expect(within(row).getByText('Desa A')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Tambah klan' }))
    const dialog = screen.getByRole('dialog', { name: 'Tambah klan' })
    fireEvent.change(within(dialog).getByLabelText('Nama'), { target: { value: 'Klan Baru' } })
    fireEvent.change(await within(dialog).findByLabelText('Desa'), { target: { value: '3' } })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Simpan' }))

    expect(await screen.findByText('Klan Baru')).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Klan disimpan.')
    const post = fetch.mock.calls.find(([, o]) => o?.method === 'POST')
    expect(JSON.parse(post[1].body)).toMatchObject({ name: 'Klan Baru', village_id: 3 })
  })

  it('error validasi tampil di bawah kolomnya', async () => {
    stubApi({
      'GET /elements': [200, []],
      'POST /elements': [422, { message: 'x', errors: { color: ['Warna harus kode hex, mis. #2E86DE.'] } }],
    })
    show('/admin/master/elemen')
    fireEvent.click(await screen.findByRole('button', { name: 'Tambah elemen' }))
    const dialog = screen.getByRole('dialog')
    fireEvent.change(within(dialog).getByLabelText('Nama'), { target: { value: 'Es' } })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Simpan' }))
    const color = within(dialog).getByLabelText('Warna (hex)')
    expect(await within(dialog).findByText('Warna harus kode hex, mis. #2E86DE.')).toBeInTheDocument()
    expect(color).toHaveAttribute('aria-invalid', 'true')
  })

  it('ubah data mengisi form dengan nilai lama', async () => {
    stubApi({
      'GET /ranks': [200, [{ id: 4, name: 'Ninja Elit', level: 4 }]],
      'PUT /ranks/4': (body) => [200, { id: 4, ...body }],
    })
    show('/admin/master/peringkat')
    fireEvent.click(await screen.findByRole('button', { name: 'Ubah Ninja Elit' }))
    const dialog = screen.getByRole('dialog', { name: 'Ubah peringkat' })
    expect(within(dialog).getByLabelText('Tingkat')).toHaveValue(4)
    fireEvent.change(within(dialog).getByLabelText('Nama'), { target: { value: 'Ninja Utama' } })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Simpan' }))
    expect(await screen.findByText('Ninja Utama')).toBeInTheDocument()
  })

  it('hapus minta konfirmasi; data yang dipakai ditolak dengan pesan jelas', async () => {
    stubApi({
      'GET /villages': [200, [{ id: 1, name: 'Desa A' }]],
      'DELETE /villages/1': [409, { message: 'Desa ini masih dipakai 2 klan.' }],
    })
    show('/admin/master/desa')
    fireEvent.click(await screen.findByRole('button', { name: 'Hapus Desa A' }))
    const dialog = screen.getByRole('dialog', { name: 'Hapus desa?' })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Hapus' }))
    expect(await within(dialog).findByRole('alert')).toHaveTextContent('Desa ini masih dipakai 2 klan.')
    expect(screen.getByText('Desa A', { selector: 'td *, td' })).toBeInTheDocument()
  })

  it('hapus berhasil menghilangkan baris', async () => {
    stubApi({ 'GET /villages': [200, [{ id: 1, name: 'Desa A' }]], 'DELETE /villages/1': [204, null] })
    show('/admin/master/desa')
    fireEvent.click(await screen.findByRole('button', { name: 'Hapus Desa A' }))
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Hapus' }))
    expect(await screen.findByText(/belum ada desa/i)).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Desa dihapus.')
  })

  it('gagal memuat menampilkan pesan dan tombol coba lagi', async () => {
    stubApi({ 'GET /villages': [500, { message: 'Server error' }] })
    show('/admin/master/desa')
    expect(await screen.findByRole('alert')).toHaveTextContent(/gagal memuat/i)
    expect(screen.getByRole('button', { name: 'Coba lagi' })).toBeInTheDocument()
  })
})
