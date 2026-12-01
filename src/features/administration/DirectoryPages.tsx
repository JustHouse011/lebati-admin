import { useEffect, useState } from 'react'
import { useSandbox } from '../sandbox/context'
import { DataTable, Drawer, Field, Metrics, Page, RecordFields, Status, Tabs } from '../sandbox/shared'
import { useTab } from '../sandbox/hooks'
import type { Institution, SandboxUser } from '../sandbox/types'
import type { Workspace } from '../dashboard/workspaceData'

export function PartnersPage({ workspace }: { workspace: Workspace }) {
  const { state, dispatch } = useSandbox()
  const [selected, setSelected] = useState<Institution | 'new' | null>(null)
  const rows = state.institutions.filter((item) => workspace === 'global' || item.scope === workspace)
  return <Page title="Institutional Partners" description="Track sample stakeholder profiles and proposed integration requirements. Prospect status carries no partnership claim." actions={<button className="settings-button" type="button" onClick={() => setSelected('new')}>Add sample partner</button>}>
    <Metrics items={[{ label: 'Partner profiles', value: rows.length }, { label: 'Prospects', value: rows.filter((item) => item.status === 'Prospect').length }, { label: 'Sandbox onboarding', value: rows.filter((item) => item.status === 'Sandbox onboarding').length }, { label: 'Testing', value: rows.filter((item) => item.status === 'Testing').length }]} />
    <DataTable title="Partner directory" rows={rows} onOpen={setSelected} columns={[{ label: 'Organisation', value: (item) => item.name }, { label: 'Type', value: (item) => item.type }, { label: 'Programme scope', value: (item) => item.scope.toUpperCase() }, { label: 'Province', value: (item) => item.province }, { label: 'Status', value: (item) => item.status }]} />
    {selected && <Drawer title={selected === 'new' ? 'Create sample partner' : selected.name} onClose={() => setSelected(null)}>
      <form className="space-y-4" onSubmit={(event) => {
        event.preventDefault()
        const form = new FormData(event.currentTarget)
        if (dispatch({ type: 'partner', input: { id: selected === 'new' ? 'PART-' + crypto.randomUUID().slice(0, 8) : selected.id, name: String(form.get('name')), type: String(form.get('type')), scope: String(form.get('scope')) as Institution['scope'], province: String(form.get('province')), contact: String(form.get('contact')), status: String(form.get('status')) } })) setSelected(null)
      }}>
        <Field label="Organisation name"><input className="settings-input" required name="name" defaultValue={selected === 'new' ? '' : selected.name} /></Field>
        <Field label="Partner category"><select className="settings-input" name="type" defaultValue={selected === 'new' ? 'Bank' : selected.type}>{['Bank', 'Payment processor', 'Payment switch', 'Government institution', 'University', 'TVET college', 'Social assistance', 'Regulatory authority', 'Retail partner', 'Credit provider', 'Communication provider'].map((entry) => <option key={entry}>{entry}</option>)}</select></Field>
        <Field label="Programme assignment"><select className="settings-input" name="scope" defaultValue={selected === 'new' ? workspace === 'sassa' ? 'sassa' : 'nsfas' : selected.scope} disabled={workspace !== 'global'}><option value="nsfas">NSFAS</option><option value="sassa">SASSA</option></select></Field>
        {workspace !== 'global' && <input type="hidden" name="scope" value={workspace} />}
        <Field label="Province"><input className="settings-input" required name="province" defaultValue={selected === 'new' ? 'Gauteng' : selected.province} /></Field>
        <Field label="Fictional contact"><input className="settings-input" required type="email" pattern=".+@.+\.example" name="contact" defaultValue={selected === 'new' ? 'office@partner.example' : selected.contact} /></Field>
        <Field label="Engagement status"><select className="settings-input" name="status" defaultValue={selected === 'new' ? 'Prospect' : selected.status}>{['Prospect', 'Initial engagement', 'Agreement pending', 'Sandbox onboarding', 'Testing', 'Suspended'].map((entry) => <option key={entry}>{entry}</option>)}</select></Field>
        <RecordFields fields={{ 'Data sharing': 'Agreement required', 'Integration environment': 'Sandbox planning', 'Onboarding progress': 'Profile captured; connection not provisioned', Dependencies: 'Identity, lawful processing and service agreements' }} />
        <button className="settings-button" type="submit">Save partner profile</button>
      </form>
    </Drawer>}
  </Page>
}

