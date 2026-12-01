import { useState, type FormEvent } from 'react'
import { useSandbox } from '../sandbox/context'
import { channels, transactionInput, type SimulationInput } from '../sandbox/engine'
import { Field, Page } from '../sandbox/shared'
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
  const [channel, setChannel] = useState<SimulationInput['channel']>('WhatsApp')
  const run = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const values: Record<string, FormDataEntryValue> = {}
    new FormData(event.currentTarget).forEach((value, key) => { values[key] = value })
    const parsed = transactionInput.safeParse({ ...values, institution, channel })
    if (!parsed.success) { setError(parsed.error.issues[0].message); return }
    if (dispatch({ type: 'transaction', input: parsed.data })) {
      setActiveId('INT-' + String(state.interventions.length + 1).padStart(5, '0'))
      setError('')
    }
  }
  return <Page title="Intervention Simulator" description="Walk through classification, review, education and fictional eligibility in one shared workflow.">
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)]">
      <section className="settings-card">
        <h3 className="mb-4 text-lg">Configure a fictional transaction</h3>
        <form onSubmit={run} className="space-y-4">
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
      <section className="settings-card"><h3 className="mb-4 text-lg">Administrative and beneficiary experience</h3>
        {activeId ? <InterventionPanel key={activeId} id={activeId} /> : <div className="sb-empty"><p>Configure and initiate a transaction to follow its lifecycle.</p><Link to={route('interventions')} className="settings-button secondary">Review existing interventions</Link></div>}
      </section>
    </div>
  </Page>
}
