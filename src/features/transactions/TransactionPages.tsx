import { Pause, Play, Plus, RotateCcw } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useSandbox } from '../sandbox/context'
import { AuditTimeline, Chart, Confirm, DataTable, Drawer, Field, Metrics, Page, RecordFields, SandboxFilters, Status, Tabs } from '../sandbox/shared'
import { dateTime, filterTransactions, group, money, route, sum } from '../sandbox/selectors'
import { useTab } from '../sandbox/hooks'
import InterventionPanel from '../interventions/InterventionPanel'
import { liveStates } from '../sandbox/engine'
import type { Transaction, Workspace } from './transactionTypes'

export function TransactionTable({ transactions, title = 'Transactions' }: { transactions: Transaction[]; title?: string }) {
  const { state } = useSandbox()
  const [params] = useSearchParams()
  const [selected, setSelected] = useState<string | null>(params.get('record'))
  const transaction = state.transactions.find((item) => item.id === selected)
  const merchant = state.merchants.find((item) => item.id === transaction?.merchant)
  const intervention = state.interventions.find((item) => item.transaction === selected)
  return <>
    <DataTable title={title} rows={transactions} onOpen={(item) => setSelected(item.id)} filename="sandbox-transactions" columns={[
      { label: 'Reference', value: (item) => item.id }, { label: 'Date and time', value: (item) => item.at, render: (item) => dateTime(item.at) },
      { label: 'Masked beneficiary', value: (item) => item.beneficiary }, { label: 'Institution', value: (item) => item.institution.toUpperCase() },
      { label: 'Funding source', value: (item) => item.programme }, { label: 'Merchant', value: (item) => state.merchants.find((entry) => entry.id === item.merchant)?.name ?? item.merchant },
      { label: 'MCC', value: (item) => item.mcc }, { label: 'Category', value: (item) => item.category },
      { label: 'Amount (ZAR)', value: (item) => item.amount, render: (item) => money(item.amount) },
      { label: 'Simulated risk', value: (item) => item.score }, { label: 'Status', value: (item) => item.status, render: (item) => <Status value={item.status} /> },
      { label: 'Intervention', value: (item) => state.interventions.find((entry) => entry.transaction === item.id)?.status ?? 'None' },
    ]} />
    {transaction && <Drawer wide title={transaction.id} onClose={() => setSelected(null)}>
      <section><h3 className="sb-section-title">Transaction overview</h3><RecordFields fields={{ 'Date and time': dateTime(transaction.at), 'Masked beneficiary': transaction.beneficiary, Institution: transaction.institution.toUpperCase(), 'Funding source': transaction.programme, Amount: money(transaction.amount), Status: transaction.status }} /></section>
      <section><h3 className="sb-section-title">Merchant information</h3><RecordFields fields={{ Merchant: merchant?.name ?? transaction.merchant, MCC: transaction.mcc, Verification: merchant?.status ?? 'Unknown', Licence: merchant?.licence ?? 'Unknown' }} /></section>
      <section><h3 className="sb-section-title">Classification & risk explanation</h3><RecordFields fields={{ Category: transaction.category, 'Simulated risk score': transaction.score, Narrative: transaction.narrative, 'Classification confidence': 'Illustrative rule output only', 'Decision explanation': 'Sandbox review rule; human review required for any consequential decision.' }} /></section>
      {intervention && <section><h3 className="sb-section-title">Intervention history & learning</h3><InterventionPanel id={intervention.id} /></section>}
      <AuditTimeline resource={transaction.id} />
    </Drawer>}
  </>
}

