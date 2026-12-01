import { filterTransactions } from './selectors'
import { merchantInput, reduceSandbox, type SimulationInput, verificationChecklist } from './engine'
import { seedSandbox } from './seed'
import { createOtp, resendOtp, verifyOtp } from '../otp/otpMachine'

const now = Date.parse('2026-12-01T10:00:00+02:00')
function input(state = seedSandbox()): SimulationInput {
  return { institution: 'nsfas', beneficiary: state.beneficiaries.find((item) => item.institution === 'nsfas')!.id,
    merchant: state.merchants.find((item) => item.institution === 'nsfas')!.id, amount: 750, category: 'Gambling',
    channel: 'WhatsApp', score: 76, duration: 120, scenario: 'Success' }
}

describe('shared sandbox domain', () => {
  it('preserves canonical relationships and deterministic identifiers', () => {
    const first = seedSandbox(), second = seedSandbox()
    expect(first).toEqual(second)
    for (const transaction of first.transactions) {
      expect(first.beneficiaries.some((person) => person.id === transaction.beneficiary && person.institution === transaction.institution)).toBe(true)
      expect(first.merchants.some((merchant) => merchant.id === transaction.merchant && merchant.institution === transaction.institution)).toBe(true)
    }
    expect(new Set(first.transactions.map((transaction) => transaction.id)).size).toBe(first.transactions.length)
  })

  it('keeps scope, date, province and category filters composable', () => {
    const state = seedSandbox()
    const params = new URLSearchParams({ institution: 'nsfas', category: 'Gambling', from: '2026-08-01', to: '2026-11-30' })
    const rows = filterTransactions(state, 'global', params)
    expect(rows.length).toBeGreaterThan(0)
    expect(rows.every((item) => item.institution === 'nsfas' && item.category === 'Gambling' && item.at >= '2026-08')).toBe(true)
    expect(filterTransactions(state, 'sassa', params).every((item) => item.institution === 'sassa')).toBe(true)
  })

  it('gates eligibility on education and updates the same transaction, challenge, communication and audit records', () => {
    let state = reduceSandbox(seedSandbox(), { type: 'transaction', input: input() }, now)
    const intervention = state.interventions.at(-1)!
    expect(() => reduceSandbox(state, { type: 'intervention', id: intervention.id, next: 'RELEASE_ELIGIBLE', note: '' }, now)).toThrow()
    state = reduceSandbox(state, { type: 'intervention', id: intervention.id, next: 'EDUCATION_PENDING', note: 'Question issued' }, now)
    const previous = structuredClone(state)
    expect(() => reduceSandbox(state, { type: 'answer', id: intervention.id, answer: 2 }, now + 1000)).toThrow()
    expect(state).toEqual(previous)
    state = reduceSandbox(state, { type: 'answer', id: intervention.id, answer: state.questions.find((item) => item.id === intervention.question)!.correct }, now + 5000)
    expect(state.challenges.find((item) => item.intervention === intervention.id)?.completed).toBe(true)
    expect(state.messages.some((item) => item.related === intervention.id && item.purpose === 'Education completion')).toBe(true)
    state = reduceSandbox(state, { type: 'intervention', id: intervention.id, next: 'RETRY_ELIGIBLE', note: 'Learning complete' }, now + 6000)
    expect(state.transactions.find((item) => item.id === intervention.transaction)?.status).toBe('Retry eligible')
    state = reduceSandbox(state, { type: 'intervention', id: intervention.id, next: 'RESOLVED', note: 'Reviewed' }, now + 7000)
    expect(state.audit.filter((item) => item.resource === intervention.id)).toHaveLength(6)
    expect(state.transactions).toHaveLength(seedSandbox().transactions.length + 1)
  })

  it('expires from a wall clock without duplicate timeout events and records delivery failures', () => {
    let state = reduceSandbox(seedSandbox(), { type: 'transaction', input: { ...input(), scenario: 'Delivery failure', duration: 10 } }, now)
    const id = state.interventions.at(-1)!.id
    state = reduceSandbox(state, { type: 'intervention', id, next: 'EDUCATION_PENDING', note: '' }, now)
    expect(state.messages.at(-1)?.status).toBe('Failed')
    state = reduceSandbox(state, { type: 'tick' }, now + 10000)
    expect(state.interventions.find((item) => item.id === id)?.status).toBe('EXPIRED')
    const again = reduceSandbox(state, { type: 'tick' }, now + 11000)
    expect(again).toBe(state)
    expect(again.audit.filter((event) => event.resource === id && event.after === 'EXPIRED')).toHaveLength(1)
  })

  it('requires applicable merchant evidence before verification and prevents ineligible badges', () => {
    const baseline = seedSandbox()
    const input = merchantInput.parse({ name: 'Sample trader', institution: 'nsfas', owner: 'Sample owner', contact: 'owner@shop.example',
      category: 'Gambling', mcc: '7995', province: 'Gauteng', town: 'Pretoria', contactVerified: true, registration: 'SYN-REG-2', documents: ['Sample document'] })
    let state = reduceSandbox(baseline, { type: 'merchant', input }, now)
    const id = state.merchants.at(-1)!.id
    expect(() => reduceSandbox(state, { type: 'badge', id, status: 'Issued' }, now)).toThrow()
    expect(() => reduceSandbox(state, { type: 'verify', id, status: 'Verified', checklist: verificationChecklist, note: 'Checked sample' }, now)).toThrow()
    state = reduceSandbox(state, { type: 'verify', id, status: 'Verified', checklist: [...verificationChecklist, 'Licence'], note: 'Checked sample' }, now)
    expect(state.verifications.find((entry) => entry.merchant === id)?.status).toBe('Verified')
    expect(state.merchants.at(-1)?.badge).toBe('Eligible')
    state = reduceSandbox(state, { type: 'badge', id, status: 'Issued' }, now)
    expect(state.merchants.at(-1)?.badge).toBe('Issued')
  })

  it('redeems a voucher once with bounded savings and an audit event', () => {
    const before = seedSandbox()
    const after = reduceSandbox(before, { type: 'redeem', id: 'VCH-001', basket: 12 }, now)
    expect(after.vouchers[0].saving).toBe(12)
    expect(after.vouchers[0].status).toBe('Redeemed')
    expect(() => reduceSandbox(after, { type: 'redeem', id: 'VCH-001', basket: 12 }, now)).toThrow()
    expect(before.vouchers[0].status).toBe('Issued')
    expect(after.audit.at(-1)?.resource).toBe('VCH-001')
  })

  it('requires human review reasons and audits reviewer assignments', () => {
    let state = reduceSandbox(seedSandbox(), { type: 'transaction', input: input() }, now)
    const id = state.interventions.at(-1)!.id
    expect(() => reduceSandbox(state, { type: 'intervention', id, next: 'MANUAL_REVIEW', note: '' }, now)).toThrow(/review reason/)
    state = reduceSandbox(state, { type: 'assignIntervention', id, reviewer: 'Sample review desk' }, now)
    state = reduceSandbox(state, { type: 'intervention', id, next: 'MANUAL_REVIEW', note: 'Review supporting context' }, now)
    state = reduceSandbox(state, { type: 'intervention', id, next: 'RESOLVED', note: 'False positive confirmed in sandbox' }, now)
    expect(state.interventions.at(-1)?.reviewer).toBe('Sample review desk')
    expect(state.transactions.at(-1)?.status).toBe('Approved')
    expect(state.audit.some((item) => item.resource === id && item.action === 'Intervention assigned')).toBe(true)
  })

  it('validates authored education and retains published curriculum references', () => {
    const initial = seedSandbox()
    const question = { ...initial.questions[0], id: 'Q-AUTHORED', title: 'Authored sample question' }
    let state = reduceSandbox(initial, { type: 'question', input: question }, now)
    expect(() => reduceSandbox(state, { type: 'question', input: { ...question, correct: 99 } }, now)).toThrow()
    state = reduceSandbox(state, { type: 'curriculum', input: { ...state.curricula[0], questions: [question.id], status: 'Published' } }, now)
    expect(state.curricula[0].questions).toEqual(['Q-AUTHORED'])
    expect(initial.questions).not.toContainEqual(question)
  })

  it('pauses only the selected fictional clock, blocks answers while paused, and resumes with the remaining time', () => {
    let state = reduceSandbox(seedSandbox(), { type: 'transaction', input: input() }, now)
    const id = state.interventions.at(-1)!.id
    state = reduceSandbox(state, { type: 'intervention', id, next: 'EDUCATION_PENDING', note: 'Issued' }, now)
    state = reduceSandbox(state, { type: 'simulationClock', id, paused: true }, now + 20000)
    expect(state.interventions.at(-1)?.pausedRemaining).toBe(100000)
    expect(reduceSandbox(state, { type: 'tick' }, now + 200000)).toBe(state)
    expect(() => reduceSandbox(state, { type: 'answer', id, answer: 0 }, now + 210000)).toThrow(/Resume/)
    state = reduceSandbox(state, { type: 'simulationClock', id, paused: false }, now + 220000)
    expect(state.interventions.at(-1)?.deadline).toBe(now + 320000)
    expect(state.interventions.at(-1)?.startedAt).toBe(now + 200000)
    expect(state.transactions).toHaveLength(seedSandbox().transactions.length + 1)
    expect(state.audit.filter((item) => /clock paused|clock resumed/.test(item.action))).toHaveLength(2)
  })
})

