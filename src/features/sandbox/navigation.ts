import { Activity, BarChart3, BookOpen, Building2, CalendarCheck, CircleHelp, CreditCard, FileCheck2, FileText, Gift, Globe2, Landmark, LayoutDashboard, MapPin, MessagesSquare, Plug, Settings, ShieldCheck, ShoppingBag, Store, Users, Wallet } from 'lucide-react'

export const navigationGroups = [
  { name: 'Platform overview', items: [
    { label: 'Overview', path: '/dashboard', icon: LayoutDashboard },
    { label: 'Live Transaction Monitoring', path: '/dashboard/transactions', icon: Activity },
    { label: 'AI Risk Intelligence', path: '/dashboard/risk-intelligence', icon: BarChart3 },
  ] },
  { name: 'Responsible spending', items: [
    { label: 'Transaction Interventions', path: '/dashboard/interventions', icon: ShieldCheck },
    { label: 'Intervention Simulator', path: '/dashboard/intervention-simulator', icon: Activity },
    { label: 'Gambling Intelligence', path: '/dashboard/gambling', icon: CreditCard },
    { label: 'Liquor Intelligence', path: '/dashboard/liquor', icon: ShoppingBag },
    { label: 'Financial Education', path: '/dashboard/education', icon: BookOpen },
  ] },
  { name: 'Institutional intelligence', items: [
    { label: 'NSFAS Intelligence', path: '/dashboard/nsfas', icon: Landmark },
    { label: 'SASSA Intelligence', path: '/dashboard/sassa', icon: Building2 },
    { label: 'Geographic Intelligence', path: '/dashboard/geographic-risk', icon: MapPin },
    { label: 'Beneficiary Registry', path: '/dashboard/beneficiary-registry', icon: Users },
    { label: 'Programme Management', path: '/dashboard/programmes', icon: CalendarCheck },
  ] },
  { name: 'Financial inclusion', items: [
    { label: 'Consumer Credit Intelligence', path: '/dashboard/consumer-credit', icon: Wallet },
    { label: 'Merchant Management', path: '/dashboard/merchants', icon: Store },
    { label: 'SMME Credit Intelligence', path: '/dashboard/smme-credit', icon: BarChart3 },
    { label: 'Merchant Verification', path: '/dashboard/merchant-verification', icon: FileCheck2 },
    { label: 'Retail Rewards & Incentives', path: '/dashboard/rewards', icon: Gift },
  ] },
  { name: 'Communications', items: [
    { label: 'Communication Centre', path: '/dashboard/communications', icon: MessagesSquare },
    { label: 'OTP & Verification', path: '/dashboard/otp', icon: ShieldCheck },
  ] },
  { name: 'Administration', items: [
    { label: 'Institutional Partners', path: '/dashboard/operators', icon: Globe2 },
    { label: 'Reports & Analytics', path: '/dashboard/reports', icon: FileText },
    { label: 'Compliance & Audit', path: '/dashboard/audit-logs', icon: ShieldCheck },
    { label: 'Cases & Appeals', path: '/dashboard/cases', icon: FileText },
    { label: 'Restrictions & Policies', path: '/dashboard/restrictions', icon: ShieldCheck },
    { label: 'Verification Queue', path: '/dashboard/verifications', icon: FileCheck2 },
    { label: 'Onboarding Approvals', path: '/dashboard/approvals', icon: Users },
    { label: 'API Integrations', path: '/dashboard/integrations', icon: Plug },
    { label: 'User Management', path: '/dashboard/users-roles', icon: Users },
    { label: 'Settings', path: '/settings/account', icon: Settings },
    { label: 'Sandbox Configuration', path: '/dashboard/configuration', icon: Settings },
    { label: 'Help & Support', path: '/settings/help', icon: CircleHelp },
  ] },
]
export const expandedPaths = navigationGroups.flatMap((group) => group.items.map((item) => item.path))
