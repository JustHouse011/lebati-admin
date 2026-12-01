import { initialRecords, type RecordItem } from '../dashboard/workspaceData'
import { categories, provinces, type SandboxState, type Transaction, type Merchant, type EducationQuestion } from './types'

export const sampleQuestions: EducationQuestion[] = [
  { id: 'Q-001', title: 'What should you plan first when a monthly allowance arrives?', options: ['Essential expenses and savings', 'Unplanned entertainment', 'Borrowing for optional spending'], correct: 0, explanation: 'Plan essential costs first and set aside a buffer before optional spending.', category: 'Budgeting', difficulty: 'Introductory', language: 'English', active: true },
  { id: 'Q-002', title: 'A merchant category alone proves financial wrongdoing.', options: ['True', 'False'], correct: 1, explanation: 'Context and verified evidence are needed. A category is an indicator only.', category: 'Responsible spending', difficulty: 'Introductory', language: 'English', active: true },
  { id: 'Q-003', title: 'How should you respond to an unexpected message asking for an OTP?', options: ['Share the code', 'Verify the sender independently and keep the code private', 'Forward it publicly'], correct: 1, explanation: 'Keep authentication codes private and verify requests through trusted channels.', category: 'Cybersecurity', difficulty: 'Introductory', language: 'English', active: true },
  { id: 'Q-004', title: 'Which approach can help manage irregular expenses?', options: ['Ignore future costs', 'Set aside a planned reserve', 'Use every payment immediately'], correct: 1, explanation: 'A reserve helps cover expenses that do not happen every month.', category: 'Savings', difficulty: 'Introductory', language: 'English', active: true },
]

