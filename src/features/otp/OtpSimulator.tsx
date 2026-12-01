import { useEffect, useId, useRef, useState } from 'react'
import { CheckCircle2, Fingerprint, ShieldCheck } from 'lucide-react'
import { useSandbox } from '../sandbox/context'
import { channels } from '../sandbox/engine'
import { DataTable, Field, Metrics, Page, Phone, Status, Tabs } from '../sandbox/shared'
import { useNow, useTab } from '../sandbox/hooks'
import type { Channel, OtpChallenge } from '../sandbox/types'
import type { Workspace } from '../dashboard/workspaceData'
import { createOtp, resendOtp, verifyOtp, type LocalOtp } from './otpMachine'

export function OtpExperience({ institution = 'nsfas', purpose = 'Merchant registration', onVerified }: { institution?: 'nsfas' | 'sassa'; purpose?: string; onVerified?: () => void }) {
  const { state, dispatch } = useSandbox()
  const policy = { length: 6, expiry: state.settings.otpExpiry, attempts: state.settings.otpAttempts, cooldown: state.settings.otpCooldown, resends: state.settings.otpResends }
  const [otp, setOtp] = useState<LocalOtp | null>(null)
  const [digits, setDigits] = useState(Array<string>(6).fill(''))
  const [channel, setChannel] = useState<Channel>('SMS')
  const [loading, setLoading] = useState(false)
  const [id, setId] = useState('')
  const now = useNow()
  const refs = useRef<(HTMLInputElement | null)[]>([])
  const loadingTimer = useRef<number | null>(null)
  const feedbackId = useId()
  useEffect(() => { if (id) refs.current[0]?.focus() }, [id])
  useEffect(() => () => { if (loadingTimer.current) window.clearTimeout(loadingTimer.current) }, [])
  const publish = (next: LocalOtp, reference = id) => {
    setOtp(next)
    const record: OtpChallenge = { id: reference, institution, purpose, recipient: 'SYN-***-019', channel, at: new Date(next.createdAt).toISOString(), status: next.status, attempts: next.attempts, resends: next.resends }
    dispatch({ type: 'otp', record })
  }
  useEffect(() => {
    if (otp && !['Verified', 'Expired', 'Locked'].includes(otp.status) && now >= otp.expiresAt) publish({ ...otp, status: 'Expired', error: 'The code has expired. Request a replacement.' })
    // The clock checks only the current in-memory challenge.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now])
  const begin = () => {
    const reference = 'OTP-' + crypto.randomUUID().slice(0, 8)
    setId(reference)
    publish(createOtp(Date.now(), policy), reference)
    setDigits(Array(6).fill(''))
    refs.current[0]?.focus()
  }
  const enter = (value: string, index: number) => {
    const clean = value.replace(/\D/g, '')
    if (clean.length > 1) {
      const next = [...digits]
      clean.slice(0, 6 - index).split('').forEach((digit, offset) => { next[index + offset] = digit })
      setDigits(next)
      refs.current[Math.min(5, index + clean.length)]?.focus()
    } else {
      setDigits((previous) => previous.map((digit, position) => position === index ? clean : digit))
      if (clean) refs.current[Math.min(5, index + 1)]?.focus()
    }
  }
  const blocked = !otp || ['Verified', 'Locked', 'Expired'].includes(otp.status)
  return <div className="space-y-4">
    <Field label="Preview channel"><select className="settings-input" value={channel} disabled={Boolean(otp && !['Verified', 'Expired', 'Locked'].includes(otp.status))} onChange={(event) => setChannel(event.target.value as Channel)}>{channels.map((entry) => <option key={entry}>{entry}</option>)}</select></Field>
    <Phone channel={channel}>
      <h3 className="text-lg">Verify sample contact</h3><p className="mt-2 text-sm">Destination +27 ** *** 0019</p>
      {!otp ? <button type="button" className="settings-button mt-4" onClick={begin}>Request sandbox verification</button> : <>
        <p className="sb-message-bubble mt-4">Sandbox code <strong>{otp.code}</strong></p>
        <p className="my-3 text-xs" role="timer" aria-label="OTP expiry countdown">{Math.max(0, Math.ceil((otp.expiresAt - now) / 1000))}s until expiry · {otp.attempts}/{policy.attempts} attempts</p>
        <div className="sb-otp-inputs">{digits.map((digit, index) => <input key={index} ref={(element) => { refs.current[index] = element }} aria-label={'Verification digit ' + (index + 1)} aria-describedby={feedbackId} aria-invalid={otp.status === 'Failed' || otp.status === 'Locked'}
          className="settings-input w-0 flex-1 !px-0 text-center text-xl" type="text" inputMode="numeric" autoComplete={index === 0 ? 'one-time-code' : 'off'} value={digit}
          disabled={blocked || loading} maxLength={6} onChange={(event) => enter(event.target.value, index)}
          onPaste={(event) => { event.preventDefault(); enter(event.clipboardData.getData('text'), index) }}
          onKeyDown={(event) => { if (event.key === 'Backspace' && !digit) refs.current[Math.max(0, index - 1)]?.focus(); if (event.key === 'ArrowLeft') refs.current[Math.max(0, index - 1)]?.focus(); if (event.key === 'ArrowRight') refs.current[Math.min(5, index + 1)]?.focus() }} />)}</div>
        <p id={feedbackId} aria-live="polite" aria-atomic="true" className={'my-3 text-sm sb-feedback ' + (otp.status === 'Verified' ? 'sb-success' : '')}>{otp.status === 'Verified' && <CheckCircle2 size={24} className="mb-2" aria-hidden="true" />}{otp.error || (otp.status === 'Verified' ? 'Sample contact verified. No authenticated session is issued.' : 'Enter all six digits to verify the sample contact.')}</p>
        <button type="button" className="settings-button w-full" disabled={blocked || loading || digits.some((digit) => !digit)} onClick={() => {
          setLoading(true)
          loadingTimer.current = window.setTimeout(() => {
            const next = verifyOtp(otp, digits.join(''), Date.now(), policy)
            publish(next)
            setLoading(false)
            if (next.status === 'Verified') onVerified?.()
          }, 250)
        }}>{loading ? 'Checking code…' : 'Verify sandbox code'}</button>
        <div className="mt-3 flex flex-wrap justify-between gap-2 text-xs">
          <button type="button" disabled={loading || now < otp.resendAt || otp.resends >= policy.resends || ['Locked', 'Verified'].includes(otp.status)} className="underline disabled:opacity-40" onClick={() => { publish(resendOtp(otp, Date.now(), policy)); setDigits(Array(6).fill('')) }}>Resend{now < otp.resendAt ? ' in ' + Math.ceil((otp.resendAt - now) / 1000) + 's' : ''}</button>
          <button type="button" className="underline" disabled={loading} onClick={begin}>New challenge</button>
        </div>
      </>}
    </Phone>
  </div>
}

export default function OtpPage({ workspace }: { workspace: Workspace }) {
  const { state } = useSandbox()
  const rows = state.otps.filter((item) => workspace === 'global' || item.institution === workspace)
  const tabs = ['OTP simulator', 'Overview', 'Verification history', 'Delivery providers', 'Verification policies', 'Security events']
  const { tab, setTab } = useTab(tabs)
  const [purpose, setPurpose] = useState('Administrator authentication')
  return <Page title="OTP & Verification" description="An isolated frontend verification lifecycle with no production authentication or message delivery.">
    <Tabs items={tabs} value={tab} onChange={setTab} />
    {tab !== 'OTP simulator' && <Metrics items={[{ label: 'Verification requests', value: rows.length }, { label: 'Successful', value: rows.filter((item) => item.status === 'Verified').length }, { label: 'Failed / locked', value: rows.filter((item) => ['Failed', 'Locked'].includes(item.status)).length }, { label: 'Expired', value: rows.filter((item) => item.status === 'Expired').length }, { label: 'Resend requests', value: rows.reduce((total, item) => total + item.resends, 0) }]} />}
    {['Overview', 'Verification history', 'Security events'].includes(tab) && <DataTable title="Verification history" rows={rows} columns={[{ label: 'Reference', value: (item) => item.id }, { label: 'Purpose', value: (item) => item.purpose }, { label: 'Recipient', value: (item) => item.recipient }, { label: 'Channel', value: (item) => item.channel }, { label: 'Attempts', value: (item) => item.attempts }, { label: 'Status', value: (item) => item.status, render: (item) => <Status value={item.status} /> }]} />}
    {tab === 'OTP simulator' && <div className="sb-otp-layout grid items-start gap-5 lg:grid-cols-2"><section className="settings-card space-y-5"><p className="sb-eyebrow">Contact verification</p><h3 className="text-2xl">A secure interaction, safely simulated.</h3><Field label="Use case"><select className="settings-input" value={purpose} onChange={(event) => setPurpose(event.target.value)}>{['Administrator authentication', 'Beneficiary registration', 'Merchant registration', 'Account recovery', 'New device verification', 'Sensitive account changes'].map((entry) => <option key={entry}>{entry}</option>)}</select></Field><p className="text-sm leading-7">Six digits, {state.settings.otpExpiry}s expiry, {state.settings.otpAttempts} attempts and a {state.settings.otpCooldown}s resend cooldown. Challenges exist in memory only. The history records outcomes without codes.</p><section className="rounded-xl border border-slate-200 p-4"><h4 className="flex items-center gap-2 text-sm"><ShieldCheck size={18} />Authenticator application</h4><p className="mt-2 text-xs leading-6 opacity-80">Enrolment preview · configuration required. A production identity provider must generate the enrolment secret and validate time-based codes. No secret is generated here.</p></section><section className="rounded-xl border border-slate-200 p-4"><h4 className="flex items-center gap-2 text-sm"><Fingerprint size={18} />Passkey enrolment</h4><p className="mt-2 text-xs leading-6 opacity-80">Device confirmation preview · configuration required. No passkey registration or authenticated session is issued by this sandbox.</p></section></section><section className="settings-card"><OtpExperience key={purpose + workspace} institution={workspace === 'sassa' ? 'sassa' : 'nsfas'} purpose={purpose} /></section></div>}
    {tab === 'Delivery providers' && <div className="grid gap-4 sm:grid-cols-2">{['Twilio Verify', 'Infobip', 'Clickatell', 'Other approved provider'].map((name) => <section key={name} className="settings-card"><h3>{name}</h3><Status value="Not configured" /><p className="mt-3 text-sm opacity-75">Server credentials, provider selection and approved delivery templates are required.</p><button type="button" disabled className="settings-button secondary mt-3" title="Production delivery is outside this frontend phase">Connect provider</button></section>)}</div>}
    {tab === 'Verification policies' && <section className="settings-card space-y-4"><h3>Configuration previews</h3><p className="text-sm">OTP policies can be edited in Sandbox Configuration. Existing login and server AI sessions keep their own authentication controls.</p><div className="grid gap-3 sm:grid-cols-2">{['SMS verification', 'WhatsApp verification', 'Authenticator-based MFA', 'Passkey enrolment'].map((entry) => <div key={entry} className="rounded-xl border border-slate-200 p-4"><h4 className="text-sm">{entry}</h4><p className="mt-2 text-xs opacity-70">Preview only · requires a production authentication service.</p></div>)}</div></section>}
  </Page>
}