export function UsersPage({ workspace }: { workspace: Workspace }) {
  const { state, dispatch } = useSandbox()
  const [selected, setSelected] = useState<SandboxUser | 'new' | null>(null)
  const tabs = ['User directory', 'Proposed permission matrix']
  const { tab, setTab } = useTab(tabs)
  const roles = ['Super Administrator', 'Administrator', 'Financial Analyst', 'Risk Analyst', 'Compliance Officer', 'Merchant Verification Officer', 'Institutional User', 'Education Manager', 'Support Agent', 'Read-only Auditor']
  return <Page title="User Management" description="Model proposed staff roles and institutional assignments. Sandbox changes do not alter authenticated server permissions." actions={<button type="button" className="settings-button" onClick={() => setSelected('new')}>Create sample user</button>}>
    <Tabs items={tabs} value={tab} onChange={setTab} />
    {tab === 'User directory' ? <DataTable title="User directory" rows={state.users.filter((item) => workspace === 'global' || item.institution === workspace)} onOpen={setSelected} columns={[{ label: 'Sample name', value: (item) => item.name }, { label: 'Role', value: (item) => item.role }, { label: 'Institution', value: (item) => item.institution.toUpperCase() }, { label: 'Account status', value: (item) => item.status }, { label: 'MFA', value: (item) => item.mfa }]} /> :
      <DataTable title="Proposed role permissions" rows={roles.map((role) => ({ id: role, role }))} columns={[
        { label: 'Role', value: (item) => item.role }, { label: 'Reporting', value: () => 'Assigned institution / programme' },
        { label: 'Human review', value: (item) => ['Risk Analyst', 'Compliance Officer', 'Administrator', 'Super Administrator'].includes(item.role) ? 'Proposed' : 'Read only' },
        { label: 'Write financial decisions', value: () => 'Unavailable' }, { label: 'Assistant', value: () => 'Existing server grants only' },
      ]} />}
    {selected && <Drawer title={selected === 'new' ? 'Create sample user' : selected.name} onClose={() => setSelected(null)}><form className="space-y-4" onSubmit={(event) => {
      event.preventDefault()
      const form = new FormData(event.currentTarget)
      if (dispatch({ type: 'user', input: { id: selected === 'new' ? 'USR-' + crypto.randomUUID().slice(0, 8) : selected.id, name: String(form.get('name')), role: String(form.get('role')), institution: (workspace !== 'global' ? workspace : String(form.get('institution'))) as SandboxUser['institution'], status: String(form.get('status')), mfa: 'Configuration preview' } })) setSelected(null)
    }}>
      <Field label="Fictional staff name"><input className="settings-input" required name="name" defaultValue={selected === 'new' ? '' : selected.name} /></Field>
      <Field label="Proposed role"><select className="settings-input" name="role" defaultValue={selected === 'new' ? roles[0] : selected.role}>{roles.map((role) => <option key={role}>{role}</option>)}</select></Field>
      <Field label="Institution assignment"><select className="settings-input" name="institution" defaultValue={selected === 'new' ? 'nsfas' : selected.institution} disabled={workspace !== 'global'}><option value="nsfas">NSFAS</option><option value="sassa">SASSA</option></select></Field>
      <Field label="Account status"><select className="settings-input" name="status" defaultValue={selected === 'new' ? 'Active' : selected.status}><option>Active</option><option>Suspended</option></select></Field>
      <p className="text-sm">MFA enrolment is a configuration preview and issues no credentials.</p><button className="settings-button" type="submit">Save proposed assignment</button>
    </form></Drawer>}
  </Page>
}

export function IntegrationsPage() {
  const { state } = useSandbox()
  const [selected, setSelected] = useState('')
  const [assistantState, setAssistantState] = useState('Checking existing service')
  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/ai/session', { signal: controller.signal }).then((response) => {
      if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) throw new Error('Unavailable')
      return response.json() as Promise<{ state: string }>
    }).then((value) => { setAssistantState(value.state === 'ready' ? 'Server session verified' : value.state === 'locked' ? 'Server configured; sign-in required' : 'Configuration required') })
      .catch(() => { if (!controller.signal.aborted) setAssistantState('Status unavailable') })
    return () => controller.abort()
  }, [])
  const integration = state.integrations.find((item) => item.id === selected)
  return <Page title="API Integrations" description="Inspect integration prerequisites and planning environments. Provider credentials are managed only on the server.">
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{state.integrations.map((item) => <button key={item.id} type="button" className="settings-card text-left transition hover:border-blue-500" onClick={() => setSelected(item.id)}>
      <p className="sb-eyebrow">{item.category}</p><h3 className="my-2 text-lg">{item.name}</h3><Status value={item.name === 'OpenAI' ? assistantState : item.status} /><p className="mt-3 text-xs opacity-70">{item.environment}</p>
    </button>)}</div>
    {integration && <Drawer title={integration.name} onClose={() => setSelected('')}>
      <RecordFields fields={{ Category: integration.category, Environment: integration.environment, Status: integration.name === 'OpenAI' ? assistantState : integration.status, Dependencies: integration.dependency, 'Last verified provider activity': 'No live activity established by this preview' }} />
      <section className="space-y-3 text-sm"><h3>Setup requirements</h3><ol className="list-decimal space-y-2 pl-5"><li>Confirm the provider and contractual scope.</li><li>Establish lawful processing and institutional permission.</li><li>Provision server-side credentials and webhooks in a separate backend phase.</li><li>Verify data segregation, idempotency, recovery and monitoring.</li></ol></section>
      {integration.name === 'OpenAI' && <p className="text-sm">The existing assistant, sessions and read-only tools are preserved. New frontend simulation records are not automatically added to server tool context.</p>}
      <button type="button" disabled className="settings-button" title="Provider connections require the separately authorised backend phase">Connect provider</button>
    </Drawer>}
  </Page>
}
