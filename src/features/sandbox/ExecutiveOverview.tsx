import { Link, useSearchParams } from 'react-router-dom'
import { useSandbox } from './context'
import { Chart, DataTable, Metrics, Page, SandboxFilters } from './shared'
import { filterTransactions, group, money, route, sum } from './selectors'
import { TransactionTable } from '../transactions/TransactionPages'
import { liveStates } from './engine'
import type { Workspace } from '../dashboard/workspaceData'

export default function ExecutiveOverview({ workspace, institution }: { workspace: Workspace; institution?: 'nsfas' | 'sassa' }) {
  const { state } = useSandbox()
  const [params] = useSearchParams()
  const rows = filterTransactions(state, workspace, params, undefined, institution)
  const personIds = new Set(rows.map((item) => item.beneficiary))
  const merchantIds = new Set(rows.map((item) => item.merchant))
  const interventions = state.interventions.filter((item) => rows.some((transaction) => transaction.id === item.transaction))
  const active = interventions.filter((item) => liveStates.includes(item.status))
  const prefix = institution ? institution.toUpperCase() + ' Intelligence' : 'Financial Intelligence Command Centre'
  const link = (path: string, extra = '') => route(path) + '?' + new URLSearchParams(params) + (institution ? '&institution=' + institution : '') + extra
  return <Page title={prefix} description={institution ? 'Explore observed expenditure, funding categories and educational engagement using fictional institutional records.' : 'A unified view of observed spending, review indicators, learning and financial inclusion.'} prompt="Explain the financial intelligence dashboard measures and their limitations." actions={<Link to={route('intervention-simulator')} className="settings-button">Run intervention scenario</Link>}>
    <SandboxFilters workspace={workspace} forcedInstitution={institution} />
    <Metrics items={[
      { label: 'Monitored transactions', value: rows.length, href: link('transactions') },
      { label: 'Monitored transaction value', value: money(sum(rows)), href: link('transactions') },
      { label: 'Transactions flagged', value: rows.filter((item) => item.score >= state.settings.riskThreshold).length, href: link('risk-intelligence') },
      { label: 'Active interventions', value: active.length, href: link('interventions') },
      { label: 'Monitored beneficiaries', value: personIds.size, href: link('beneficiary-registry') },
      { label: 'Verified merchants', value: state.merchants.filter((item) => merchantIds.has(item.id) && item.status === 'Verified').length, href: link('merchants') },
      { label: 'Gambling expenditure', value: money(sum(rows.filter((item) => item.category === 'Gambling'))), href: link('gambling') },
      { label: 'Liquor expenditure', value: money(sum(rows.filter((item) => item.category === 'Liquor'))), href: link('liquor') },
      { label: 'Education completed', value: interventions.filter((item) => item.completedAt).length, href: link('education') },
      { label: 'NSFAS references', value: new Set(rows.filter((item) => item.institution === 'nsfas').map((item) => item.beneficiary)).size, href: route('nsfas') },
      { label: 'SASSA references', value: new Set(rows.filter((item) => item.institution === 'sassa').map((item) => item.beneficiary)).size, href: route('sassa') },
      { label: 'Active SMMEs', value: merchantIds.size, href: route('smme-credit') },
    ]} />
    <div className="grid gap-4 xl:grid-cols-2"><Chart title="Transaction volume over time" points={group(rows, (item) => item.at.slice(0, 7))} /><Chart title="Expenditure by category" points={group(rows, (item) => item.category, (item) => item.amount)} moneyValues /><Chart title="Provincial observed spending" points={group(rows, (item) => item.province, (item) => item.amount)} moneyValues /><Chart title="Intervention outcomes" points={group(interventions, (item) => item.status.replaceAll('_', ' '))} /></div>
    <TransactionTable title="Recent flagged transactions" transactions={rows.filter((item) => item.score >= state.settings.riskThreshold).slice(-8).toReversed()} />
    <div className="grid gap-4 xl:grid-cols-2">
      <DataTable title="Active intervention queue" rows={active} columns={[{ label: 'Reference', value: (item) => item.id }, { label: 'Transaction', value: (item) => item.transaction }, { label: 'State', value: (item) => item.status }]} />
      <Chart title="Communication delivery" points={group(state.messages.filter((item) => (institution ?? (workspace === 'global' ? '' : workspace)) ? item.institution === (institution ?? workspace) : true), (item) => item.status)} />
    </div>
    <p className="settings-card text-sm">Observed digital transactions do not establish unobserved cash expenditure or total income. Institutional and merchant connections are configuration previews.</p>
  </Page>
}
