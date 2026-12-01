import { z } from 'zod'
import { seedSandbox } from './seed'
import { categories, type Channel, type Intervention, type InterventionStatus, type Merchant, type SandboxState, type Transaction } from './types'

export const channels = ['SMS', 'WhatsApp', 'USSD', 'Email'] as const
export const transactionInput = z.object({
  institution: z.enum(['nsfas', 'sassa']), beneficiary: z.string().min(1), merchant: z.string().min(1),
  amount: z.coerce.number().positive().max(1_000_000), category: z.enum(categories),
  channel: z.enum(channels), score: z.coerce.number().min(0).max(100),
  duration: z.coerce.number().int().min(10).max(900),
  scenario: z.enum(['Success', 'Timeout', 'Delivery failure', 'False positive', 'Escalation']),
})
export const merchantInput = z.object({
  name: z.string().trim().min(2).max(100), institution: z.enum(['nsfas', 'sassa']),
  category: z.enum(categories), mcc: z.string().regex(/^\d{4}$/), province: z.string().min(2),
  town: z.string().trim().min(2).max(80), owner: z.string().trim().min(2).max(80),
  contact: z.string().trim().email().refine((value) => value.endsWith('.example'), 'Use a fictional .example address.'),
  registration: z.string().trim().min(3).max(80), documents: z.array(z.string().min(1)).min(1),
  contactVerified: z.literal(true),
})
export type SimulationInput = z.infer<typeof transactionInput>
export type Action =
  | { type: 'transaction'; input: SimulationInput }
  | { type: 'intervention'; id: string; next: InterventionStatus; note: string }
  | { type: 'assignIntervention'; id: string; reviewer: string }
  | { type: 'simulationClock'; id: string; paused: boolean }
  | { type: 'answer'; id: string; answer: number }
  | { type: 'tick' }
  | { type: 'message'; related: string; channel: Channel; institution: Transaction['institution']; recipient: string; body: string; purpose: string; fail?: boolean }
  | { type: 'delivery'; id: string; status: 'Delivered' | 'Failed' }
  | { type: 'alert'; id: string; status: string; reviewer: string; notes: string }
  | { type: 'merchant'; input: z.infer<typeof merchantInput>; id?: string }
  | { type: 'verify'; id: string; status: Merchant['status']; checklist: string[]; note: string }
  | { type: 'badge'; id: string; status: Merchant['badge'] }
  | { type: 'correction'; id: string; note: string }
  | { type: 'campaign'; input: SandboxState['campaigns'][number] }
  | { type: 'campaignStatus'; id: string; status: SandboxState['campaigns'][number]['status'] }
  | { type: 'voucher'; campaign: string; beneficiary: string }
  | { type: 'redeem'; id: string; basket: number }
  | { type: 'question'; input: SandboxState['questions'][number] }
  | { type: 'curriculum'; input: SandboxState['curricula'][number] }
  | { type: 'template'; input: SandboxState['templates'][number] }
  | { type: 'otp'; record: SandboxState['otps'][number] }
  | { type: 'settings'; input: SandboxState['settings'] }
  | { type: 'user'; input: SandboxState['users'][number] }
  | { type: 'partner'; input: SandboxState['institutions'][number] }

