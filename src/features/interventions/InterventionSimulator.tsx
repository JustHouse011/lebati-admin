import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useSandbox } from '../sandbox/context'
import { channels, liveStates, nextStates, transactionInput, type SimulationInput } from '../sandbox/engine'
import { Confirm, Field, Page } from '../sandbox/shared'
import { route } from '../sandbox/selectors'
import { categories } from '../sandbox/types'
import type { Workspace } from '../dashboard/workspaceData'
import InterventionPanel from './InterventionPanel'
import { Link } from 'react-router-dom'

export default function InterventionSimulator({ workspace }: { workspace: Workspace }) {
  const { state, dispatch } = useSandbox()
  const [institution, setInstitution] = useState(workspace === 'sassa' ? 'sassa' : 'nsfas')
  const [activeId, setActiveId] = useState('')
  const [error, setError] = useState('')
  const [presentation, setPresentation] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const form = useRef<HTMLFormElement>(null)
  const current = state.interventions.find((item) => item.id === activeId)
  useEffect(() => {
    if (!presentation) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const exit = (event: KeyboardEvent) => { if (event.key === 'Escape' && !document.querySelector('dialog[open]')) setPresentation(false) }
    document.addEventListener('keydown', exit)
    return () => { document.body.style.overflow = previous; document.removeEventListener('keydown', exit) }
  }, [presentation])
  const endCurrent = () => {
    if (current && nextStates[current.status].includes('MANUAL_REVIEW')) dispatch({ type: 'intervention', id: current.id, next: 'MANUAL_REVIEW', note: 'Presentation scenario stopped by operator; history retained' })
  }
  const [channel, setChannel] = useState<SimulationInput['channel']>('WhatsApp')
  const run = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const values: Record<string, FormDataEntryValue> = {}
    new FormData(event.currentTarget).forEach((value, key) => { values[key] = value })
    const parsed = transactionInput.safeParse({ ...values, institution, channel })
    if (!parsed.success) { setError(parsed.error.issues[0].message); return }
    endCurrent()
    if (dispatch({ type: 'transaction', input: parsed.data })) {
      setActiveId('INT-' + String(state.interventions.length + 1).padStart(5, '0'))
      setError('')
    }
  }
  return <div className={presentation ? 'sb-presentation' : ''}><Page title="Intervention Simulator" description="From transaction signal to learning, human review and an auditable outcome." actions={<button type="button" className="settings-button secondary" onClick={() => setPresentation(!presentation)}>{presentation ? 'Exit presentation' : 'Presentation mode'}</button>}>
    <section className="sb-scenario-toolbar settings-card"><div><p className="sb-eyebrow">Guided sandbox experience</p><p className="mt-1 text-sm">{current ? 'Scenario ' + current.id + ' · ' + current.scenario : 'Configure a scenario, then start the transaction.'}</p></div><div className="flex flex-wrap gap-2">
      {current && liveStates.includes(current.status) && <button type="button" className="settings-button secondary" onClick={() => dispatch({ type: 'simulationClock', id: current.id, paused: !current.pausedRemaining })}>{current.pausedRemaining ? 'Resume simulation' : 'Pause simulation'}</button>}
      <button type="button" className="settings-button secondary" disabled={!current} onClick={() => form.current?.requestSubmit()}>Restart scenario</button><button type="button" className="settings-button secondary" disabled={!current} onClick={() => setConfirmReset(true)}>Reset scenario</button></div></section>
    <div className="sb-simulator">
      <section className="settings-card sb-scenario-config">
        <p className="sb-eyebrow">01 / Configure</p><h3 className="my-3 text-lg">Scenario configuration</h3>
        <form ref={form} onSubmit={run} className="space-y-4">
          <Field label="Institution"><select className="settings-input" name="institution" value={institution} onChange={(event) => setInstitution(event.target.value)} disabled={workspace !== 'global'}><option value="nsfas">NSFAS</option><option value="sassa">SASSA</option></select></Field>
          <Field label="Beneficiary / funding source"><select className="settings-input" name="beneficiary" required key={institution}>{state.beneficiaries.filter((person) => person.institution === institution).map((person) => <option key={person.id} value={person.id}>{person.id} · {person.programme}</option>)}</select></Field>
          <Field label="Merchant / MCC"><select className="settings-input" name="merchant" key={institution} required>{state.merchants.filter((item) => item.institution === institution).map((item) => <option key={item.id} value={item.id}>{item.name} · {item.mcc}</option>)}</select></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Amount (ZAR)"><input className="settings-input" name="amount" type="number" min=".01" max="1000000" step=".01" defaultValue="350" required /></Field>
            <Field label="Category"><select className="settings-input" name="category" defaultValue="Gambling">{categories.map((category) => <option key={category}>{category}</option>)}</select></Field>
            <Field label="Simulated risk score"><input className="settings-input" type="number" name="score" min="0" max="100" defaultValue="75" required /></Field>
            <Field label="Intervention duration (seconds)"><input className="settings-input" type="number" name="duration" min="10" max="900" defaultValue={state.settings.duration} required /></Field>
          </div>
          <Field label="Communication channel"><select className="settings-input" value={channel} onChange={(event) => setChannel(event.target.value as typeof channel)}>{channels.map((entry) => <option key={entry}>{entry}</option>)}</select></Field>
          <Field label="Scenario"><select className="settings-input" name="scenario">{['Success', 'Timeout', 'Delivery failure', 'False positive', 'Escalation'].map((entry) => <option key={entry}>{entry}</option>)}</select></Field>
          <p className="text-xs leading-5 opacity-70">Success follows learning and retry eligibility. Timeout uses the configured clock. Delivery failure records a failed message. False positives and escalation are confirmed by a reviewer.</p>
          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
          <button className="settings-button" type="submit">Initiate sandbox transaction</button>
        </form>
      </section>
      <section className="settings-card sb-scenario-live"><p className="sb-eyebrow mb-4">02 / Process &nbsp; · &nbsp; 03 / Learn</p>
        {activeId ? <InterventionPanel key={activeId} id={activeId} presentation={presentation} /> : <div className="sb-empty"><div className="sb-scenario-illustration" aria-hidden="true">01 → 02 → 03</div><h3>A signal. A learning moment. An informed outcome.</h3><p>Start a fictional transaction to see the processing timeline and beneficiary experience side by side.</p><Link to={route('interventions')} className="settings-button secondary">Review existing interventions</Link></div>}
      </section>
    </div>
    {confirmReset && <Confirm title="Reset this scenario?" onCancel={() => setConfirmReset(false)} onConfirm={() => { endCurrent(); setActiveId(''); setConfirmReset(false); form.current?.reset() }}>The active challenge will stop and its history will remain available for review. Other fictional records, authentication and AI sessions are preserved.</Confirm>}
  </Page></div>
}
