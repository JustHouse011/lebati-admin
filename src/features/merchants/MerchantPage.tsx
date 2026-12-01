import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useSandbox } from '../sandbox/context'
import { badgeEligible, verificationChecklist } from '../sandbox/engine'
import { AuditTimeline, Chart, DataTable, Drawer, Field, Metrics, Page, RecordFields, SandboxFilters, Status, Tabs } from '../sandbox/shared'
import { filterTransactions, group, money, route, sum } from '../sandbox/selectors'
import { useTab } from '../sandbox/hooks'
import { TransactionTable } from '../transactions/TransactionPages'
import type { Merchant } from '../sandbox/types'
import type { Workspace } from '../dashboard/workspaceData'
import MerchantWizard from './MerchantWizard'

export default function MerchantPage({ workspace, verification = false, smme = false }: { workspace: Workspace; verification?: boolean; smme?: boolean }) {
  const { state, dispatch } = useSandbox()
  const [params] = useSearchParams()
  const institution = workspace === 'global' ? params.get('institution') : workspace
  const rows = state.merchants.filter((item) => (!institution || item.institution === institution) && (!params.get('province') || item.province === params.get('province')) && (!params.get('category') || item.category === params.get('category')))
  const transactions = filterTransactions(state, workspace, params)
  const [selected, setSelected] = useState(params.get('record') ?? '')
  const [wizard, setWizard] = useState<Merchant | 'new' | null>(null)
  const [notice, setNotice] = useState('')
  const [view, setView] = useState('Table')
  const [period, setPeriod] = useState(90)
  const [checklist, setChecklist] = useState<string[]>([])
  const [decision, setDecision] = useState<Merchant['status']>('Under review')
  const [note, setNote] = useState('')
  const [document, setDocument] = useState('')
  const [status, setStatus] = useState('')
  const tabs = verification ? ['Verification requests', 'Completed', 'Additional information', 'Badge management'] : smme ? ['Financial profiles', 'Observed revenue', 'Patronage', 'Profile completeness'] : ['Directory', 'Onboarding trends', 'Category performance']
  const { tab, setTab } = useTab(tabs)
  const selectedMerchant = state.merchants.find((item) => item.id === selected)
  const start = Date.parse('2026-12-01T23:59:59+02:00') - period * 86400000
  const observed = transactions.filter((item) => Date.parse(item.at) >= start)
  const txFor = (id: string) => observed.filter((transaction) => transaction.merchant === id)
  const eligible = rows.filter((item) => badgeEligible(item))
  const filtered = rows.filter((item) => (!status || item.status === status) && (!verification || (tab === 'Completed' ? ['Verified', 'Rejected'].includes(item.status) : tab === 'Additional information' ? item.status === 'Additional information required' : true)))
  const title = smme ? 'SMME Credit Intelligence' : verification ? 'Merchant Verification' : 'Merchant Management'
  const open = (merchant: Merchant) => { setSelected(merchant.id); setChecklist(merchant.checklist); setDecision('Under review'); setNote(merchant.note); setDocument('') }
  return <Page title={title} description={smme ? 'Observed digital trade and patronage profiles. Indicators are illustrative and provide no lending recommendation.' : verification ? 'Review fictional documents, contact evidence and responsible-trading badge eligibility.' : 'Register and manage fictional merchants, trading information and evidence.'} prompt="Explain merchant verification evidence and the limits of observed financial profiles." actions={!smme && !verification ? <button type="button" className="settings-button" onClick={() => setWizard('new')}>Register merchant</button> : undefined}>
    <Metrics items={[{ label: 'Registered merchants', value: rows.length }, { label: 'Verified', value: rows.filter((item) => item.status === 'Verified').length }, { label: 'Pending verification', value: rows.filter((item) => item.status === 'Verification pending').length }, { label: 'Eligible for badge', value: eligible.length }]} />
    <SandboxFilters workspace={workspace} /><Tabs items={tabs} value={tab} onChange={setTab} />
    {notice && <p className="sb-sandbox-note sb-success" role="status">{notice}<button className="ml-auto underline" onClick={() => setNotice('')}>Dismiss</button></p>}
    <div className="settings-card flex flex-wrap items-end gap-3">
      <Field label="Merchant status"><select className="settings-input" value={status} onChange={(event) => setStatus(event.target.value)}><option value="">All statuses</option>{[...new Set(rows.map((item) => item.status))].map((entry) => <option key={entry}>{entry}</option>)}</select></Field>
      {smme ? <Field label="Observation period"><select className="settings-input" value={period} onChange={(event) => setPeriod(Number(event.target.value))}>{[30, 90, 180].map((entry) => <option key={entry} value={entry}>{entry} days ending 1 December 2026</option>)}</select></Field> : <Field label="Directory view"><select className="settings-input" value={view} onChange={(event) => setView(event.target.value)}><option>Table</option><option>Grid</option></select></Field>}
    </div>
    {view === 'Grid' && !smme ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{filtered.map((item) => <button key={item.id} type="button" className="settings-card text-left transition hover:border-blue-500" onClick={() => open(item)}><h3>{item.name}</h3><p className="my-2 text-sm opacity-70">{item.category} · {item.town}</p><Status value={item.status} /></button>)}</div> :
      <DataTable title={smme ? 'SMME financial profiles' : 'Merchant directory'} rows={filtered} onOpen={open} columns={[
        { label: 'Business', value: (item) => item.name }, { label: 'Reference', value: (item) => item.id }, { label: 'Category', value: (item) => item.category },
        { label: 'Province', value: (item) => item.province }, { label: 'Observed revenue (ZAR)', value: (item) => sum(txFor(item.id)), render: (item) => money(sum(txFor(item.id))) },
        { label: 'Transactions', value: (item) => txFor(item.id).length }, { label: 'Patronage', value: (item) => new Set(txFor(item.id).map((entry) => entry.beneficiary)).size },
        { label: 'Status', value: (item) => item.status, render: (item) => <Status value={item.status} /> }, { label: 'Badge', value: (item) => item.badge },
      ]} />}
    <div className="grid gap-4 xl:grid-cols-2">{smme ? <><Chart title="Observed monthly revenue" points={group(observed.filter((item) => rows.some((merchant) => merchant.id === item.merchant)), (item) => item.at.slice(0, 7), (item) => item.amount)} moneyValues /><Chart title="Patronage by merchant" points={rows.map((item) => ({ name: item.name, value: new Set(txFor(item.id).map((entry) => entry.beneficiary)).size }))} /></> : <><Chart title="Verification outcomes" points={group(filtered, (item) => item.status)} /><Chart title="Business category distribution" points={group(filtered, (item) => item.category)} /></>}</div>
    {selectedMerchant && <Drawer title={selectedMerchant.name} onClose={() => setSelected('')}>
      <RecordFields fields={{ Reference: selectedMerchant.id, Category: selectedMerchant.category, Contact: selectedMerchant.contact, 'Sample owner': selectedMerchant.owner, Location: selectedMerchant.town + ', ' + selectedMerchant.province, Registration: selectedMerchant.registration, Status: selectedMerchant.status, Licence: selectedMerchant.licence, Badge: selectedMerchant.badge, 'Observed revenue': money(sum(txFor(selectedMerchant.id))), 'Distinct patrons': new Set(txFor(selectedMerchant.id).map((item) => item.beneficiary)).size, 'Data completeness': selectedMerchant.checklist.length + ' evidence checks', 'Cash revenue': 'Unknown; excluded from observations' }} />
      {verification ? <form className="space-y-4" onSubmit={(event) => { event.preventDefault(); dispatch({ type: 'verify', id: selectedMerchant.id, status: decision, checklist, note }) }}>
        <fieldset className="space-y-2"><legend className="mb-2 text-base">Verification checklist</legend>{[...verificationChecklist, ...(['Gambling', 'Liquor'].includes(selectedMerchant.category) ? ['Licence'] : [])].map((entry) => <label key={entry} className="flex items-start gap-2 text-sm"><input type="checkbox" checked={checklist.includes(entry)} onChange={(event) => setChecklist(event.target.checked ? [...checklist, entry] : checklist.filter((item) => item !== entry))} />{entry} · fictional evidence</label>)}</fieldset>
        <Field label="Verification decision"><select className="settings-input" value={decision} onChange={(event) => setDecision(event.target.value as Merchant['status'])}>{['Under review', 'Additional information required', 'Verified', 'Rejected', 'Suspended'].map((entry) => <option key={entry}>{entry}</option>)}</select></Field>
        <Field label="Decision note"><textarea className="settings-input" required minLength={5} value={note} onChange={(event) => setNote(event.target.value)} maxLength={500} /></Field><button type="submit" className="settings-button">Confirm sample verification</button>
      </form> : <button className="settings-button" type="button" onClick={() => { setWizard(selectedMerchant); setSelected('') }}>Edit merchant</button>}
      <section><h3 className="mb-2">Sample documents</h3><div className="flex flex-wrap gap-2">{selectedMerchant.documents.map((entry) => <button key={entry} type="button" className="settings-button secondary" onClick={() => setDocument(entry)}>{entry}</button>)}</div>{document && <div className="mt-3 rounded-xl border border-dashed border-slate-400 p-5 text-sm"><h4>{document}</h4><p className="mt-2">SYNTHETIC DOCUMENT PREVIEW</p><p>Associated merchant {selectedMerchant.id}. No real licensing or registration document is present.</p></div>}</section>
      <Field label={state.settings.badgeName + ' badge'}><select className="settings-input" value={selectedMerchant.badge} onChange={(event) => dispatch({ type: 'badge', id: selectedMerchant.id, status: event.target.value as Merchant['badge'] })}>{['Not eligible', 'Eligibility under review', 'Eligible', 'Issued', 'Expired', 'Revoked'].map((entry) => <option key={entry}>{entry}</option>)}</select></Field><p className="text-xs opacity-70">A platform badge does not replace a government licence.</p>
      <TransactionTable transactions={txFor(selectedMerchant.id)} /><AuditTimeline resource={selectedMerchant.id} />
      {!verification && <Link className="settings-button secondary" to={route('merchant-verification')}>Open verification workbench</Link>}
    </Drawer>}
    {wizard && <MerchantWizard merchant={wizard === 'new' ? undefined : wizard} workspace={workspace} onComplete={() => setNotice('Sample registration saved. The merchant is pending evidence review; this does not establish regulatory licensing.')} close={() => setWizard(null)} />}
  </Page>
}
