import { useEffect, useRef, useState, type ReactNode } from 'react'
import { z } from 'zod'
import { reduceSandbox, type Action } from './engine'
import { seedSandbox } from './seed'
import { SandboxContext } from './context'
import type { SandboxState } from './types'

const storageKey = 'lebati-sandbox-v1'
const array = z.array(z.object({ id: z.string() }).passthrough())
const storedSchema = z.object({
  version: z.literal(1), beneficiaries: array, institutions: array, merchants: array, transactions: array,
  alerts: array, interventions: array, questions: array, curricula: array, challenges: array,
  messages: array, templates: array, otps: array, verifications: array, campaigns: array, vouchers: array, audit: array,
  users: array, integrations: array, settings: z.object({ duration: z.number(), otpExpiry: z.number() }).passthrough(),
}).passthrough()
function load() {
  try {
    const saved = localStorage.getItem(storageKey)
    if (saved) return storedSchema.parse(JSON.parse(saved)) as SandboxState
    const legacy = localStorage.getItem('lebathi-workspace-records-v1')
    if (legacy) {
      const records = JSON.parse(legacy)
      if (Array.isArray(records) && records.every((entry) => typeof entry.id === 'string' && entry.fields)) return seedSandbox(records)
    }
  } catch { /* A corrupt sandbox snapshot is replaced by the deterministic seed. */ }
  return seedSandbox()
}

export default function SandboxProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(load)
  const latest = useRef(state)
  const [error, setError] = useState('')
  const save = (next: SandboxState) => {
    if (next === latest.current) return
    localStorage.setItem(storageKey, JSON.stringify(next))
    latest.current = next
    setState(next)
  }
  const dispatch = (action: Action) => {
    try { save(reduceSandbox(latest.current, action)); setError(''); return true }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'The sandbox change could not be saved.'); return false }
  }
  useEffect(() => {
    const timer = window.setInterval(() => {
      try { save(reduceSandbox(latest.current, { type: 'tick' })) }
      catch { setError('Sandbox storage is unavailable. Export your records before resetting.') }
    }, 1000)
    return () => window.clearInterval(timer)
  }, [])
  return <SandboxContext.Provider value={{ state, dispatch, error, clearError: () => setError(''), reset: () => {
    try { save(seedSandbox()); setError('') } catch { setError('The sandbox could not be reset.') }
  } }}>{children}</SandboxContext.Provider>
}