export function seedSandbox(records: RecordItem[] = initialRecords): SandboxState {
  const sassaProgrammes = ['Older Persons Grant', 'Disability Grant', 'Child Support Grant', 'Foster Child Grant', 'Care Dependency Grant', 'Social Relief of Distress']
  const beneficiaries = records.filter((record) => record.kind === 'person').map((record, index) => ({
    id: record.id, institution: record.workspace,
    programme: record.workspace === 'sassa' ? sassaProgrammes[index % sassaProgrammes.length] : records.find((item) => item.id === record.programme)?.name ?? record.programme,
    province: provinces[index % provinces.length], completeness: 56 + index % 45,
    consent: 'Fictional consent record; sandbox analysis only', correction: '',
  }))
  const merchants: Merchant[] = records.filter((record) => record.kind === 'merchant').map((record, index) => ({
    id: record.id, name: record.name, institution: record.workspace, category: record.fields.Category as Merchant['category'],
    mcc: record.fields.MCC, province: provinces[index % provinces.length], town: ['Gqeberha', 'Bloemfontein', 'Pretoria', 'Durban', 'Polokwane', 'Mbombela', 'Mahikeng', 'Kimberley', 'Cape Town'][index % provinces.length],
    contact: 'owner-' + index + '@merchant.example', owner: 'Sample owner ' + (index + 1), registration: 'SYN-REG-' + (100 + index),
    status: index % 4 === 0 ? 'Verified' : 'Verification pending', licence: index % 4 === 0 ? 'Not required' : 'Unverified',
    contactVerified: true, checklist: index % 4 === 0 ? ['Contact', 'Registration', 'Documents', 'Payment account', 'Identity', 'Municipal trading'] : ['Contact'],
    documents: ['SYN-Business-registration', 'SYN-Trading-document'], badge: index % 4 === 0 ? 'Eligible' : 'Not eligible',
    note: 'Synthetic merchant record. Registry checks are unavailable.', createdAt: '2026-11-01T08:00:00+02:00',
  }))
  const transactions: Transaction[] = records.filter((record) => record.kind === 'transaction').map((record, index) => {
    const person = beneficiaries.find((item) => item.id === record.fields['Account reference']) ?? beneficiaries[0]
    const category = index % 11 === 0 ? categories[index % categories.length] : record.fields.Category as Transaction['category']
    return {
      id: record.id, at: record.date + 'T' + String(8 + index % 10).padStart(2, '0') + ':15:00+02:00',
      beneficiary: person.id, institution: record.workspace, programme: person.programme, province: person.province,
      merchant: record.fields.Merchant, category, mcc: record.fields.MCC, amount: record.amount ?? 0,
      score: category === 'Gambling' ? 76 + index % 20 : category === 'Liquor' ? 45 + index % 30 : 8 + index % 38,
      status: index % 29 === 0 ? 'Declined' : record.status === 'Flagged' ? 'Flagged' : 'Approved',
      narrative: record.fields.Narrative,
    }
  })
  const alerts = transactions.filter((transaction) => transaction.score >= 60).map((transaction, index) => ({
    id: 'ALT-' + String(index + 1).padStart(4, '0'), transaction: transaction.id, institution: transaction.institution,
    category: ['Merchant verification outstanding', 'Unusual transaction frequency', 'Recurring round-value transfers', 'Classification mismatch'][index % 4],
    confidence: 64 + index % 30, reason: 'A synthetic classification or activity rule requested a human review.',
    status: index % 5 === 0 ? 'Resolved' : 'Open', reviewer: 'Unassigned', notes: '', at: transaction.at,
  }))
  const interventions = transactions.filter((transaction) => transaction.status === 'Flagged').slice(0, 12).map((transaction, index) => ({
    id: 'INT-' + String(index + 1).padStart(4, '0'), transaction: transaction.id, institution: transaction.institution,
    status: index < 3 ? 'RESOLVED' as const : index === 3 ? 'EXPIRED' as const : 'INTERVENTION_REQUIRED' as const,
    channel: index % 2 ? 'SMS' as const : 'WhatsApp' as const, duration: 120, deadline: null,
    startedAt: index < 3 ? Date.parse(transaction.at) : null, completedAt: index < 3 ? Date.parse(transaction.at) + 45000 : null,
    question: sampleQuestions[index % sampleQuestions.length].id, answers: index < 3 ? [sampleQuestions[index % sampleQuestions.length].correct] : [],
    reviewer: 'Compliance desk', reason: 'Sandbox policy LB-SBX-01: education and review workflow', scenario: 'Success' as const,
  }))
  interventions.forEach((intervention) => {
    const transaction = transactions.find((item) => item.id === intervention.transaction)!
    transaction.status = intervention.status === 'RESOLVED' ? 'Retry eligible' : intervention.status === 'EXPIRED' ? 'Expired' : 'Intervention required'
  })
  return {
    version: 1, beneficiaries, merchants, transactions, alerts, interventions, questions: structuredClone(sampleQuestions),
    institutions: [
      { id: 'nsfas-u', name: 'Cedar Valley University (sample)', scope: 'nsfas', type: 'University', province: 'Gauteng', contact: 'office@cedar.example', status: 'Prospect' },
      { id: 'nsfas-t', name: 'Silverridge TVET College (sample)', scope: 'nsfas', type: 'TVET college', province: 'KwaZulu-Natal', contact: 'office@silverridge.example', status: 'Sandbox onboarding' },
      { id: 'sassa-n', name: 'North District Service Centre (sample)', scope: 'sassa', type: 'Social assistance', province: 'Limpopo', contact: 'office@north.example', status: 'Prospect' },
      { id: 'sassa-w', name: 'Harbour District Service Centre (sample)', scope: 'sassa', type: 'Social assistance', province: 'Western Cape', contact: 'office@harbour.example', status: 'Testing' },
    ],
    curricula: [{ id: 'CUR-001', name: 'Responsible spending essentials', category: 'Budgeting', status: 'Published', language: 'English', policy: 'LB-SBX-01', questions: sampleQuestions.map(({ id }) => id) }],
    challenges: interventions.map((intervention) => ({ id: 'CH-' + intervention.id, intervention: intervention.id, question: intervention.question, completed: intervention.completedAt !== null })),
    messages: interventions.map((intervention) => ({
      id: 'MSG-' + intervention.id, institution: intervention.institution, recipient: transactions.find((item) => item.id === intervention.transaction)!.beneficiary,
      channel: intervention.channel, template: 'Education challenge', purpose: 'Transaction intervention',
      body: 'A learning challenge is available in the sandbox. Complete the question to record a review outcome.',
      status: intervention.status === 'EXPIRED' ? 'Failed' : 'Delivered', related: intervention.id,
      at: transactions.find((item) => item.id === intervention.transaction)!.at,
    })),
    templates: [
      { id: 'TPL-001', title: 'Education challenge', channel: 'WhatsApp', body: 'A learning challenge is ready. Open the sandbox interaction to continue.', active: true },
      { id: 'TPL-002', title: 'OTP verification', channel: 'SMS', body: 'Your sandbox verification challenge is available in the simulator.', active: true },
      { id: 'TPL-003', title: 'Merchant verification', channel: 'Email', body: 'Your sample business record is ready for a document review.', active: true },
    ],
    otps: [], verifications: merchants.map((merchant) => ({ id: 'VER-' + merchant.id, merchant: merchant.id, status: merchant.status, reviewer: 'Verification desk' })),
    campaigns: [{ id: 'CAM-001', merchant: merchants[0].id, name: 'Essentials savings', description: 'Sample grocery savings campaign', type: 'Fixed', value: 20, from: '2026-11-01', to: '2027-01-31', eligibility: 'Any fictional enrolled participant', limit: 50, terms: 'One sample voucher per participant.', status: 'Active' }],
    vouchers: [
      { id: 'VCH-001', campaign: 'CAM-001', beneficiary: beneficiaries[0].id, institution: beneficiaries[0].institution, status: 'Issued', at: '2026-11-20T10:00:00+02:00', redeemedAt: '', saving: 0 },
      { id: 'VCH-002', campaign: 'CAM-001', beneficiary: beneficiaries[1].id, institution: beneficiaries[1].institution, status: 'Redeemed', at: '2026-11-21T10:00:00+02:00', redeemedAt: '2026-11-22T11:00:00+02:00', saving: 20 },
    ],
    audit: [{ id: 'AUD-SEED', at: '2026-12-01T08:00:00+02:00', institution: 'global', actor: 'Sandbox service', action: 'Baseline loaded', resource: 'Phase 2', before: '', after: 'Ready', outcome: 'Recorded' }],
    users: ['Super Administrator', 'Administrator', 'Financial Analyst', 'Risk Analyst', 'Compliance Officer', 'Merchant Verification Officer', 'Institutional User', 'Education Manager', 'Support Agent', 'Read-only Auditor'].map((role, index) => ({
      id: 'USR-' + (index + 1), name: 'Sample staff ' + (index + 1), role, institution: index % 2 ? 'nsfas' : 'sassa', status: 'Active', mfa: 'Configuration preview',
    })),
    integrations: [
      ['Bank transactions', 'Banking'], ['Payment switch', 'Banking'], ['Payment authorisation', 'Banking'],
      ['NSFAS data', 'Government'], ['SASSA data', 'Government'], ['Twilio Verify', 'Communications'],
      ['Infobip', 'Communications'], ['Clickatell', 'Communications'], ['WhatsApp Business', 'Communications'],
      ['USSD gateway', 'Communications'], ['OpenAI', 'Intelligence'], ['Merchant classification', 'Intelligence'],
      ['Identity verification', 'Verification'], ['Business registration', 'Verification'], ['Gambling registry', 'Verification'],
      ['Liquor registry', 'Verification'], ['Credit bureau', 'Financial inclusion'], ['Retail POS', 'Financial inclusion'], ['Voucher service', 'Financial inclusion'],
    ].map(([name, category], index) => ({
      id: 'API-' + (index + 1), name, category, environment: 'Configuration preview', status: 'Not configured',
      dependency: 'Approved agreement, server credentials and integration review',
    })),
    settings: { duration: 120, otpLength: 6, otpExpiry: 300, otpAttempts: 5, otpCooldown: 60, otpResends: 3, riskThreshold: 70, retention: 30, organisation: 'Lebati', badgeName: 'Responsible trading' },
  }
}
