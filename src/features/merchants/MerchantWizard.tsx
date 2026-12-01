import { useState } from 'react'
import { useSandbox } from '../sandbox/context'
import { merchantInput } from '../sandbox/engine'
import { Drawer, Field, RecordFields } from '../sandbox/shared'
import { categories, provinces, type Merchant } from '../sandbox/types'
import { OtpExperience } from '../otp/OtpSimulator'
import type { Workspace } from '../dashboard/workspaceData'

const steps = ['Business', 'Owner & contact', 'Location', 'Trading', 'Verify contact', 'Documents', 'Review']
export default function MerchantWizard({ merchant, workspace, close, onComplete }: { merchant?: Merchant; workspace: Workspace; close: () => void; onComplete?: () => void }) {
  const { dispatch } = useSandbox()
  const [step, setStep] = useState(0)
  const [error, setError] = useState('')
  const [draft, setDraft] = useState({
    name: merchant?.name ?? '', institution: merchant?.institution ?? (workspace === 'sassa' ? 'sassa' : 'nsfas'),
    owner: merchant?.owner ?? 'Sample owner', contact: merchant?.contact ?? 'owner@merchant.example',
    province: merchant?.province ?? 'Gauteng', town: merchant?.town ?? 'Pretoria',
    registration: merchant?.registration ?? 'SYN-REG-001', category: merchant?.category ?? 'Groceries',
    mcc: merchant?.mcc ?? '5411', contactVerified: false, documents: merchant?.documents ?? ['SYN-registration-preview'],
  })
  return <Drawer title={merchant ? 'Edit merchant registration' : 'Register a sample merchant'} onClose={close}>
    <ol className="sb-wizard-steps" aria-label="Merchant registration steps">{steps.map((label, index) => <li key={label} aria-current={step === index ? 'step' : undefined}>{index + 1}. {label}</li>)}</ol>
    <p role="status" className="sb-eyebrow mb-3">Step {step + 1} of {steps.length} · {steps[step]}</p><progress className="sb-meter mb-5" aria-label="Merchant registration progress" value={step + 1} max={steps.length} />
    <form className="space-y-4" onSubmit={(event) => {
      event.preventDefault()
      if (step < 6) { setStep(step + 1); return }
      const result = merchantInput.safeParse(draft)
      if (!result.success) { setError(result.error.issues[0].message); return }
      if (dispatch({ type: 'merchant', id: merchant?.id, input: result.data })) { onComplete?.(); close() }
    }}>
      {step === 0 && <><Field label="Business name"><input className="settings-input" required minLength={2} maxLength={100} value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} /></Field><Field label="Institution"><select className="settings-input" value={draft.institution} disabled={workspace !== 'global'} onChange={(event) => setDraft({ ...draft, institution: event.target.value as 'nsfas' | 'sassa' })}><option value="nsfas">NSFAS</option><option value="sassa">SASSA</option></select></Field></>}
      {step === 1 && <><Field label="Sample owner name"><input className="settings-input" required minLength={2} value={draft.owner} onChange={(event) => setDraft({ ...draft, owner: event.target.value })} /></Field><Field label="Fictional contact email"><input className="settings-input" type="email" required pattern=".+@.+\.example" title="Use a fictional .example address" value={draft.contact} onChange={(event) => setDraft({ ...draft, contact: event.target.value, contactVerified: false })} /></Field></>}
      {step === 2 && <><Field label="Province"><select className="settings-input" value={draft.province} onChange={(event) => setDraft({ ...draft, province: event.target.value })}>{provinces.map((province) => <option key={province}>{province}</option>)}</select></Field><Field label="Town or city"><input className="settings-input" minLength={2} required value={draft.town} onChange={(event) => setDraft({ ...draft, town: event.target.value })} /></Field></>}
      {step === 3 && <><Field label="Business category"><select className="settings-input" value={draft.category} onChange={(event) => setDraft({ ...draft, category: event.target.value as Merchant['category'] })}>{categories.map((category) => <option key={category}>{category}</option>)}</select></Field><Field label="Merchant Category Code"><input className="settings-input" inputMode="numeric" pattern="[0-9]{4}" required value={draft.mcc} onChange={(event) => setDraft({ ...draft, mcc: event.target.value })} /></Field></>}
      {step === 4 && <div>{draft.contactVerified ? <p role="status">Sample contact verification completed.</p> : <p className="text-sm">Complete the isolated contact challenge before continuing.</p>}</div>}
      {step === 5 && <><Field label="Synthetic registration reference"><input className="settings-input" required minLength={3} value={draft.registration} onChange={(event) => setDraft({ ...draft, registration: event.target.value })} /></Field><fieldset className="space-y-2 text-sm"><legend className="mb-2">Sample documentation</legend>{['SYN-registration-preview', 'SYN-trading-preview', 'SYN-licence-preview'].map((name) => <label className="flex items-center gap-2" key={name}><input type="checkbox" checked={draft.documents.includes(name)} onChange={(event) => setDraft({ ...draft, documents: event.target.checked ? [...draft.documents, name] : draft.documents.filter((entry) => entry !== name) })} />{name}</label>)}</fieldset><p className="text-xs opacity-70">Document previews represent fictional evidence only. Real document upload is excluded.</p></>}
      {step === 6 && <RecordFields fields={{ Business: draft.name, Owner: draft.owner, Contact: draft.contact, Location: draft.town + ', ' + draft.province, Category: draft.category, MCC: draft.mcc, Registration: draft.registration, Documents: draft.documents.join(', '), 'Contact verification': draft.contactVerified ? 'Complete' : 'Incomplete' }} />}
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <div className="sb-wizard-footer flex justify-between gap-3"><button type="button" className="settings-button secondary" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</button><button type="submit" className="settings-button" disabled={step === 4 && !draft.contactVerified}>{step === 6 ? 'Submit sample registration' : 'Continue'}</button></div>
    </form>
    {step === 4 && !draft.contactVerified && <OtpExperience institution={draft.institution} onVerified={() => setDraft((current) => ({ ...current, contactVerified: true }))} />}
  </Drawer>
}