describe('isolated OTP simulator', () => {
  const policy = { length: 6, expiry: 300, attempts: 5, cooldown: 60, resends: 2 }
  it('handles expiry, resend cooldown and resend limits using the wall clock', () => {
    const initial = createOtp(now, policy)
    expect(verifyOtp(initial, initial.code, now + 300000, policy).status).toBe('Expired')
    expect(resendOtp(initial, now + 59000, policy).error).toContain('cooldown')
    const replacement = resendOtp(initial, now + 60000, policy)
    expect(replacement.resends).toBe(1)
    expect(replacement.expiresAt).toBe(now + 360000)
    const second = resendOtp(replacement, now + 120000, policy)
    expect(resendOtp(second, now + 180000, policy).error).toContain('resend limit')
  })
  it('enforces attempt limits, accepts a valid challenge once, and creates no authentication session', () => {
    let otp = createOtp(now, policy)
    for (let attempt = 0; attempt < policy.attempts; attempt++) otp = verifyOtp(otp, '000000', now, policy)
    expect(otp.status).toBe('Locked')
    expect(verifyOtp(otp, otp.code, now, policy).status).toBe('Locked')
    const verified = verifyOtp(createOtp(now, policy), '482153', now, policy)
    expect(verified.status).toBe('Verified')
    expect(resendOtp(verified, now + 61000, policy)).toBe(verified)
  })
})