export const nextStates: Record<InterventionStatus, InterventionStatus[]> = {
  RECEIVED: ['CLASSIFIED', 'MANUAL_REVIEW'],
  CLASSIFIED: ['INTERVENTION_REQUIRED', 'MANUAL_REVIEW'],
  INTERVENTION_REQUIRED: ['EDUCATION_PENDING', 'MANUAL_REVIEW', 'ESCALATED'],
  EDUCATION_PENDING: ['EDUCATION_IN_PROGRESS', 'EXPIRED', 'MANUAL_REVIEW', 'ESCALATED'],
  EDUCATION_IN_PROGRESS: ['EDUCATION_COMPLETED', 'ESCALATED', 'MANUAL_REVIEW', 'EXPIRED'],
  EDUCATION_COMPLETED: ['RELEASE_ELIGIBLE', 'RETRY_ELIGIBLE', 'MANUAL_REVIEW'],
  RELEASE_ELIGIBLE: ['RESOLVED', 'MANUAL_REVIEW'], RETRY_ELIGIBLE: ['RESOLVED', 'MANUAL_REVIEW'],
  EXPIRED: ['MANUAL_REVIEW'], ESCALATED: ['MANUAL_REVIEW'],
  MANUAL_REVIEW: ['EDUCATION_PENDING', 'RESOLVED'], RESOLVED: [],
}
export const liveStates: InterventionStatus[] = ['EDUCATION_PENDING', 'EDUCATION_IN_PROGRESS']
export const verificationChecklist = ['Contact', 'Identity', 'Registration', 'Municipal trading', 'Documents', 'Payment account']
const idFor = (prefix: string, count: number) => prefix + '-' + String(count + 1).padStart(5, '0')
export const badgeEligible = (merchant: Merchant) => merchant.status === 'Verified' && (merchant.category === 'Gambling' || merchant.category === 'Liquor' ? merchant.licence === 'Verified sample' : true)

