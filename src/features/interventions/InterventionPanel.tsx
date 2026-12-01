import { useState } from 'react'
import { useSandbox } from '../sandbox/context'
import { liveStates, nextStates } from '../sandbox/engine'
import { AuditTimeline, Field, Phone, RecordFields, Status } from '../sandbox/shared'
import { money, readable } from '../sandbox/selectors'
import { useNow } from '../sandbox/hooks'
import type { InterventionStatus } from '../sandbox/types'

export default function InterventionPanel({ id, presentation = false }: { id: string; presentation?: boolean }) {
  const { state, dispatch } = useSandbox()
  const item = state.interventions.find((entry) => entry.id === id)
  const transaction = state.transactions.find((entry) => entry.id === item?.transaction)
  const question = state.questions.find((entry) => entry.id === item?.question)
  const [choice, setChoice] = useState<number | null>(null)
  const [pending, setPending] = useState<InterventionStatus | null>(null)
  const [note, setNote] = useState('')
  const [reviewer, setReviewer] = useState('')
  const [feedback, setFeedback] = useState('')
  const now = useNow()
  if (!item || !transaction) return <p>Intervention unavailable.</p>
  const remaining = item.pausedRemaining ? Math.ceil(item.pausedRemaining / 1000) : item.deadline ? Math.max(0, Math.ceil((item.deadline - now) / 1000)) : item.completedAt ? 0 : item.duration
  const messages = state.messages.filter((entry) => entry.related === item.id)
  const pipeline = ['Transaction initiated', 'Transaction received', 'Merchant classified', 'Risk evaluated', 'Intervention required', 'Education delivered', 'Beneficiary response', 'Completion validated', 'Release or retry eligibility', 'Audit record']
  const progress = item.status === 'RESOLVED' ? 9 : ['RETRY_ELIGIBLE', 'RELEASE_ELIGIBLE'].includes(item.status) ? 8 : item.completedAt ? 7 : item.status === 'EDUCATION_IN_PROGRESS' ? 6 : item.status === 'EDUCATION_PENDING' ? 5 : 4
  const accepting = liveStates.includes(item.status) && !item.pausedRemaining
  return <div className="sb-intervention-panel">
    <section className="sb-processing space-y-5"><h3 className="sb-section-title">Processing timeline</h3>
    <div className="flex flex-wrap items-center justify-between gap-3"><Status value={item.status} /><p role="timer" aria-label="Intervention time remaining" className="text-sm">{item.deadline ? remaining + 's remaining' : 'Duration ' + item.duration + 's'}</p></div>
    {item.pausedRemaining && <p role="status" className="sb-sandbox-note">Presentation paused · resume to continue the challenge.</p>}
    {item.pausedRemaining && <button type="button" className="settings-button secondary" onClick={() => dispatch({ type: 'simulationClock', id: item.id, paused: false })}>Resume challenge clock</button>}
    <ol className="sb-processing-steps" aria-label="Intervention lifecycle">{pipeline.map((step, index) => <li key={step} aria-current={index === progress ? 'step' : undefined} data-complete={index < progress}><span aria-hidden="true">{index < progress ? '✓' : String(index + 1).padStart(2, '0')}</span><div>{step}<small>{index < progress ? 'Recorded in sandbox' : index === progress ? 'Current stage · ' + readable(item.status) : 'Awaiting prior stages'}</small></div></li>)}</ol>
    <RecordFields fields={{ 'Transaction reference': transaction.id, 'Masked reference': transaction.beneficiary, Amount: money(transaction.amount), 'Institution / funding': transaction.institution.toUpperCase() + ' / ' + transaction.programme, Reason: item.reason, 'Simulated risk': transaction.score + ' / 100', Reviewer: item.reviewer, 'Merchant MCC': transaction.mcc }} />
    <p className="sb-sandbox-note">Eligibility and transaction states are fictional. Completion never releases actual funds.</p>
    </section>
    <section className="sb-beneficiary"><h3 className="sb-section-title">Beneficiary experience</h3>{question && <Phone channel={item.channel}>
      <p className="mb-3 text-xs" role="timer" aria-label="Beneficiary interaction timer">{remaining}s · {item.pausedRemaining ? 'Paused' : item.completedAt ? 'Learning complete' : 'Learning challenge'}</p><progress className="sb-meter mb-4" max={1} value={item.completedAt ? 1 : 0} aria-label="Learning completion" />
      <p className="sb-message-bubble">{question.title}</p>
      <fieldset className="mt-4 space-y-2" disabled={!accepting}><legend className="mb-2 text-sm">Choose your answer</legend>
        {question.options.map((option, index) => <label key={index} className="sb-answer"><input type="radio" name={'answer-' + item.id} value={index} checked={choice === index} onChange={() => setChoice(index)} /><span>{item.channel === 'USSD' ? index + 1 + '. ' : ''}{option}</span></label>)}
      </fieldset>
      <p className="my-3 text-xs leading-5">{question.explanation}</p>
      <button className="settings-button w-full" type="button" disabled={choice === null || !accepting} onClick={() => { if (choice !== null) { const success = dispatch({ type: 'answer', id: item.id, answer: choice }); setFeedback(success ? '' : 'That answer needs another look. Read the explanation and try again.') } }}>Submit learning answer</button>
      {feedback && !item.completedAt && <p role="alert" className="sb-feedback mt-3 text-sm">{feedback}</p>}
      {item.completedAt && <p role="status" className="sb-success sb-feedback mt-3 text-sm">Education completion recorded.</p>}
      {item.status === 'EXPIRED' && <p role="status" className="sb-feedback mt-3 text-sm">The challenge expired. A reviewer can consider the next step.</p>}
    </Phone>}</section>
    <section className="sb-intervention-actions space-y-3"><h3 className="sb-section-title">{presentation ? 'Scenario controls' : 'Administrative actions'}</h3>
      {!presentation && <>
      <form className="flex flex-wrap items-end gap-3" onSubmit={(event) => { event.preventDefault(); dispatch({ type: 'assignIntervention', id: item.id, reviewer }) }}><Field label="Assign reviewer"><input className="settings-input" required minLength={2} maxLength={80} value={reviewer} onChange={(event) => setReviewer(event.target.value)} placeholder="Sample review desk" /></Field><button type="submit" className="settings-button secondary">Assign reviewer</button></form>
      <Field label="Decision or evidence note"><textarea className="settings-input" value={note} onChange={(event) => setNote(event.target.value)} maxLength={400} /></Field>
      </>}
      {presentation && <Field label="Review reason for escalation or manual review"><input className="settings-input" value={note} maxLength={400} onChange={(event) => setNote(event.target.value)} /></Field>}
      <div className="flex flex-wrap gap-2">{nextStates[item.status].filter((next) => next !== 'EDUCATION_COMPLETED' || item.answers.length).map((next) =>
        <button key={next} type="button" className="settings-button secondary" onClick={() => setPending(next)}>{next === 'EDUCATION_PENDING' ? 'Send educational challenge' : readable(next)}</button>)}
        <button type="button" className="settings-button secondary" onClick={() => dispatch({ type: 'message', related: item.id, channel: item.channel, institution: item.institution, recipient: transaction.beneficiary, body: 'Reminder: your sandbox learning challenge is available.', purpose: 'Education reminder' })}>Resend notification</button>
      </div>
      {pending && <div role="alertdialog" aria-label="Confirm intervention action" className="rounded-xl border border-slate-300 p-4"><p className="text-sm">Record {readable(pending).toLowerCase()} for this sandbox intervention?</p><div className="mt-3 flex gap-2"><button type="button" className="settings-button" onClick={() => { dispatch({ type: 'intervention', id: item.id, next: pending, note }); setPending(null) }}>Confirm action</button><button className="settings-button secondary" type="button" onClick={() => setPending(null)}>Cancel</button></div></div>}
    </section>
    <section className="sb-intervention-history"><h3 className="sb-section-title">Communication history</h3><ul className="space-y-2 text-sm">{messages.map((message) => <li key={message.id} className="rounded-xl border border-slate-200 p-3">{message.channel} · {message.purpose}<span className="float-right"><Status value={message.status} /></span><p className="mt-2 text-xs">{message.body}</p></li>)}</ul><div className="mt-5"><AuditTimeline resource={item.id} /></div></section>
  </div>
}