export function TransactionMonitoring({ workspace }: { workspace: Workspace }) {
  const { state, dispatch, reset } = useSandbox()
  const [params] = useSearchParams()
  const [running, setRunning] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const [status, setStatus] = useState('')
  const [risk, setRisk] = useState('')
  const [min, setMin] = useState('')
  const [max, setMax] = useState('')
  const [merchant, setMerchant] = useState('')
  const all = filterTransactions(state, workspace, params)
  const rows = all.filter((item) => (!status || item.status === status) && (!min || item.amount >= Number(min)) &&
    (!max || item.amount <= Number(max)) && (!merchant || item.merchant === merchant) && (!risk || (risk === 'High' ? item.score >= state.settings.riskThreshold : risk === 'Medium' ? item.score >= 40 && item.score < state.settings.riskThreshold : item.score < 40)))
  const generate = () => {
    const institution = workspace === 'sassa' ? 'sassa' : 'nsfas'
    const person = state.beneficiaries.find((item) => item.institution === institution)!
    const business = state.merchants.find((item) => item.institution === institution)!
    dispatch({ type: 'transaction', input: { institution, beneficiary: person.id, merchant: business.id, amount: 240, category: business.category, channel: 'WhatsApp', score: 72, duration: state.settings.duration, scenario: 'Success' } })
  }
  useEffect(() => {
    if (!running) return
    const timer = window.setInterval(generate, 5000)
    return () => window.clearInterval(timer)
    // Rebind the feed to the current scoped records.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, workspace])
  return <Page title="Live Transaction Monitoring" description="Inspect fictional payment events, merchant classification and intervention status." prompt="Explain the transaction review workflow." actions={
    <><button type="button" className="settings-button secondary" onClick={() => setRunning(!running)}>{running ? <Pause size={15} /> : <Play size={15} />}{running ? 'Pause simulation' : 'Start simulation'}</button><button type="button" className="settings-button" onClick={generate}><Plus size={15} /> Generate sample</button></>
  }>
    <Metrics items={[{ label: 'Transactions monitored', value: rows.length }, { label: 'Observed value', value: money(sum(rows)) }, { label: 'Approved transactions', value: rows.filter((item) => item.status === 'Approved').length }, { label: 'Flagged transactions', value: rows.filter((item) => item.score >= state.settings.riskThreshold).length }, { label: 'Pending interventions', value: state.interventions.filter((item) => rows.some((row) => row.id === item.transaction) && liveStates.includes(item.status)).length }, { label: 'Failed transactions', value: rows.filter((item) => ['Expired', 'Declined'].includes(item.status)).length }]} />
    <SandboxFilters workspace={workspace} />
    <details className="settings-card"><summary className="cursor-pointer text-sm">Advanced filters · status, risk, merchant & amount</summary><div className="mt-4 flex flex-wrap items-end gap-3">
      <Field label="Transaction status"><select className="settings-input" value={status} onChange={(event) => setStatus(event.target.value)}><option value="">All statuses</option>{[...new Set(all.map((item) => item.status))].map((entry) => <option key={entry}>{entry}</option>)}</select></Field>
      <Field label="Risk level"><select className="settings-input" value={risk} onChange={(event) => setRisk(event.target.value)}><option value="">All levels</option>{['Low', 'Medium', 'High'].map((entry) => <option key={entry}>{entry}</option>)}</select></Field>
      <Field label="Merchant"><select className="settings-input" value={merchant} onChange={(event) => setMerchant(event.target.value)}><option value="">All merchants</option>{state.merchants.filter((item) => workspace === 'global' || item.institution === workspace).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></Field>
      <Field label="Minimum amount"><input type="number" min="0" className="settings-input w-36" value={min} onChange={(event) => setMin(event.target.value)} /></Field>
      <Field label="Maximum amount"><input type="number" min={min || 0} className="settings-input w-36" value={max} onChange={(event) => setMax(event.target.value)} /></Field>
    </div></details>
    {running && <p role="status" className="text-sm">Sandbox feed running · one sample every five seconds</p>}
    <TransactionTable transactions={rows} />
    <div className="flex flex-wrap gap-3"><Link className="settings-button" to={route('intervention-simulator')}>Open intervention simulator</Link><button type="button" className="settings-button secondary" onClick={() => setConfirmReset(true)}><RotateCcw size={15} /> Reset simulation</button></div>
    {confirmReset && <Confirm title="Reset sandbox records?" onCancel={() => setConfirmReset(false)} onConfirm={() => { setRunning(false); reset(); setConfirmReset(false) }}>This restores the shared fictional transactions, merchants, interventions and audit baseline in this browser.</Confirm>}
  </Page>
}

export function CategoryIntelligence({ workspace, category }: { workspace: Workspace; category: 'Gambling' | 'Liquor' }) {
  const { state } = useSandbox()
  const [params] = useSearchParams()
  const tabs = ['Overview', 'Transactions', 'Merchants', 'Risk alerts', 'Geographic analysis', 'Interventions']
  const { tab, setTab } = useTab(tabs)
  const rows = filterTransactions(state, workspace, params, category)
  const merchantIds = new Set(rows.map((item) => item.merchant))
  return <Page title={category + ' Intelligence'} description="Compare classified expenditure, merchant evidence and educational outcomes." prompt={'Explain ' + category.toLowerCase() + ' spending indicators and limitations.'}>
    <Metrics items={[{ label: 'Classified expenditure', value: money(sum(rows)) }, { label: 'Transactions', value: rows.length }, { label: 'Monitored references', value: new Set(rows.map((item) => item.beneficiary)).size }, { label: 'Verified merchant records', value: state.merchants.filter((item) => merchantIds.has(item.id) && item.status === 'Verified').length }, { label: 'Merchants requiring verification', value: state.merchants.filter((item) => merchantIds.has(item.id) && item.status !== 'Verified').length }]} />
    <SandboxFilters workspace={workspace} forcedCategory={category} /><Tabs items={tabs} value={tab} onChange={setTab} />
    {tab === 'Overview' && <div className="grid gap-4 xl:grid-cols-2"><Chart title="Monthly expenditure" points={group(rows, (item) => item.at.slice(0, 7), (item) => item.amount)} moneyValues /><Chart title="Expenditure by province" points={group(rows, (item) => item.province, (item) => item.amount)} moneyValues /></div>}
    {tab === 'Transactions' && <TransactionTable transactions={rows} />}
    {tab === 'Merchants' && <DataTable title="Category merchants" rows={state.merchants.filter((item) => merchantIds.has(item.id))} columns={[{ label: 'Business', value: (item) => item.name }, { label: 'MCC', value: (item) => item.mcc }, { label: 'Verification', value: (item) => item.status }, { label: 'Licence evidence', value: (item) => item.licence }]} />}
    {tab === 'Risk alerts' && <DataTable title="Category risk indicators" rows={state.alerts.filter((item) => rows.some((row) => row.id === item.transaction))} columns={[{ label: 'Reference', value: (item) => item.id }, { label: 'Transaction', value: (item) => item.transaction }, { label: 'Reason', value: (item) => item.reason }, { label: 'Review status', value: (item) => item.status }]} />}
    {tab === 'Geographic analysis' && <div className="settings-card"><Chart title="Provincial category volume" points={group(rows, (item) => item.province)} /><Link to={route('geographic-risk')} className="settings-button mt-3">Open geographic intelligence</Link><p className="mt-3 text-xs opacity-70">The geographic cohort dataset has its own source and reporting period shown on that dashboard.</p></div>}
    {tab === 'Interventions' && <InterventionCentre workspace={workspace} transactionIds={new Set(rows.map((item) => item.id))} embedded />}
  </Page>
}

export function InterventionCentre({ workspace, transactionIds, embedded = false }: { workspace: Workspace; transactionIds?: Set<string>; embedded?: boolean }) {
  const { state } = useSandbox()
  const [interventionParams] = useSearchParams()
  const [selected, setSelected] = useState<string | null>(interventionParams.get('record'))
  const tabs = ['All interventions', 'Active interventions', 'Pending education', 'Completed', 'Expired', 'Escalated']
  const { tab, setTab } = useTab(tabs)
  const scoped = state.interventions.filter((item) => (workspace === 'global' || workspace === item.institution) && (!transactionIds || transactionIds.has(item.transaction)))
  const rows = scoped.filter((item) => tab === 'All interventions' || (tab === 'Active interventions' ? liveStates.includes(item.status) || item.status === 'INTERVENTION_REQUIRED' : tab === 'Pending education' ? item.status === 'EDUCATION_PENDING' : tab === 'Completed' ? Boolean(item.completedAt) : tab === 'Expired' ? item.status === 'EXPIRED' : item.status === 'ESCALATED'))
  const content = <>
    <Metrics items={[{ label: 'Active interventions', value: scoped.filter((item) => liveStates.includes(item.status) || item.status === 'INTERVENTION_REQUIRED').length }, { label: 'Pending education', value: scoped.filter((item) => item.status === 'EDUCATION_PENDING').length }, { label: 'Completed learning', value: scoped.filter((item) => item.completedAt).length }, { label: 'Expired', value: scoped.filter((item) => item.status === 'EXPIRED').length }]} />
    <Tabs items={tabs} value={tab} onChange={setTab} /><DataTable title="Intervention queue" rows={rows} onOpen={(item) => setSelected(item.id)} columns={[
      { label: 'Reference', value: (item) => item.id }, { label: 'Transaction', value: (item) => item.transaction },
      { label: 'Reason', value: (item) => item.reason }, { label: 'Channel', value: (item) => item.channel },
      { label: 'Education', value: (item) => item.completedAt ? 'Completed' : 'Pending' }, { label: 'Status', value: (item) => item.status, render: (item) => <Status value={item.status} /> },
    ]} />{selected && <Drawer title={selected} onClose={() => setSelected(null)}><InterventionPanel id={selected} /></Drawer>}
  </>
  return embedded ? <div className="space-y-4">{content}</div> : <Page title="Transaction Interventions" description="Track educational challenges, timeouts and human-review decisions." actions={<Link to={route('intervention-simulator')} className="settings-button">Open simulator</Link>}>{content}</Page>
}
