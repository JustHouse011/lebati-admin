import { useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useSandbox } from '../sandbox/context'
import { AuditTimeline, Chart, DataTable, Drawer, Field, Metrics, Page, RecordFields, SandboxFilters, Status } from '../sandbox/shared'
import { dateTime, filterTransactions, group } from '../sandbox/selectors'
import type { Workspace } from '../dashboard/workspaceData'

export default function RiskPage({ workspace }: { workspace: Workspace }) {
  const { state, dispatch } = useSandbox()
  const [params] = useSearchParams()
  const transactions = filterTransactions(state, workspace, params)
  const alerts = state.alerts.filter((item) => transactions.some((transaction) => transaction.id === item.transaction))
  const [selected, setSelected] = useState('')
  const [reviewing, setReviewing] = useState(false)
  const alert = state.alerts.find((item) => item.id === selected)
  const transaction = state.transactions.find((item) => item.id === alert?.transaction)
  const merchant = state.merchants.find((item) => item.id === transaction?.merchant)
  const review = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!alert) return
    const form = new FormData(event.currentTarget)
    if (dispatch({ type: 'alert', id: alert.id, status: String(form.get('status')), reviewer: String(form.get('reviewer')), notes: String(form.get('notes')) })) setReviewing(false)
  }
  return <Page title="AI Risk Intelligence" description="Review explainable synthetic risk indicators and record human decisions." prompt="Explain the evidence a reviewer needs before acting on a risk indicator.">
    <Metrics items={[{ label: 'High-risk transactions', value: transactions.filter((item) => item.score >= state.settings.riskThreshold).length }, { label: 'Medium risk', value: transactions.filter((item) => item.score >= 40 && item.score < state.settings.riskThreshold).length }, { label: 'Low risk', value: transactions.filter((item) => item.score < 40).length }, { label: 'Alerts awaiting review', value: alerts.filter((item) => !['Resolved', 'False positive'].includes(item.status)).length }]} />
    <SandboxFilters workspace={workspace} />
    <div className="grid gap-4 xl:grid-cols-2"><Chart title="Risk distribution" points={group(transactions, (item) => item.score >= state.settings.riskThreshold ? 'High' : item.score >= 40 ? 'Medium' : 'Low')} /><Chart title="Risk trends" points={group(alerts, (item) => item.at.slice(0, 7))} /></div>
    <DataTable title="Risk alert management" rows={alerts} onOpen={(item) => setSelected(item.id)} columns={[
      { label: 'Reference', value: (item) => item.id }, { label: 'Category', value: (item) => item.category }, { label: 'Related transaction', value: (item) => item.transaction },
      { label: 'Simulated confidence (%)', value: (item) => item.confidence }, { label: 'Detection reason', value: (item) => item.reason },
      { label: 'Date detected', value: (item) => item.at, render: (item) => dateTime(item.at) }, { label: 'Reviewer', value: (item) => item.reviewer },
      { label: 'Status', value: (item) => item.status, render: (item) => <Status value={item.status} /> },
    ]} />
    <div className="grid gap-4 xl:grid-cols-2"><Chart title="Recipient concentration" points={group(transactions.filter((item) => item.score >= state.settings.riskThreshold), (item) => item.beneficiary).sort((a, b) => b.value - a.value).slice(0, 6)} /><Chart title="Provincial review indicators" points={group(transactions.filter((item) => item.score >= state.settings.riskThreshold), (item) => item.province)} /></div>
    {alert && <Drawer wide title={alert.id} onClose={() => { setSelected(''); setReviewing(false) }}>
      <h3 className="sb-section-title">Simulated indicator</h3><p className="text-sm">Confidence {alert.confidence}% · illustrative rule output</p><meter min="0" max="100" value={alert.confidence} className="sb-meter" aria-label="Illustrative confidence" /><h3 className="sb-section-title mt-5">Observed fictional evidence</h3><RecordFields fields={{ Reason: alert.reason, Merchant: merchant?.name ?? 'Unknown', Transaction: alert.transaction, 'Simulated confidence': alert.confidence + '%', 'Licence status': merchant?.licence ?? 'Unknown', 'Evidence / context': 'Synthetic category, activity pattern and merchant verification state', 'Related amount': transaction?.amount ?? 0, Reviewer: alert.reviewer, Status: alert.status, 'Reviewer notes': alert.notes }} />
      <h3 className="sb-section-title">Interpretation & human review</h3><p className="text-sm">This score is illustrative and does not establish illegal activity. Confirm independent evidence before consequential decisions.</p>
      <button className="settings-button" type="button" onClick={() => setReviewing(!reviewing)}>Record review decision</button>
      {reviewing && <form onSubmit={review} className="space-y-3">
        <Field label="Assigned reviewer"><select className="settings-input" name="reviewer" defaultValue={alert.reviewer}>{['Unassigned', 'Risk desk', 'Compliance desk', 'Programme services'].map((entry) => <option key={entry}>{entry}</option>)}</select></Field>
        <Field label="Review decision"><select className="settings-input" name="status">{['Under investigation', 'False positive', 'Reviewed risk', 'Escalated', 'Resolved'].map((entry) => <option key={entry}>{entry}</option>)}</select></Field>
        <Field label="Evidence and decision notes"><textarea className="settings-input" name="notes" required minLength={5} maxLength={500} /></Field>
        <button className="settings-button" type="submit">Confirm review</button>
      </form>}
      <AuditTimeline resource={alert.id} />
    </Drawer>}
  </Page>
}
