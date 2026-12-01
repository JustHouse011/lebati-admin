import { useState } from 'react'
import { useSandbox } from '../sandbox/context'
import { AuditTimeline, Chart, DataTable, Drawer, Field, Metrics, Page, RecordFields, Status, Tabs } from '../sandbox/shared'
import { group, money } from '../sandbox/selectors'
import { useTab } from '../sandbox/hooks'
import type { RetailCampaign } from '../sandbox/types'
import type { Workspace } from '../dashboard/workspaceData'

function CampaignWizard({ close, workspace }: { close: () => void; workspace: Workspace }) {
  const { state, dispatch } = useSandbox()
  const merchants = state.merchants.filter((item) => item.status === 'Verified' && (workspace === 'global' || item.institution === workspace))
  const [step, setStep] = useState(0)
  const [draft, setDraft] = useState<RetailCampaign>({ id: 'CAM-' + crypto.randomUUID().slice(0, 8), merchant: merchants[0]?.id ?? '', name: '', description: '', type: 'Fixed', value: 20, from: '2026-12-01', to: '2027-01-31', eligibility: 'One sample voucher per participant', limit: 50, terms: 'Fictional reward with no financial value.', status: 'Draft' })
  return <Drawer title="Create a retail campaign" onClose={close}>
    <ol className="sb-wizard-steps">{['Campaign', 'Reward & dates', 'Terms & review'].map((label, index) => <li key={label} aria-current={step === index ? 'step' : undefined}>{label}</li>)}</ol>
    <form className="space-y-4" onSubmit={(event) => { event.preventDefault(); if (step < 2) setStep(step + 1); else if (dispatch({ type: 'campaign', input: draft })) close() }}>
      {step === 0 && <><Field label="Campaign name"><input className="settings-input" required value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} maxLength={100} /></Field><Field label="Verified retail partner"><select className="settings-input" value={draft.merchant} onChange={(event) => setDraft({ ...draft, merchant: event.target.value })} required>{merchants.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></Field><Field label="Description"><textarea className="settings-input" value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} required maxLength={300} /></Field></>}
      {step === 1 && <><Field label="Discount type"><select className="settings-input" value={draft.type} onChange={(event) => setDraft({ ...draft, type: event.target.value as RetailCampaign['type'] })}><option>Fixed</option><option>Percentage</option></select></Field><Field label={draft.type === 'Fixed' ? 'Discount value (ZAR)' : 'Discount percentage'}><input className="settings-input" type="number" min=".01" max={draft.type === 'Percentage' ? 100 : 10000} step=".01" required value={draft.value} onChange={(event) => setDraft({ ...draft, value: Number(event.target.value) })} /></Field><Field label="Start date"><input className="settings-input" type="date" required value={draft.from} onChange={(event) => setDraft({ ...draft, from: event.target.value })} /></Field><Field label="End date"><input className="settings-input" type="date" min={draft.from} required value={draft.to} onChange={(event) => setDraft({ ...draft, to: event.target.value })} /></Field></>}
      {step === 2 && <><Field label="Eligibility"><textarea className="settings-input" value={draft.eligibility} required onChange={(event) => setDraft({ ...draft, eligibility: event.target.value })} /></Field><Field label="Voucher limit"><input className="settings-input" type="number" min="1" max="10000" required value={draft.limit} onChange={(event) => setDraft({ ...draft, limit: Number(event.target.value) })} /></Field><Field label="Terms and conditions"><textarea className="settings-input" value={draft.terms} required onChange={(event) => setDraft({ ...draft, terms: event.target.value })} /></Field><Field label="Initial campaign status"><select className="settings-input" value={draft.status} onChange={(event) => setDraft({ ...draft, status: event.target.value as RetailCampaign['status'] })}>{['Draft', 'Scheduled', 'Active'].map((entry) => <option key={entry}>{entry}</option>)}</select></Field><RecordFields fields={{ Campaign: draft.name, Reward: draft.type === 'Fixed' ? money(draft.value) : draft.value + '%', Period: draft.from + ' — ' + draft.to }} /></>}
      <div className="flex justify-between gap-3"><button type="button" className="settings-button secondary" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</button><button className="settings-button" type="submit" disabled={!merchants.length}>{step === 2 ? 'Create sample campaign' : 'Continue'}</button></div>
    </form>
  </Drawer>
}

