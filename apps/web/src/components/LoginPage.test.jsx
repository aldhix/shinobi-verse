import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import LoginPage from './LoginPage'

const reply = (status, data = {}) =>
  vi.fn().mockResolvedValue({ ok: status < 400, status, json: async () => data })

function fillAndSubmit() {
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'admin@shinobi.test' } })
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'rahasia123' } })
  fireEvent.click(screen.getByRole('button', { name: 'Masuk' }))
}

describe('LoginPage', () => {
  beforeEach(() => localStorage.clear())
  afterEach(() => vi.unstubAllGlobals())

  it('login berhasil memanggil onLogin dengan user', async () => {
    vi.stubGlobal('fetch', reply(200, { token: 't', user: { name: 'Admin' } }))
    const onLogin = vi.fn()
    render(<MemoryRouter><LoginPage onLogin={onLogin} /></MemoryRouter>)
    fillAndSubmit()
    expect(screen.getByRole('button', { name: 'Memproses…' })).toBeDisabled()
    await vi.waitFor(() => expect(onLogin).toHaveBeenCalledWith({ name: 'Admin' }))
  })

  it('password salah menampilkan pesan error', async () => {
    vi.stubGlobal('fetch', reply(422, { errors: { email: ['Email atau password salah.'] } }))
    render(<MemoryRouter><LoginPage onLogin={vi.fn()} /></MemoryRouter>)
    fillAndSubmit()
    expect(await screen.findByRole('alert')).toHaveTextContent('Email atau password salah.')
    expect(screen.getByRole('button', { name: 'Masuk' })).toBeEnabled()
  })

  it('terlalu banyak percobaan menampilkan pesan batas', async () => {
    vi.stubGlobal('fetch', reply(429))
    render(<MemoryRouter><LoginPage onLogin={vi.fn()} /></MemoryRouter>)
    fillAndSubmit()
    expect(await screen.findByRole('alert')).toHaveTextContent(/terlalu banyak percobaan/i)
  })
})
