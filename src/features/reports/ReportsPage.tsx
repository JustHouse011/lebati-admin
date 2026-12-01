import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { downloadCsv } from '../dashboard/workspaceRecords'
import { useSandbox } from '../sandbox/context'
import { Chart, DataTable, Field, Metrics, Page, SandboxFilters } from '../sandbox/shared'
import { filterTransactions, group, money, sum } from '../sandbox/selectors'
import type { Workspace } from '../dashboard/workspaceData'

const reportNames = ['Transaction monitoring', 'Gambling expenditure', 'Liquor expenditure', 'AI risk intelligence', 'Transaction interventions', 'Financial education', 'NSFAS intelligence', 'SASSA intelligence', 'Consumer financial profiles', 'Merchant verification', 'SMME intelligence', 'Retail incentives', 'OTP verification', 'Communication delivery', 'Compliance and audit']
export default function ReportsPage({ workspace }: { workspace: Workspace }) {
  const { state } = useSandbox()
  const [params] = useSearchParams()
  const [report, setReport] = useState(reportNames[0])
  const [schedule, setSchedule] = useState('Weekly')
  const [saved, setSaved] = useState(false)
  let transactions = filterTransactions(state, workspace, params)
  if (report.startsWith('Gambling')) transactions = transactions.filter((item) => item.category === 'Gambling')
  if (report.startsWith('Liquor')) transactions = transactions.filter((item) => item.category === 'Liquor')
  if (report.startsWith('NSFAS')) transactions = transactions.filter((item) => item.institution === 'nsfas')
  if (report.startsWith('SASSA')) transactions = transactions.filter((item) => item.institution === 'sassa')
  const ids = new Set(transactions.map((item) => item.id))
  const institution = workspace === 'global' ? params.get('institution') : workspace
  const people = new Set(transactions.map((item) => item.beneficiary))
  const merchants = new Set(transactions.map((item) => item.merchant))
  const hasGeographicOrCategoryFilter = Boolean(params.get('province') || params.get('category'))
  const scope = <T extends { institution: string; id?: string; beneficiary?: string; recipient?: string }>(rows: T[]) => rows.filter((item) =>
    (!institution || item.institution === institution) && (!hasGeographicOrCategoryFilter || people.has(item.beneficiary ?? item.recipient ?? item.id ?? '') || merchants.has(item.id ?? '')))
  const txnRows: { id: string; name: string; institution: string; at: string; value: number; status: string }[] = transactions.map((item) => ({ id: item.id, name: item.category, institution: item.institution, at: item.at, value: item.amount, status: item.status }))
  const reports: Record<string, typeof txnRows> = {
    'AI risk intelligence': state.alerts.filter((item) => ids.has(item.transaction)).map((item) => ({ id: item.id, name: item.category, institution: item.institution, at: item.at, value: item.confidence, status: item.status })),
    'Transaction interventions': state.interventions.filter((item) => ids.has(item.transaction)).map((item) => ({ id: item.id, name: item.reason, institution: item.institution, at: state.transactions.find((row) => row.id === item.transaction)!.at, value: item.duration, status: item.status })),
    'Financial education': state.interventions.filter((item) => ids.has(item.transaction)).map((item) => ({ id: item.id, name: item.question, institution: item.institution, at: state.transactions.find((row) => row.id === item.transaction)!.at, value: item.answers.length, status: item.completedAt ? 'Completed' : 'Pending' })),
    'Consumer financial profiles': scope(state.beneficiaries).map((item) => ({ id: item.id, name: item.programme, institution: item.institution, at: '', value: item.completeness, status: item.correction ? 'Correction requested' : 'Observed profile' })),
    'Merchant verification': scope(state.merchants).map((item) => ({ id: item.id, name: item.name, institution: item.institution, at: item.createdAt, value: item.checklist.length, status: item.status })),
    'SMME intelligence': scope(state.merchants).map((item) => ({ id: item.id, name: item.name, institution: item.institution, at: item.createdAt, value: sum(transactions.filter((row) => row.merchant === item.id)), status: item.status })),
    'Retail incentives': scope(state.vouchers).map((item) => ({ id: item.id, name: item.campaign, institution: item.institution, at: item.at, value: item.saving, status: item.status })),
    'OTP verification': scope(state.otps).map((item) => ({ id: item.id, name: item.purpose, institution: item.institution, at: item.at, value: item.attempts, status: item.status })),
    'Communication delivery': scope(state.messages).map((item) => ({ id: item.id, name: item.purpose, institution: item.institution, at: item.at, value: 0, status: item.status })),
    'Compliance and audit': state.audit.filter((item) => (!institution || item.institution === institution) && (!hasGeographicOrCategoryFilter || ids.has(item.resource) || people.has(item.resource) || merchants.has(item.resource) || state.interventions.some((entry) => entry.id === item.resource && ids.has(entry.transaction)))).map((item) => ({ id: item.id, name: item.action, institution: item.institution, at: item.at, value: 0, status: item.outcome })),
  }
  const rows = (reports[report] ?? txnRows).filter((item) => (!params.get('from') || !item.at || item.at.slice(0, 10) >= params.get('from')!) && (!params.get('to') || !item.at || item.at.slice(0, 10) <= params.get('to')!))
  const exportRows = () => downloadCsv('lebati-sandbox-report', [['Report', 'Reference', 'Description', 'Institution', 'Timestamp', 'Observed value / count', 'Status', 'Source'], ...rows.map((item) => [report, item.id, item.name, item.institution, item.at, item.value, item.status, 'Fictional browser sandbox'])])
  return <Page title="Reports & Analytics" description="Preview source-labelled reports and export fictional records for review." actions={<><button className="settings-button" type="button" onClick={exportRows}>Export report CSV</button><button className="settings-button secondary" type="button" onClick={() => window.print()}>Print report</button></>}>
    <SandboxFilters workspace={workspace} />
    <section className="settings-card"><Field label="Report template"><select className="settings-input max-w-lg" value={report} onChange={(event) => setReport(event.target.value)}>{reportNames.map((name) => <option key={name}>{name}</option>)}</select></Field></section>
    <Metrics items={[{ label: 'Report records', value: rows.length }, { label: 'Observed transaction value', value: money(sum(transactions)), note: 'Filtered transaction scope' }, { label: 'Data source', value: 'Synthetic browser records' }, { label: 'Reporting range', value: (params.get('from') || 'All dates') + (params.get('to') ? ' to ' + params.get('to') : '') }]} />
    <DataTable title={report + ' preview'} rows={rows} columns={[{ label: 'Reference', value: (item) => item.id }, { label: 'Description', value: (item) => item.name }, { label: 'Institution', value: (item) => item.institution }, { label: 'Timestamp', value: (item) => item.at }, { label: 'Observed value / count', value: (item) => item.value }, { label: 'Status', value: (item) => item.status }]} />
    <Chart title="Report status distribution" points={group(rows, (item) => item.status)} />
    <section className="settings-card print:hidden"><h3 className="mb-3 text-lg">Scheduled-report configuration preview</h3><div className="flex flex-wrap items-end gap-3"><Field label="Frequency"><select className="settings-input" value={schedule} onChange={(event) => { setSchedule(event.target.value); setSaved(false) }}><option>Daily</option><option>Weekly</option><option>Monthly</option></select></Field><button type="button" className="settings-button secondary" onClick={() => setSaved(true)}>Preview schedule</button></div>{saved && <p role="status" className="mt-3 text-sm">{schedule} report delivery would require a server scheduler and an approved recipient. No delivery has been activated.</p>}</section>
  </Page>
}