export default function RewardsPage({ workspace }: { workspace: Workspace }) {
  const { state, dispatch } = useSandbox()
  const tabs = ['Overview', 'Retail partners', 'Campaigns', 'Digital vouchers', 'Redemptions', 'Analytics']
  const { tab, setTab } = useTab(tabs)
  const [wizard, setWizard] = useState(false)
  const [selected, setSelected] = useState('')
  const [voucherId, setVoucherId] = useState('')
  const merchants = state.merchants.filter((item) => workspace === 'global' || item.institution === workspace)
  const campaigns = state.campaigns.filter((item) => merchants.some((merchant) => merchant.id === item.merchant))
  const vouchers = state.vouchers.filter((item) => (workspace === 'global' || item.institution === workspace) && campaigns.some((campaign) => campaign.id === item.campaign))
  const campaign = campaigns.find((item) => item.id === selected)
  const voucher = vouchers.find((item) => item.id === voucherId)
  const campaignForVoucher = state.campaigns.find((item) => item.id === voucher?.campaign)
  const redeemed = vouchers.filter((item) => item.status === 'Redeemed')
  return <Page title="Retail Rewards & Incentives" description="Configure fictional retailer offers and follow voucher issuance and redemption in the sandbox." actions={<button className="settings-button" type="button" onClick={() => setWizard(true)}>Create campaign</button>}>
    <Metrics items={[{ label: 'Active campaigns', value: campaigns.filter((item) => item.status === 'Active').length }, { label: 'Participating retailers', value: new Set(campaigns.map((item) => item.merchant)).size }, { label: 'Vouchers issued', value: vouchers.length }, { label: 'Redeemed', value: redeemed.length }, { label: 'Redemption rate', value: (vouchers.length ? redeemed.length / vouchers.length * 100 : 0).toFixed(1) + '%' }, { label: 'Sample savings', value: money(redeemed.reduce((total, item) => total + item.saving, 0)) }]} />
    <Tabs items={tabs} value={tab} onChange={setTab} />
    {['Overview', 'Analytics'].includes(tab) && <div className="grid gap-4 lg:grid-cols-2"><Chart title="Voucher outcomes" points={group(vouchers, (item) => item.status)} /><Chart title="Campaign status" points={group(campaigns, (item) => item.status)} /></div>}
    {['Overview', 'Campaigns'].includes(tab) && <DataTable title="Retail campaigns" rows={campaigns} onOpen={(item) => setSelected(item.id)} columns={[{ label: 'Campaign', value: (item) => item.name }, { label: 'Retailer', value: (item) => state.merchants.find((merchant) => merchant.id === item.merchant)?.name ?? item.merchant }, { label: 'Reward', value: (item) => item.type === 'Fixed' ? money(item.value) : item.value + '%' }, { label: 'Start', value: (item) => item.from }, { label: 'End', value: (item) => item.to }, { label: 'Status', value: (item) => item.status, render: (item) => <Status value={item.status} /> }]} />}
    {tab === 'Retail partners' && <DataTable title="Participating retail partners" rows={merchants.filter((item) => item.status === 'Verified')} columns={[{ label: 'Business', value: (item) => item.name }, { label: 'Location', value: (item) => item.town }, { label: 'Category', value: (item) => item.category }, { label: 'Verification', value: (item) => item.status }]} />}
    {['Digital vouchers', 'Redemptions'].includes(tab) && <DataTable title="Digital vouchers" rows={tab === 'Redemptions' ? redeemed : vouchers} onOpen={(item) => setVoucherId(item.id)} columns={[{ label: 'Reference', value: (item) => item.id }, { label: 'Campaign', value: (item) => item.campaign }, { label: 'Masked reference', value: (item) => item.beneficiary }, { label: 'Status', value: (item) => item.status }, { label: 'Sample saving', value: (item) => item.saving, render: (item) => money(item.saving) }]} />}
    {campaign && <Drawer title={campaign.name} onClose={() => setSelected('')}>
      <RecordFields fields={{ Description: campaign.description, 'Sample reward': campaign.type === 'Fixed' ? money(campaign.value) : campaign.value + '%', Eligibility: campaign.eligibility, Terms: campaign.terms, 'Voucher limit': campaign.limit, Period: campaign.from + ' — ' + campaign.to }} />
      <Field label="Campaign status"><select className="settings-input" value={campaign.status} onChange={(event) => dispatch({ type: 'campaignStatus', id: campaign.id, status: event.target.value as RetailCampaign['status'] })}>{['Draft', 'Scheduled', 'Active', 'Paused', 'Completed', 'Expired'].map((entry) => <option key={entry}>{entry}</option>)}</select></Field>
      <form className="space-y-3" onSubmit={(event) => { event.preventDefault(); const form = new FormData(event.currentTarget); dispatch({ type: 'voucher', campaign: campaign.id, beneficiary: String(form.get('beneficiary')) }) }}>
        <Field label="Fictional beneficiary"><select className="settings-input" name="beneficiary">{state.beneficiaries.filter((item) => workspace === 'global' || item.institution === workspace).map((item) => <option key={item.id}>{item.id}</option>)}</select></Field><button className="settings-button" type="submit" disabled={campaign.status !== 'Active'}>Issue sample voucher</button>
      </form><AuditTimeline resource={campaign.id} />
    </Drawer>}
    {voucher && campaignForVoucher && <Drawer title="Digital voucher preview" onClose={() => setVoucherId('')}>
      <section className="sb-voucher"><p className="text-xs uppercase tracking-widest">Sandbox reward · no cash value</p><h3 className="my-4 text-3xl">{campaignForVoucher.type === 'Fixed' ? money(campaignForVoucher.value) : campaignForVoucher.value + '%'} off</h3><p>{campaignForVoucher.name}</p><p className="mt-4 font-mono text-sm">{voucher.id}</p><p className="mt-2 text-xs">{campaignForVoucher.terms}</p></section>
      <form className="space-y-3" onSubmit={(event) => { event.preventDefault(); const form = new FormData(event.currentTarget); dispatch({ type: 'redeem', id: voucher.id, basket: Number(form.get('basket')) }) }}>
        <Field label="Sample basket value (ZAR)"><input type="number" min=".01" step=".01" defaultValue="100" required className="settings-input" name="basket" /></Field><button className="settings-button" type="submit" disabled={voucher.status !== 'Issued'}>Redeem in sandbox</button>
      </form><Status value={voucher.status} /><AuditTimeline resource={voucher.id} />
    </Drawer>}
    {wizard && <CampaignWizard workspace={workspace} close={() => setWizard(false)} />}
  </Page>
}