export function reduceSandbox(original: SandboxState, action: Action, now = Date.now()): SandboxState {
  if (action.type === 'tick' && !original.interventions.some((item) => item.deadline && item.deadline <= now && liveStates.includes(item.status))) return original
  const state = structuredClone(original)
  const timestamp = new Date(now).toISOString()
  function audit(resource: string, event: string, before: string, after: string, institution: Transaction['institution'] | 'global' = 'global') {
    state.audit.push({ id: idFor('AUD', state.audit.length), at: timestamp, institution, actor: 'Sandbox administrator', action: event, resource, before, after, outcome: 'Recorded' })
  }
  function send(related: string, recipient: string, institution: Transaction['institution'], channel: Channel, body: string, purpose: string, fail = false) {
    const message = { id: idFor('MSG', state.messages.length), related, recipient, institution, channel, body, purpose, template: purpose, status: fail ? 'Failed' as const : 'Delivered' as const, at: timestamp }
    state.messages.push(message)
    audit(message.id, 'Simulated communication', '', message.status, institution)
  }
  function move(intervention: Intervention, next: InterventionStatus, note: string) {
    if (!nextStates[intervention.status].includes(next)) throw new Error('This transition is unavailable from the current state.')
    if (next === 'EDUCATION_COMPLETED' && !intervention.answers.length) throw new Error('Complete the learning challenge first.')
    if ((next === 'MANUAL_REVIEW' || next === 'ESCALATED' || (next === 'RESOLVED' && intervention.status === 'MANUAL_REVIEW')) && note.trim().length < 5) throw new Error('Record a review reason of at least five characters.')
    const before = intervention.status
    intervention.status = next
    const transaction = state.transactions.find((item) => item.id === intervention.transaction)!
    if (next === 'EDUCATION_PENDING') {
      intervention.deadline = now + intervention.duration * 1000
      intervention.startedAt = now
      send(intervention.id, transaction.beneficiary, transaction.institution, intervention.channel, 'Your sandbox learning challenge is ready.', 'Educational challenge', intervention.scenario === 'Delivery failure')
    }
    if (next === 'EDUCATION_COMPLETED') {
      intervention.completedAt = now
      intervention.deadline = null
      const challenge = state.challenges.find((item) => item.intervention === intervention.id)
      if (challenge) challenge.completed = true
      send(intervention.id, transaction.beneficiary, transaction.institution, intervention.channel, 'Education completed. The transaction record can be considered for retry or release eligibility.', 'Education completion')
    }
    const statuses: Partial<Record<InterventionStatus, Transaction['status']>> = {
      EDUCATION_PENDING: 'Pending', EDUCATION_IN_PROGRESS: 'Pending', EDUCATION_COMPLETED: 'Pending',
      RELEASE_ELIGIBLE: 'Released', RETRY_ELIGIBLE: 'Retry eligible', EXPIRED: 'Expired', ESCALATED: 'Under review', MANUAL_REVIEW: 'Under review',
    }
    if (next === 'RESOLVED' && before === 'MANUAL_REVIEW') transaction.status = 'Approved'
    else transaction.status = statuses[next] ?? transaction.status
    if (!liveStates.includes(next)) intervention.deadline = null
    delete intervention.pausedRemaining
    delete intervention.pausedAt
    intervention.reason = note || intervention.reason
    audit(intervention.id, 'Intervention ' + next.toLowerCase().replaceAll('_', ' '), before, next, intervention.institution)
  }

  if (action.type === 'tick') {
    let changed = false
    state.interventions.filter((item) => item.deadline && item.deadline <= now && liveStates.includes(item.status)).forEach((item) => { move(item, 'EXPIRED', 'Sandbox timer elapsed'); changed = true })
    return changed ? state : original
  }
  if (action.type === 'transaction') {
    const input = transactionInput.parse(action.input)
    const person = state.beneficiaries.find((item) => item.id === input.beneficiary && item.institution === input.institution)
    const merchant = state.merchants.find((item) => item.id === input.merchant && item.institution === input.institution)
    if (!person || !merchant) throw new Error('Select a beneficiary and merchant in the selected institution.')
    const transaction: Transaction = {
      id: idFor('TX-SBX', state.transactions.length), at: timestamp, beneficiary: person.id, institution: input.institution,
      programme: person.programme, province: person.province, merchant: merchant.id, category: input.category,
      mcc: merchant.mcc, amount: input.amount, score: input.score, status: 'Received', narrative: 'Generated by the intervention simulator',
    }
    state.transactions.push(transaction)
    audit(transaction.id, 'Transaction received', '', 'Received', transaction.institution)
    audit(transaction.id, 'Transaction classified', 'Received', input.category, transaction.institution)
    const intervention: Intervention = {
      id: idFor('INT', state.interventions.length), transaction: transaction.id, institution: input.institution,
      status: 'INTERVENTION_REQUIRED', channel: input.channel, duration: input.duration, deadline: null, startedAt: null,
      completedAt: null, question: state.questions.find((item) => item.active)?.id ?? '', answers: [], reviewer: 'Unassigned',
      reason: 'LB-SBX-01: explicit sandbox education policy', scenario: input.scenario,
    }
    if (!intervention.question) throw new Error('An active education question is required.')
    state.interventions.push(intervention)
    state.challenges.push({ id: 'CH-' + intervention.id, intervention: intervention.id, question: intervention.question, completed: false })
    state.alerts.push({ id: idFor('ALT', state.alerts.length), transaction: transaction.id, institution: transaction.institution,
      category: 'Simulated policy trigger', confidence: input.score, reason: 'Explicit simulator scenario, subject to human review.', status: 'Open', reviewer: 'Unassigned', notes: '', at: timestamp })
    transaction.status = 'Intervention required'
    audit(intervention.id, 'Intervention created', 'CLASSIFIED', 'INTERVENTION_REQUIRED', transaction.institution)
  } else if (action.type === 'simulationClock') {
    const item = state.interventions.find((entry) => entry.id === action.id)
    if (!item || !liveStates.includes(item.status)) throw new Error('Only an active sandbox challenge can be paused.')
    if (action.paused) {
      if (!item.deadline || item.deadline <= now) throw new Error('This challenge is no longer running.')
      item.pausedRemaining = item.deadline - now
      item.pausedAt = now
      item.deadline = null
    } else {
      if (!item.pausedRemaining) throw new Error('This challenge is not paused.')
      item.deadline = now + item.pausedRemaining
      if (item.startedAt && item.pausedAt) item.startedAt += now - item.pausedAt
      delete item.pausedRemaining
      delete item.pausedAt
    }
    audit(item.id, action.paused ? 'Sandbox clock paused' : 'Sandbox clock resumed', '', item.status, item.institution)
  } else if (action.type === 'assignIntervention') {
    const item = state.interventions.find((entry) => entry.id === action.id)
    if (!item || action.reviewer.trim().length < 2) throw new Error('An intervention and reviewer are required.')
    audit(item.id, 'Intervention assigned', item.reviewer, action.reviewer.trim(), item.institution)
    item.reviewer = action.reviewer.trim().slice(0, 80)
  } else if (action.type === 'intervention' || action.type === 'answer') {
    const item = state.interventions.find((entry) => entry.id === action.id)
    if (!item) throw new Error('Intervention not found.')
    if (item.deadline && item.deadline <= now && liveStates.includes(item.status)) {
      move(item, 'EXPIRED', 'Sandbox timer elapsed')
    } else if (action.type === 'answer') {
      if (item.pausedRemaining) throw new Error('Resume the sandbox challenge before answering.')
      if (!liveStates.includes(item.status)) throw new Error('This challenge is not accepting answers.')
      const question = state.questions.find((entry) => entry.id === item.question)
      if (!question || action.answer !== question.correct) throw new Error('That answer needs another look. Read the explanation and try again.')
      if (item.status === 'EDUCATION_PENDING') move(item, 'EDUCATION_IN_PROGRESS', 'Participant started education')
      item.answers.push(action.answer)
      move(item, 'EDUCATION_COMPLETED', 'Correct learning answer recorded')
    } else move(item, action.next, action.note.trim())
  } else if (action.type === 'message') {
    send(action.related, action.recipient, action.institution, action.channel, action.body, action.purpose, action.fail)
  } else if (action.type === 'delivery') {
    const item = state.messages.find((entry) => entry.id === action.id)
    if (!item) throw new Error('Message not found.')
    audit(item.id, 'Delivery status updated', item.status, action.status, item.institution)
    item.status = action.status
  } else if (action.type === 'alert') {
    const item = state.alerts.find((entry) => entry.id === action.id)
    if (!item || !action.notes.trim()) throw new Error('An alert and review note are required.')
    audit(item.id, 'Risk review recorded', item.status, action.status, item.institution)
    Object.assign(item, { status: action.status, reviewer: action.reviewer, notes: action.notes })
  } else if (action.type === 'merchant') {
    const input = merchantInput.parse(action.input)
    const existing = state.merchants.find((entry) => entry.id === action.id)
    if (action.id && !existing) throw new Error('Merchant not found.')
    const merchant: Merchant = { id: existing?.id ?? idFor('MER', state.merchants.length), ...input, status: 'Verification pending', licence: input.category === 'Gambling' || input.category === 'Liquor' ? 'Unverified' : 'Not required', badge: 'Not eligible', checklist: ['Contact'], note: '', createdAt: existing?.createdAt ?? timestamp }
    if (existing) state.merchants[state.merchants.indexOf(existing)] = merchant
    else state.merchants.push(merchant)
    const request = state.verifications.find((entry) => entry.merchant === merchant.id)
    if (request) request.status = merchant.status
    else state.verifications.push({ id: 'VER-' + merchant.id, merchant: merchant.id, status: merchant.status, reviewer: 'Verification desk' })
    audit(merchant.id, existing ? 'Merchant amended' : 'Merchant submitted', existing?.status ?? '', merchant.status, merchant.institution)
  } else if (action.type === 'verify' || action.type === 'badge') {
    const merchant = state.merchants.find((entry) => entry.id === action.id)
    if (!merchant) throw new Error('Merchant not found.')
    if (action.type === 'verify') {
      const checklist = [...verificationChecklist, ...(['Gambling', 'Liquor'].includes(merchant.category) ? ['Licence'] : [])]
      if (action.status === 'Verified' && (!merchant.contactVerified || !checklist.every((entry) => action.checklist.includes(entry)))) throw new Error('Complete every applicable check before verifying the merchant.')
      if (!action.note.trim()) throw new Error('Record a verification reason.')
      audit(merchant.id, 'Merchant verification', merchant.status, action.status, merchant.institution)
      Object.assign(merchant, { status: action.status, checklist: action.checklist, note: action.note })
      merchant.licence = action.checklist.includes('Licence') ? 'Verified sample' : ['Gambling', 'Liquor'].includes(merchant.category) ? 'Unverified' : 'Not required'
      merchant.badge = badgeEligible(merchant) ? 'Eligible' : 'Not eligible'
      state.verifications.filter((entry) => entry.merchant === merchant.id).forEach((entry) => { entry.status = merchant.status })
    } else {
      if (action.status === 'Issued' && !badgeEligible(merchant)) throw new Error('The merchant is not eligible for a badge.')
      audit(merchant.id, 'Badge updated', merchant.badge, action.status, merchant.institution)
      merchant.badge = action.status
    }
  } else if (action.type === 'correction') {
    const person = state.beneficiaries.find((entry) => entry.id === action.id)
    if (!person || action.note.trim().length < 5) throw new Error('Enter a correction request of at least five characters.')
    audit(person.id, 'Data correction requested', person.correction, 'Open', person.institution)
    person.correction = action.note.trim()
  } else if (action.type === 'campaign') {
    const c = action.input
    if (!c.name.trim() || !state.merchants.some((entry) => entry.id === c.merchant && entry.status === 'Verified') || c.from > c.to || c.value <= 0 || (c.type === 'Percentage' && c.value > 100) || !Number.isInteger(c.limit) || c.limit < 1 || !c.terms.trim()) throw new Error('Check the campaign dates, verified retailer, reward and terms.')
    const existing = state.campaigns.findIndex((entry) => entry.id === c.id)
    if (existing < 0) state.campaigns.push(c)
    else state.campaigns[existing] = c
    audit(c.id, 'Campaign saved', '', c.status)
  } else if (action.type === 'campaignStatus') {
    const campaign = state.campaigns.find((item) => item.id === action.id)
    if (!campaign) throw new Error('Campaign not found.')
    audit(campaign.id, 'Campaign updated', campaign.status, action.status)
    campaign.status = action.status
  } else if (action.type === 'voucher') {
    const campaign = state.campaigns.find((entry) => entry.id === action.campaign && entry.status === 'Active')
    const beneficiary = state.beneficiaries.find((entry) => entry.id === action.beneficiary)
    if (!campaign || !beneficiary || timestamp.slice(0, 10) < campaign.from || timestamp.slice(0, 10) > campaign.to) throw new Error('The campaign is not active for this reporting date.')
    if (state.vouchers.filter((entry) => entry.campaign === campaign.id).length >= campaign.limit ||
      state.vouchers.some((entry) => entry.campaign === campaign.id && entry.beneficiary === beneficiary.id)) throw new Error('The campaign limit or participant eligibility has been reached.')
    const voucher = { id: idFor('VCH', state.vouchers.length), campaign: campaign.id, beneficiary: beneficiary.id, institution: beneficiary.institution, status: 'Issued' as const, at: timestamp, redeemedAt: '', saving: 0 }
    state.vouchers.push(voucher)
    audit(voucher.id, 'Sandbox voucher issued', '', 'Issued', beneficiary.institution)
  } else if (action.type === 'redeem') {
    const voucher = state.vouchers.find((entry) => entry.id === action.id)
    const campaign = state.campaigns.find((entry) => entry.id === voucher?.campaign)
    if (!voucher || !campaign || voucher.status !== 'Issued' || campaign.status !== 'Active' || timestamp.slice(0, 10) < campaign.from || timestamp.slice(0, 10) > campaign.to || !Number.isFinite(action.basket) || action.basket <= 0) throw new Error('This voucher cannot be redeemed for the selected basket.')
    voucher.status = 'Redeemed'
    voucher.redeemedAt = timestamp
    voucher.saving = Math.min(action.basket, campaign.type === 'Fixed' ? campaign.value : action.basket * campaign.value / 100)
    audit(voucher.id, 'Sandbox voucher redeemed', 'Issued', 'Redeemed', voucher.institution)
  } else if (action.type === 'question') {
    const q = action.input
    if (!q.title.trim() || q.options.length < 2 || q.options.some((value) => !value.trim()) || q.correct < 0 || q.correct >= q.options.length || !q.explanation.trim()) throw new Error('Provide a question, options, explanation and valid answer.')
    const index = state.questions.findIndex((entry) => entry.id === q.id)
    if (index < 0) state.questions.push(q)
    else state.questions[index] = q
    audit(q.id, 'Question saved', '', q.active ? 'Active' : 'Inactive')
  } else if (action.type === 'curriculum') {
    if (!action.input.name.trim() || !action.input.questions.length) throw new Error('A curriculum needs a name and questions.')
    const index = state.curricula.findIndex((item) => item.id === action.input.id)
    if (index < 0) state.curricula.push(action.input)
    else state.curricula[index] = action.input
    audit(action.input.id, 'Curriculum updated', '', action.input.status)
  } else if (action.type === 'template') {
    if (!action.input.title.trim() || !action.input.body.trim()) throw new Error('Enter a template name and body.')
    const index = state.templates.findIndex((item) => item.id === action.input.id)
    if (index < 0) state.templates.push(action.input)
    else state.templates[index] = action.input
    audit(action.input.id, 'Template saved', '', 'Saved')
  } else if (action.type === 'otp') {
    const index = state.otps.findIndex((item) => item.id === action.record.id)
    const before = index < 0 ? '' : state.otps[index].status
    if (index < 0) state.otps.push(action.record)
    else state.otps[index] = action.record
    if (before !== action.record.status) {
      audit(action.record.id, 'Sandbox OTP result', before, action.record.status, action.record.institution)
      if (action.record.status === 'Delivered') send(action.record.id, action.record.recipient, action.record.institution, action.record.channel, 'A sandbox verification code is available in the OTP simulator.', 'OTP verification')
    }
  } else if (action.type === 'settings') {
    const settings = action.input
    if (settings.duration < 10 || settings.duration > 900 || settings.otpLength !== 6 || settings.otpExpiry < 10 || settings.otpExpiry > 900 || settings.otpAttempts < 1 || settings.otpAttempts > 10 || settings.otpCooldown < 1 || settings.otpCooldown > 300 || settings.otpResends < 0 || settings.otpResends > 5 || settings.riskThreshold < 0 || settings.riskThreshold > 100 || settings.retention < 1 || settings.retention > 365) throw new Error('Check the policy bounds.')
    state.settings = settings
    audit('settings', 'Sandbox configuration saved', '', 'Saved')
  } else if (action.type === 'user') {
    if (!action.input.name.trim()) throw new Error('Enter a fictional staff name.')
    const index = state.users.findIndex((item) => item.id === action.input.id)
    if (index < 0) state.users.push(action.input)
    else state.users[index] = action.input
    audit(action.input.id, 'Proposed role updated', '', action.input.role, action.input.institution)
  } else if (action.type === 'partner') {
    if (!action.input.name.trim() || !action.input.contact.endsWith('.example')) throw new Error('Use a sample organisation and fictional .example contact.')
    const index = state.institutions.findIndex((item) => item.id === action.input.id)
    if (index < 0) state.institutions.push(action.input)
    else state.institutions[index] = action.input
    audit(action.input.id, 'Partner profile updated', '', action.input.status, action.input.scope)
  }
  return state
}

export const resetSandbox = () => seedSandbox()
