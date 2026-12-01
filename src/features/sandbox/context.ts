import { createContext, useContext } from 'react'
import type { Action } from './engine'
import type { SandboxState } from './types'

export type SandboxContextValue = { state: SandboxState; dispatch: (action: Action) => boolean; reset: () => void; error: string; clearError: () => void }
export const SandboxContext = createContext<SandboxContextValue | null>(null)
export function useSandbox() {
  const context = useContext(SandboxContext)
  if (!context) throw new Error('Sandbox provider is required')
  return context
}
