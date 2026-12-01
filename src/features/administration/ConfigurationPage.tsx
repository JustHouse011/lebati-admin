import { useEffect, useState } from 'react'
import { useBlocker } from 'react-router-dom'
import { useSandbox } from '../sandbox/context'
import { Confirm, Field, Page, Tabs } from '../sandbox/shared'
import { useTab } from '../sandbox/hooks'
import type { SandboxSettings } from '../sandbox/types'

const sections = ['Organisation profile', 'Branding & appearance', 'Authentication & OTP', 'Notifications', 'Transaction classification', 'Intervention policies', 'Education', 'Merchant verification', 'Retention & privacy', 'Integration preferences']
const numericFields: { key: keyof SandboxSettings; label: string; min: number; max: number; section: string }[] = [
  { key: 'otpExpiry', label: 'Code expiry (seconds)', min: 10, max: 900, section: 'Authentication & OTP' },
  { key: 'otpAttempts', label: 'Maximum attempts', min: 1, max: 10, section: 'Authentication & OTP' },
  { key: 'otpCooldown', label: 'Resend cooldown (seconds)', min: 1, max: 300, section: 'Authentication & OTP' },
  { key: 'otpResends', label: 'Maximum resends', min: 0, max: 5, section: 'Authentication & OTP' },
  { key: 'riskThreshold', label: 'Simulated high-risk threshold', min: 0, max: 100, section: 'Transaction classification' },
  { key: 'duration', label: 'Intervention duration (seconds)', min: 10, max: 900, section: 'Intervention policies' },
  { key: 'retention', label: 'Retention preview (days)', min: 1, max: 365, section: 'Retention & privacy' },
]
export default function ConfigurationPage() {
  const { state, dispatch, reset } = useSandbox()
  const [draft, setDraft] = useState(state.settings)
  const [message, setMessage] = useState('')
  const [confirm, setConfirm] = useState(false)
  const { tab, setTab } = useTab(sections)
  const dirty = JSON.stringify(draft) !== JSON.stringify(state.settings)
  const blocker = useBlocker(dirty)
  useEffect(() => {
    const leave = (event: BeforeUnloadEvent) => { if (dirty) { event.preventDefault(); event.returnValue = '' } }
    window.addEventListener('beforeunload', leave)
    return () => window.removeEventListener('beforeunload', leave)
  }, [dirty])
  return <Page title="Sandbox Configuration" description="Configure the isolated demonstration policies. Production authentication and provider configuration remain server-managed.">
    <Tabs items={sections} value={tab} onChange={setTab} />
    <form className="settings-card space-y-5" onSubmit={(event) => { event.preventDefault(); if (dispatch({ type: 'settings', input: draft })) setMessage('Sandbox configuration saved.') }}>
      <div className="flex justify-between gap-3"><h3 className="text-lg">{tab}</h3>{dirty && <span role="status" className="text-sm text-amber-600">Unsaved changes</span>}</div>
      {tab === 'Organisation profile' && <Field label="Sample organisation label"><input className="settings-input max-w-xl" value={draft.organisation} onChange={(event) => setDraft({ ...draft, organisation: event.target.value })} required maxLength={100} /></Field>}
      {tab === 'Merchant verification' && <Field label="Badge terminology"><input className="settings-input max-w-xl" value={draft.badgeName} onChange={(event) => setDraft({ ...draft, badgeName: event.target.value })} required maxLength={60} /></Field>}
      {numericFields.filter((field) => field.section === tab).map(({ key, label, min, max }) => <Field key={key} label={label}><input className="settings-input max-w-xs" type="number" min={min} max={max} step="1" required value={draft[key]} onChange={(event) => setDraft({ ...draft, [key]: Number(event.target.value) })} /></Field>)}
      {tab === 'Branding & appearance' && <p className="text-sm leading-6">The official logo and Inter typography remain in use. Use the existing header theme control or Settings → Account to set light or dark mode.</p>}
      {tab === 'Authentication & OTP' && <p className="text-sm leading-6">These policies apply only to the isolated OTP simulator. Code length is six digits. Passkey and authenticator enrolment remain future backend integrations.</p>}
      {tab === 'Notifications' && <p className="text-sm leading-6">Use the existing notification preferences in Settings. Simulated delivery outcomes are managed in Communication Centre.</p>}
      {tab === 'Education' && <p className="text-sm leading-6">Question-bank, language and curriculum configuration are managed in Financial Education. Unreviewed translations remain sample content.</p>}
      {tab === 'Retention & privacy' && <p className="text-sm leading-6">This value is a configuration preview. Automated retention enforcement is a backend requirement. Use Reset sandbox records to clear the local simulation snapshot.</p>}
      {tab === 'Integration preferences' && <p className="text-sm leading-6">Connections and dependencies are listed in API Integrations. Credentials are never entered or stored in this browser configuration.</p>}
      <div className="flex flex-wrap gap-3"><button className="settings-button" type="submit" disabled={!dirty}>Save configuration</button><button className="settings-button secondary" type="button" disabled={!dirty} onClick={() => { setDraft(state.settings); setMessage('Edits discarded.') }}>Cancel edits</button><button className="settings-button secondary" type="button" onClick={() => setConfirm(true)}>Reset sandbox records</button></div>
      {message && <p role="status" className="text-sm">{message}</p>}
    </form>
    {confirm && <Confirm title="Reset the shared sandbox?" onCancel={() => setConfirm(false)} onConfirm={() => { reset(); setConfirm(false); setDraft({ duration: 120, otpLength: 6, otpExpiry: 300, otpAttempts: 5, otpCooldown: 60, otpResends: 3, riskThreshold: 70, retention: 30, organisation: 'Lebati', badgeName: 'Responsible trading' }); setMessage('Sandbox baseline restored.') }}>This clears local simulated transactions, merchant changes, learning outcomes and audit events. Authentication and AI sessions are managed separately.</Confirm>}
    {blocker.state === 'blocked' && <Confirm title="Discard unsaved configuration?" onCancel={() => blocker.reset()} onConfirm={() => blocker.proceed()}>Leave this page and discard the current edits?</Confirm>}
  </Page>
}
