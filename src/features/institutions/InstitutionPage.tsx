import { useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { useSandbox } from '../sandbox/context'
import ExecutiveOverview from '../sandbox/ExecutiveOverview'
import { Chart, DataTable, Drawer, Page, RecordFields, SandboxFilters, Tabs } from '../sandbox/shared'
import { filterTransactions, group, money, route, sum } from '../sandbox/selectors'
import { useTab } from '../sandbox/hooks'
import { TransactionTable } from '../transactions/TransactionPages'
import type { Workspace } from '../dashboard/workspaceData'

export default function InstitutionPage({ workspace, institution }: { workspace: Workspace; institution: 'nsfas' | 'sassa' }) {
  const { state } = useSandbox()
  const [params] = useSearchParams()
  const [selected, setSelected] = useState('')
  const tabs = institution === 'nsfas' ? ['Institutional overview', 'Universities', 'TVET colleges', 'Beneficiary analytics', 'Disbursement analytics', 'Transaction monitoring', 'Risk indicators', 'Education engagement'] :
    ['Grant overview', 'Beneficiary analytics', 'Disbursement analytics', 'Expenditure categories', 'Geographic intelligence', 'Risk indicators', 'Education engagement']
  const { tab, setTab } = useTab(tabs)
  if (workspace !== 'global' && workspace !== institution) return <Page title={institution.toUpperCase() + ' Intelligence'} description="This institutional view is outside the selected workspace."><p className="settings-card">Select Global or {institution.toUpperCase()} in the workspace switcher.</p></Page>
  const transactions = filterTransactions(state, workspace, params, undefined, institution)
  const institutions = state.institutions.filter((item) => item.scope === institution && (!params.get('province') || item.province === params.get('province')))
  const profile = institutions.find((item) => item.id === selected)
  return <div className="space-y-5">
    <div className="sandbox-area"><Tabs items={tabs} value={tab} onChange={setTab} label="Institution views" /></div>
    {['Institutional overview', 'Grant overview'].includes(tab) ? <ExecutiveOverview workspace={workspace} institution={institution} /> :
      <Page title={institution.toUpperCase() + ' · ' + tab} description="Fictional programme observations for presentation. Institutional data connections remain unavailable.">
        <SandboxFilters workspace={workspace} forcedInstitution={institution} />
        {['Universities', 'TVET colleges'].includes(tab) && <DataTable title={tab} rows={institutions.filter((item) => tab === 'Universities' ? item.type === 'University' : item.type === 'TVET college')} onOpen={(item) => setSelected(item.id)} columns={[{ label: 'Institution', value: (item) => item.name }, { label: 'Province', value: (item) => item.province }, { label: 'Status', value: (item) => item.status }]} />}
        {tab === 'Transaction monitoring' && <TransactionTable transactions={transactions} />}
        {['Beneficiary analytics', 'Disbursement analytics', 'Expenditure categories', 'Risk indicators', 'Education engagement'].includes(tab) && <div className="grid gap-4 xl:grid-cols-2">
          <Chart title={tab === 'Risk indicators' ? 'Flagged transaction volume' : 'Observed programme expenditure'} points={group(tab === 'Risk indicators' ? transactions.filter((item) => item.score >= state.settings.riskThreshold) : transactions, (item) => item.programme, (item) => tab === 'Risk indicators' ? 1 : item.amount)} moneyValues={tab !== 'Risk indicators'} />
          <Chart title={tab === 'Education engagement' ? 'Education engagement' : 'Observed category distribution'} points={tab === 'Education engagement' ? group(state.interventions.filter((item) => transactions.some((row) => row.id === item.transaction)), (item) => item.completedAt ? 'Completed' : 'Pending') : group(transactions, (item) => item.category, (item) => item.amount)} moneyValues={tab !== 'Education engagement'} />
          <p className="settings-card text-sm leading-6">Grant eligibility and funding status do not establish financial misuse. Sample digital disbursement observations are not official grant amounts or total income. Cash expenditure after withdrawal is unknown.</p>
        </div>}
        {tab === 'Geographic intelligence' && <section className="settings-card"><Chart title="Provincial observed expenditure" points={group(transactions, (item) => item.province, (item) => item.amount)} moneyValues /><Link className="settings-button mt-3" to={route('geographic-risk')}>Open geographic intelligence</Link></section>}
      </Page>}
    {profile && <Drawer title={profile.name} onClose={() => setSelected('')}><RecordFields fields={{ Type: profile.type, Province: profile.province, 'Monitored sample references': new Set(transactions.filter((item) => item.province === profile.province).map((item) => item.beneficiary)).size, 'Observed spending': money(sum(transactions.filter((item) => item.province === profile.province))), Source: 'Fictional geographic cohort proxy; enrolment attribution is not verified', 'Data sharing': 'No institutional connection' }} /><Chart title="Provincial category observations" points={group(transactions.filter((item) => item.province === profile.province), (item) => item.category, (item) => item.amount)} moneyValues /></Drawer>}
  </div>
}
