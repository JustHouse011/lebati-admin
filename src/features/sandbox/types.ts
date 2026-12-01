export type InstitutionId = 'nsfas' | 'sassa'
export type Channel = 'SMS' | 'WhatsApp' | 'USSD' | 'Email'
export const categories = ['Groceries', 'Transport', 'Education', 'Healthcare', 'Utilities', 'Gambling', 'Liquor', 'Cash withdrawals', 'Peer-to-peer transfers', 'Other'] as const
export type Category = typeof categories[number]
export type TransactionStatus = 'Received' | 'Classified' | 'Approved' | 'Flagged' | 'Intervention required' | 'Pending' | 'Released' | 'Retry eligible' | 'Declined' | 'Expired' | 'Under review'
export type InterventionStatus = 'RECEIVED' | 'CLASSIFIED' | 'INTERVENTION_REQUIRED' | 'EDUCATION_PENDING' | 'EDUCATION_IN_PROGRESS' | 'EDUCATION_COMPLETED' | 'RELEASE_ELIGIBLE' | 'RETRY_ELIGIBLE' | 'EXPIRED' | 'ESCALATED' | 'MANUAL_REVIEW' | 'RESOLVED'
export type MerchantStatus = 'Draft' | 'Provisionally registered' | 'Unverified' | 'Verification pending' | 'Under review' | 'Additional information required' | 'Verified' | 'Rejected' | 'Suspended'
export type BadgeStatus = 'Not eligible' | 'Eligibility under review' | 'Eligible' | 'Issued' | 'Expired' | 'Revoked'
export const provinces = ['Eastern Cape', 'Free State', 'Gauteng', 'KwaZulu-Natal', 'Limpopo', 'Mpumalanga', 'North West', 'Northern Cape', 'Western Cape'] as const
export type Beneficiary = { id: string; institution: InstitutionId; programme: string; province: string; completeness: number; consent: string; correction: string }
export type Institution = { id: string; name: string; scope: InstitutionId; type: string; province: string; contact: string; status: string }
export type Merchant = {
  id: string; name: string; institution: InstitutionId; category: Category; mcc: string; province: string; town: string;
  contact: string; owner: string; registration: string; status: MerchantStatus; licence: 'Verified sample' | 'Unverified' | 'Not required';
  contactVerified: boolean; checklist: string[]; documents: string[]; badge: BadgeStatus; note: string; createdAt: string;
}
export type Transaction = {
  id: string; at: string; beneficiary: string; institution: InstitutionId; programme: string; province: string;
  merchant: string; category: Category; mcc: string; amount: number; score: number; status: TransactionStatus; narrative: string;
}
export type RiskAlert = { id: string; transaction: string; institution: InstitutionId; category: string; confidence: number; reason: string; status: string; reviewer: string; notes: string; at: string }
export type Intervention = {
  id: string; transaction: string; institution: InstitutionId; status: InterventionStatus; channel: Channel; duration: number;
  deadline: number | null; startedAt: number | null; completedAt: number | null; question: string; answers: number[];
  reviewer: string; reason: string; scenario: 'Success' | 'Timeout' | 'Delivery failure' | 'False positive' | 'Escalation';
  pausedRemaining?: number; pausedAt?: number;
}
export type EducationQuestion = { id: string; title: string; options: string[]; correct: number; explanation: string; category: string; difficulty: string; language: string; active: boolean }
export type Curriculum = { id: string; name: string; category: string; status: 'Draft' | 'Published' | 'Archived'; language: string; policy: string; questions: string[] }
export type EducationChallenge = { id: string; intervention: string; question: string; completed: boolean }
export type CommunicationMessage = { id: string; institution: InstitutionId; recipient: string; channel: Channel; template: string; purpose: string; body: string; status: 'Queued' | 'Delivered' | 'Failed'; at: string; related: string }
export type MessageTemplate = { id: string; title: string; channel: Channel; body: string; active: boolean }
export type OtpChallenge = { id: string; institution: InstitutionId; purpose: string; recipient: string; channel: Channel; at: string; status: 'Requested' | 'Delivered' | 'Verified' | 'Failed' | 'Expired' | 'Locked'; attempts: number; resends: number }
export type VerificationRequest = { id: string; merchant: string; status: string; reviewer: string }
export type ConsumerFinancialProfile = { beneficiary: string; observedIncome: number; period: number; completeness: number }
export type MerchantFinancialProfile = { merchant: string; period: 30 | 90 | 180; completeness: number }
export type RetailCampaign = { id: string; merchant: string; name: string; description: string; type: 'Fixed' | 'Percentage'; value: number; from: string; to: string; eligibility: string; limit: number; terms: string; status: 'Draft' | 'Scheduled' | 'Active' | 'Paused' | 'Completed' | 'Expired' }
export type Voucher = { id: string; campaign: string; beneficiary: string; institution: InstitutionId; status: 'Issued' | 'Redeemed'; at: string; redeemedAt: string; saving: number }
export type AuditEvent = { id: string; at: string; institution: InstitutionId | 'global'; actor: string; action: string; resource: string; before: string; after: string; outcome: string }
export type IntegrationConfiguration = { id: string; name: string; category: string; environment: string; status: string; dependency: string }
export type SandboxSettings = { duration: number; otpLength: number; otpExpiry: number; otpAttempts: number; otpCooldown: number; otpResends: number; riskThreshold: number; retention: number; organisation: string; badgeName: string }
export type SandboxUser = { id: string; name: string; role: string; institution: InstitutionId; status: string; mfa: string }
export type SandboxState = {
  version: 1; beneficiaries: Beneficiary[]; institutions: Institution[]; merchants: Merchant[]; transactions: Transaction[];
  alerts: RiskAlert[]; interventions: Intervention[]; questions: EducationQuestion[]; curricula: Curriculum[];
  challenges: EducationChallenge[]; messages: CommunicationMessage[]; templates: MessageTemplate[]; otps: OtpChallenge[];
  verifications: VerificationRequest[]; campaigns: RetailCampaign[]; vouchers: Voucher[]; audit: AuditEvent[];
  users: SandboxUser[]; integrations: IntegrationConfiguration[]; settings: SandboxSettings;
}
