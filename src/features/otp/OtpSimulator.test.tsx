import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import SandboxProvider from '../sandbox/SandboxProvider'
import { OtpExperience } from './OtpSimulator'

describe('OTP frontend interaction', () => {
  beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date('2026-12-01T08:00:00Z')); localStorage.clear() })
  afterEach(() => { vi.useRealTimers() })
  function open() {
    render(<MemoryRouter><SandboxProvider><OtpExperience /></SandboxProvider></MemoryRouter>)
    fireEvent.click(screen.getByRole('button', { name: 'Request sandbox verification' }))
    return screen.getByLabelText('Verification digit 1')
  }
  it('distributes numeric paste, moves focus, and verifies without persisting the code', () => {
    const first = open()
    fireEvent.paste(first, { clipboardData: { getData: () => '48a2153' } })
    expect(screen.getByLabelText('Verification digit 6')).toHaveValue('3')
    expect(screen.getByLabelText('Verification digit 6')).toHaveFocus()
    fireEvent.click(screen.getByRole('button', { name: 'Verify sandbox code' }))
    expect(screen.getByRole('button', { name: 'Checking code…' })).toBeDisabled()
    act(() => { vi.advanceTimersByTime(250) })
    expect(screen.getByText(/Sample contact verified/)).toBeInTheDocument()
    const snapshot = JSON.parse(localStorage.getItem('lebati-sandbox-v1')!)
    expect(snapshot.otps[0].status).toBe('Verified')
    expect(snapshot.otps[0]).not.toHaveProperty('code')
    expect(sessionStorage.getItem('lebati-demo-session')).toBeNull()
  })
  it('exposes cooldown, expiry and keyboard navigation in the input controls', () => {
    const first = open()
    expect(screen.getByRole('button', { name: /Resend in 60s/ })).toBeDisabled()
    fireEvent.change(first, { target: { value: '4' } })
    expect(screen.getByLabelText('Verification digit 2')).toHaveFocus()
    fireEvent.keyDown(screen.getByLabelText('Verification digit 2'), { key: 'Backspace' })
    expect(first).toHaveFocus()
    act(() => { vi.advanceTimersByTime(60000) })
    expect(screen.getByRole('button', { name: /^Resend$/ })).toBeEnabled()
    act(() => { vi.advanceTimersByTime(240000) })
    expect(screen.getByText(/The code has expired/)).toBeInTheDocument()
    expect(first).toBeDisabled()
  })
})
