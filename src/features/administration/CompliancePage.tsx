import { useState } from 'react'
import { useSandbox } from '../sandbox/context'
import { DataTable, Drawer, Metrics, Page, RecordFields, Tabs } from '../sandbox/shared'
import { dateTime } from '../sandbox/selectors'
import { useTab } from '../sandbox/hooks'
import type { Workspace } from '../dashboard/workspaceData'

export default function CompliancePage({ workspace }: { workspace: Workspace }) {
  const { state } = useSandbox()
  const tabs = ['Compliance overview', 'Audit trail', 'Data access', 'Consent and lawful processing', 'Data corrections', 'Security events', 'Policy management']
  const { tab, setTab } = useTab(tabs)
  const [selected, setSelected] = useState('')
  const rows = state.audit.filter((item) => workspace === 'global' || item.institution === workspace)
  const event = rows.find((item) => item.id === selected)
  const corrections = state.beneficiaries.filter((item) => item.correction && (workspace === 'global' || item.institution === workspace))
  return <Page title="Compliance & Audit" description="Trace browser simulation decisions and review privacy configuration. Interfaces do not constitute compliance certification.">
    <Metrics items={[{ label: 'Recorded audit events', value: rows.length }, { label: 'Open correction requests', value: corrections.length }, { label: 'OTP security events', value: rows.filter((item) => item.action.includes('OTP')).length }, { label: 'Retention preview', value: state.settings.retention + ' days' }]} />
    <Tabs items={tabs} value={tab} onChange={setTab} />
    {['Compliance overview', 'Audit trail', 'Security events'].includes(tab) && <DataTable title="Append-only sandbox audit" rows={tab === 'Security events' ? rows.filter((item) => /OTP|verification/i.test(item.action)) : rows} onOpen={(item) => setSelected(item.id)} columns={[
      { label: 'Event', value: (item) => item.id }, { label: 'Timestamp', value: (item) => item.at, render: (item) => dateTime(item.at) },
      { label: 'Actor', value: (item) => item.actor }, { label: 'Action', value: (item) => item.action }, { label: 'Resource', value: (item) => item.resource },
      { label: 'Previous', value: (item) => item.before }, { label: 'New state', value: (item) => item.after }, { label: 'Outcome', value: (item) => item.outcome },
    ]} />}
    {tab === 'Data corrections' && <DataTable title="Data correction requests" rows={corrections} columns={[{ label: 'Masked reference', value: (item) => item.id }, { label: 'Institution', value: (item) => item.institution }, { label: 'Request', value: (item) => item.correction }]} />}
    {['Data access', 'Consent and lawful processing', 'Policy management'].includes(tab) && <div className="grid gap-4 lg:grid-cols-2">
      <section className="settings-card"><h3 className="mb-3 text-lg">{tab === 'Policy management' ? 'LB-SBX-01 · Learning intervention' : 'Processing purpose and data scope'}</h3><p className="text-sm leading-7">The sandbox models observed spending, educational support and human review using fictional references. Each decision records its reason and supporting context. Real processing requires lawful basis, agreements, access controls, beneficiary rights and retention enforcement.</p></section>
      <section className="settings-card"><RecordFields fields={{ Source: 'Deterministic synthetic seed and local simulation actions', Categories: 'Masked fictional references, transactions, merchants and learning outcomes', Access: 'Existing role navigation; production server permission checks unchanged', Retention: state.settings.retention + ' days, configuration preview only', 'Legal status': 'No certification or regulatory approval claimed', 'Reset scope': 'Reset removes sandbox history; a production audit must be externally immutable' }} /></section>
    </div>}
    {event && <Drawer title={event.id} onClose={() => setSelected('')}><RecordFields fields={{ Timestamp: dateTime(event.at), Actor: event.actor, Action: event.action, Resource: event.resource, Previous: event.before, 'New state': event.after, Outcome: event.outcome, Institution: event.institution }} /></Drawer>}
  </Page>
}
