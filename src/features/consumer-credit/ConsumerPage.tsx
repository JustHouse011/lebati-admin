import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useSandbox } from '../sandbox/context'
import { AuditTimeline, Chart, DataTable, Drawer, Field, Metrics, Page, RecordFields, SandboxFilters } from '../sandbox/shared'
import { filterTransactions, group, money, sum } from '../sandbox/selectors'
import type { Workspace } from '../dashboard/workspaceData'

export default function ConsumerPage({ workspace }: { workspace: Workspace }) {
  const { state, dispatch } = useSandbox()
  const [params] = useSearchParams()
  const transactions = filterTransactions(state, workspace, params)
  const institution = workspace === 'global' ? params.get('institution') : workspace
  const rows = state.beneficiaries.filter((item) => (!institution || item.institution === institution) && (!params.get('province') || item.province === params.get('province')) && (!params.get('category') || transactions.some((entry) => entry.beneficiary === item.id)))
  const [selected, setSelected] = useState('')
  const [note, setNote] = useState('')
  const person = rows.find((item) => item.id === selected)
  const observed = transactions.filter((item) => item.beneficiary === selected)
  return <Page title="Consumer Credit Intelligence" description="Inspect illustrative financial profiles, source quality and correction requests. These are not validated credit scores.">
    <Metrics items={[{ label: 'Financial profiles', value: rows.length }, { label: 'Sufficient sample data', value: rows.filter((item) => item.completeness >= 80).length }, { label: 'Additional information required', value: rows.filter((item) => item.completeness < 80).length }, { label: 'Open corrections', value: rows.filter((item) => item.correction).length }]} />
    <SandboxFilters workspace={workspace} />
    <DataTable title="Consumer financial profiles" rows={rows} onOpen={(item) => { setSelected(item.id); setNote('') }} columns={[
      { label: 'Masked reference', value: (item) => item.id }, { label: 'Funding source', value: (item) => item.programme }, { label: 'Province', value: (item) => item.province },
      { label: 'Observed spend (ZAR)', value: (item) => sum(transactions.filter((entry) => entry.beneficiary === item.id)), render: (item) => money(sum(transactions.filter((entry) => entry.beneficiary === item.id))) },
      { label: 'Completeness (%)', value: (item) => item.completeness }, { label: 'Profile status', value: (item) => item.completeness >= 80 ? 'Sufficient sample data' : 'Needs more information' }, { label: 'Correction', value: (item) => item.correction ? 'Open request' : 'None' },
    ]} />
    {person && <Drawer title={person.id} onClose={() => setSelected('')}>
      <RecordFields fields={{ 'Funding source': person.programme, Institution: person.institution.toUpperCase(), Province: person.province, 'Observed expenditure': money(sum(observed)), 'Income consistency': 'Not established by this dataset', 'Savings evidence': 'Not observed', Completeness: person.completeness + '%', 'Source / period': 'Fictional observed transactions, May–December 2026', 'Processing status': person.consent, 'Correction request': person.correction }} />
      <p className="text-sm leading-6">Grant status, gambling category and education completion do not establish creditworthiness. Cash expenditure and unobserved income remain unknown.</p>
      <Chart title="Observed category expenditure" points={group(observed, (item) => item.category, (item) => item.amount)} moneyValues />
      <form className="space-y-3" onSubmit={(event) => { event.preventDefault(); if (dispatch({ type: 'correction', id: person.id, note })) setNote('') }}><Field label="Data correction request"><textarea className="settings-input" required minLength={5} maxLength={500} value={note} onChange={(event) => setNote(event.target.value)} /></Field><button className="settings-button" type="submit">Record correction request</button></form>
      <AuditTimeline resource={person.id} />
    </Drawer>}
  </Page>
}
