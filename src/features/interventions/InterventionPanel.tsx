import { useState } from 'react'
import { useSandbox } from '../sandbox/context'
import { liveStates, nextStates } from '../sandbox/engine'
import { AuditTimeline, Field, Phone, RecordFields, Status } from '../sandbox/shared'
import { money, readable } from '../sandbox/selectors'
import { useNow } from '../sandbox/hooks'
import type { InterventionStatus } from '../sandbox/types'

export default function InterventionPanel({ id }: { id: string }) {
  const { state, dispatch } = useSandbox()
  const item = state.interventions.find((entry) => entry.id === id)
  const transaction = state.transactions.find((entry) => entry.id === item?.transaction)
  const question = state.questions.find((entry) => entry.id === item?.question)
  const [choice, setChoice] = useState<number | null>(null)
  const [pending, setPending] = useState<InterventionStatus | null>(null)
  const [note, setNote] = useState('')
  const [reviewer, setReviewer] = useState('')
  const now = useNow()
  if (!item || !transaction) return <p>Intervention unavailable.</p>
  const remaining = item.deadline ? Math.max(0, Math.ceil((item.deadline - now) / 1000)) : item.duration
  const messages = state.messages.filter((entry) => entry.related === item.id)
  const pipeline = ['INTERVENTION_REQUIRED', 'EDUCATION_PENDING', 'EDUCATION_IN_PROGRESS', 'EDUCATION_COMPLETED', 'RETRY_ELIGIBLE', 'RESOLVED']
  const progress = pipeline.indexOf(item.status)
  return <div className="space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-3"><Status value={item.status} /><p role="timer" aria-label="Intervention time remaining" className="text-sm">{item.deadline ? remaining + 's remaining' : 'Duration ' + item.duration + 's'}</p></div>
    <ol className="sb-pipeline" aria-label="Intervention lifecycle">{pipeline.map((step, index) => <li key={step} aria-current={item.status === step ? 'step' : undefined} data-complete={index < progress}>{readable(step)}</li>)}</ol>
    <RecordFields fields={{ 'Transaction reference': transaction.id, 'Masked reference': transaction.beneficiary, Amount: money(transaction.amount), 'Institution / funding': transaction.institution.toUpperCase() + ' / ' + transaction.programme, Reason: item.reason, 'Simulated risk': transaction.score + ' / 100', Reviewer: item.reviewer, 'Merchant MCC': transaction.mcc }} />
    <p className="sb-sandbox-note">Eligibility and transaction states are fictional. Completion never releases actual funds.</p>
    {question && <Phone channel={item.channel}>
      <p className="sb-message-bubble">{question.title}</p>
      <fieldset className="mt-4 space-y-2" disabled={!liveStates.includes(item.status)}><legend className="mb-2 text-sm">Choose your answer</legend>
        {question.options.map((option, index) => <label key={index} className="sb-answer"><input type="radio" name={'answer-' + item.id} value={index} checked={choice === index} onChange={() => setChoice(index)} /><span>{item.channel === 'USSD' ? index + 1 + '. ' : ''}{option}</span></label>)}
      </fieldset>
      <p className="my-3 text-xs leading-5">{question.explanation}</p>
      <button className="settings-button w-full" type="button" disabled={choice === null || !liveStates.includes(item.status)} onClick={() => { if (choice !== null) dispatch({ type: 'answer', id: item.id, answer: choice }) }}>Submit learning answer</button>
      {item.completedAt && <p role="status" className="mt-3 text-sm text-emerald-700">Education completion recorded.</p>}
    </Phone>}
    <section className="space-y-3"><h3 className="text-base">Administrative actions</h3>
      <form className="flex flex-wrap items-end gap-3" onSubmit={(event) => { event.preventDefault(); dispatch({ type: 'assignIntervention', id: item.id, reviewer }) }}><Field label="Assign reviewer"><input className="settings-input" required minLength={2} maxLength={80} value={reviewer} onChange={(event) => setReviewer(event.target.value)} placeholder="Sample review desk" /></Field><button type="submit" className="settings-button secondary">Assign reviewer</button></form>
      <Field label="Decision or evidence note"><textarea className="settings-input" value={note} onChange={(event) => setNote(event.target.value)} maxLength={400} /></Field>
      <div className="flex flex-wrap gap-2">{nextStates[item.status].filter((next) => next !== 'EDUCATION_COMPLETED' || item.answers.length).map((next) =>
        <button key={next} type="button" className="settings-button secondary" onClick={() => setPending(next)}>{next === 'EDUCATION_PENDING' ? 'Send educational challenge' : readable(next)}</button>)}
        <button type="button" className="settings-button secondary" onClick={() => dispatch({ type: 'message', related: item.id, channel: item.channel, institution: item.institution, recipient: transaction.beneficiary, body: 'Reminder: your sandbox learning challenge is available.', purpose: 'Education reminder' })}>Resend notification</button>
      </div>
      {pending && <div role="alertdialog" aria-label="Confirm intervention action" className="rounded-xl border border-slate-300 p-4"><p className="text-sm">Record {readable(pending).toLowerCase()} for this sandbox intervention?</p><div className="mt-3 flex gap-2"><button type="button" className="settings-button" onClick={() => { dispatch({ type: 'intervention', id: item.id, next: pending, note }); setPending(null) }}>Confirm action</button><button className="settings-button secondary" type="button" onClick={() => setPending(null)}>Cancel</button></div></div>}
    </section>
    <section><h3 className="mb-3 text-base">Communication history</h3><ul className="space-y-2 text-sm">{messages.map((message) => <li key={message.id} className="rounded-xl border border-slate-200 p-3">{message.channel} · {message.purpose}<span className="float-right"><Status value={message.status} /></span><p className="mt-2 text-xs">{message.body}</p></li>)}</ul></section>
    <AuditTimeline resource={item.id} />
  </div>
}
