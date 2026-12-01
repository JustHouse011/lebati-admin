export type OtpPolicy = { length: number; expiry: number; attempts: number; cooldown: number; resends: number }
export type LocalOtp = { code: string; createdAt: number; expiresAt: number; resendAt: number; attempts: number; resends: number; status: 'Delivered' | 'Verified' | 'Failed' | 'Expired' | 'Locked'; error: string }
export const sandboxOtp = '482153'
export function createOtp(now: number, policy: OtpPolicy): LocalOtp {
  return { code: sandboxOtp, createdAt: now, expiresAt: now + policy.expiry * 1000, resendAt: now + policy.cooldown * 1000, attempts: 0, resends: 0, status: 'Delivered', error: '' }
}
export function verifyOtp(otp: LocalOtp, entered: string, now: number, policy: OtpPolicy): LocalOtp {
  if (['Verified', 'Expired', 'Locked'].includes(otp.status)) return otp
  if (now >= otp.expiresAt) return { ...otp, status: 'Expired', error: 'The code has expired. Request a replacement.' }
  const attempts = otp.attempts + 1
  if (!/^\d{6}$/.test(entered) || entered !== otp.code) return {
    ...otp, attempts, status: attempts >= policy.attempts ? 'Locked' : 'Failed',
    error: attempts >= policy.attempts ? 'The attempt limit has been reached. Start a new sandbox challenge.' : 'The code is incorrect. Check the displayed sandbox code.',
  }
  return { ...otp, attempts, status: 'Verified', error: '' }
}
export function resendOtp(otp: LocalOtp, now: number, policy: OtpPolicy): LocalOtp {
  if (otp.status === 'Verified' || otp.status === 'Locked') return otp
  if (now < otp.resendAt) return { ...otp, error: 'Wait for the resend cooldown.' }
  if (otp.resends >= policy.resends) return { ...otp, error: 'The resend limit has been reached.' }
  return { ...createOtp(now, policy), resends: otp.resends + 1 }
}
