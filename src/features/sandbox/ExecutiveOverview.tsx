import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useSandbox } from './context'
import { Chart, DataTable, Metrics, Page, SandboxFilters } from './shared'
import { filterTransactions, group, money, route, sum } from './selectors'
import { TransactionTable } from '../transactions/TransactionPages'
import { liveStates } from './engine'
import type { Workspace } from '../dashboard/workspaceData'

export default function ExecutiveOverview({ workspace, institution }: { workspace: Workspace; institution?: 'nsfas' | 'sassa' }) {
  const { state } = useSandbox()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const rows = filterTransactions(state, workspace, params, undefined, institution)
  const personIds = new Set(rows.map((item) => item.beneficiary))
  const merchantIds = new Set(rows.map((item) => item.merchant))
  const interventions = state.interventions.filter((item) => rows.some((transaction) => transaction.id === item.transaction))
  const active = interventions.filter((item) => liveStates.includes(item.status) || item.status === 'INTERVENTION_REQUIRED')
  const transactionIds = new Set(rows.map((item) => item.id))
  const alerts = state.alerts.filter((item) => transactionIds.has(item.transaction))
  const messages = state.messages.filter((item) => interventions.some((entry) => entry.id === item.related))
  const periods = [...new Set(rows.map((item) => item.at.slice(0, 7)))].sort().slice(-2)
  const volumes = periods.map((period) => rows.filter((item) => item.at.startsWith(period)).length)
  const comparison = periods.length === 2 ? `${periods[1]}: ${volumes[1]} vs ${periods[0]}: ${volumes[0]}` : 'A second observed month is needed for comparison'
  const prefix = institution ? institution.toUpperCase() + ' Intelligence' : 'Financial Intelligence Command Centre'
  const link = (path: string, extra = '') => route(path) + '?' + new URLSearchParams(params) + (institution ? '&institution=' + institution : '') + extra
  return <Page title={prefix} description={institution ? 'Explore observed expenditure, funding categories and educational engagement using fictional institutional records.' : 'A unified view of observed spending, review indicators, learning and financial inclusion.'} prompt="Explain the financial intelligence dashboard measures and their limitations." actions={<Link to={route('intervention-simulator')} className="settings-button">Run intervention scenario</Link>}>
    <SandboxFilters workspace={workspace} forcedInstitution={institution} />
    <Metrics primary items={[
      { label: 'Monitored transaction value', value: money(sum(rows)), note: 'Observed digital spending · selected scope', href: link('transactions') },
      { label: 'Monitored transactions', value: rows.length, note: comparison + ' · selected records, possibly partial months', href: link('transactions') },
      { label: 'Transactions flagged', value: rows.filter((item) => item.score >= state.settings.riskThreshold).length, note: `${rows.length ? (rows.filter((item) => item.score >= state.settings.riskThreshold).length / rows.length * 100).toFixed(1) : '0'}% of ${rows.length} observed transactions · threshold ${state.settings.riskThreshold}`, href: link('risk-intelligence') },
      { label: 'Active interventions', value: active.length, note: 'Awaiting education or participant response', href: link('interventions') },
      { label: 'Monitored beneficiaries', value: personIds.size, note: 'Distinct fictional references in this scope', href: link('consumer-credit') },
      { label: 'Verified merchants', value: state.merchants.filter((item) => merchantIds.has(item.id) && item.status === 'Verified').length, note: 'Of ' + merchantIds.size + ' observed merchant records', href: link('merchants') },
    ]} />
    <nav className="sb-secondary-stats" aria-label="Secondary intelligence"><Link to={link('gambling')}>Gambling {money(sum(rows.filter((item) => item.category === 'Gambling')))}</Link><Link to={link('liquor')}>Liquor {money(sum(rows.filter((item) => item.category === 'Liquor')))}</Link><Link to={link('education')}>Education completed {interventions.filter((item) => item.completedAt).length}</Link><Link to={route('nsfas')}>NSFAS {new Set(rows.filter((item) => item.institution === 'nsfas').map((item) => item.beneficiary)).size}</Link><Link to={route('sassa')}>SASSA {new Set(rows.filter((item) => item.institution === 'sassa').map((item) => item.beneficiary)).size}</Link><Link to={link('smme-credit')}>Observed SMMEs {merchantIds.size}</Link></nav>
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]"><Chart title="Transaction activity over time" points={group(rows, (item) => item.at.slice(0, 7))} /><Chart title="Financial risk distribution" kind="distribution" points={group(rows, (item) => item.score >= state.settings.riskThreshold ? 'High' : item.score >= 40 ? 'Medium' : 'Low')} /></div>
    <div className="grid gap-4 xl:grid-cols-2"><Chart title="Expenditure by category" points={group(rows, (item) => item.category, (item) => item.amount)} moneyValues onSelect={(name) => navigate(link('transactions', '&category=' + encodeURIComponent(name)))} /><Chart title="Provincial observed spending" points={group(rows, (item) => item.province, (item) => item.amount)} moneyValues onSelect={(name) => navigate(link('transactions', '&province=' + encodeURIComponent(name)))} /><Chart title="Gambling and liquor monthly expenditure" points={group(rows.filter((item) => ['Gambling', 'Liquor'].includes(item.category)), (item) => item.at.slice(0, 7), (item) => item.amount)} moneyValues /><Chart title="Intervention outcomes" points={group(interventions, (item) => item.status.replaceAll('_', ' '))} /></div>
    <TransactionTable title="Recent flagged transactions" transactions={rows.filter((item) => item.score >= state.settings.riskThreshold).slice(-8).toReversed()} />
    <div className="grid gap-4 xl:grid-cols-2">
      <DataTable title="Active intervention queue" rows={active} onOpen={(item) => navigate(link('interventions', '&record=' + item.id))} columns={[{ label: 'Reference', value: (item) => item.id }, { label: 'Transaction', value: (item) => item.transaction }, { label: 'State', value: (item) => item.status }]} />
      <Chart title="Communication delivery" points={group(messages, (item) => item.status)} />
    </div>
    <DataTable title="Recent risk alerts" rows={alerts.toSorted((a, b) => b.at.localeCompare(a.at)).slice(0, 5)} columns={[{ label: 'Reference', value: (item) => item.id }, { label: 'Reason', value: (item) => item.reason }, { label: 'Review status', value: (item) => item.status }]} />
    <section className="settings-card flex flex-wrap items-center justify-between gap-4"><div><h3>Integration readiness</h3><p className="sb-description">{state.integrations.length} provider configuration previews. No live institutional or payment connection established by these views.</p></div><Link className="settings-button secondary" to={route('integrations')}>Review dependencies</Link><Link className="settings-button secondary" to={route('geographic-risk')}>Geographic intelligence</Link></section>
    <p className="settings-card text-sm">Observed digital transactions do not establish unobserved cash expenditure or total income. Institutional and merchant connections are configuration previews.</p>
  </Page>
}
