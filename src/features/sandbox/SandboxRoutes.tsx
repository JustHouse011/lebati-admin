import { lazy, Suspense } from 'react'
import type { Workspace } from '../dashboard/workspaceData'
const ExecutiveOverview = lazy(() => import('./ExecutiveOverview'))
const TransactionMonitoring = lazy(() => import('../transactions/TransactionPages').then((module) => ({ default: module.TransactionMonitoring })))
const CategoryIntelligence = lazy(() => import('../transactions/TransactionPages').then((module) => ({ default: module.CategoryIntelligence })))
const InterventionCentre = lazy(() => import('../transactions/TransactionPages').then((module) => ({ default: module.InterventionCentre })))
const InterventionSimulator = lazy(() => import('../interventions/InterventionSimulator'))
const RiskPage = lazy(() => import('../risk-intelligence/RiskPage'))
const EducationPage = lazy(() => import('../education/EducationPage'))
const CommunicationPage = lazy(() => import('../communications/CommunicationPage'))
const OtpPage = lazy(() => import('../otp/OtpSimulator'))
const MerchantPage = lazy(() => import('../merchants/MerchantPage'))
const ConsumerPage = lazy(() => import('../consumer-credit/ConsumerPage'))
const RewardsPage = lazy(() => import('../rewards/RewardsPage'))
const InstitutionPage = lazy(() => import('../institutions/InstitutionPage'))
const IntegrationsPage = lazy(() => import('../administration/DirectoryPages').then((module) => ({ default: module.IntegrationsPage })))
const PartnersPage = lazy(() => import('../administration/DirectoryPages').then((module) => ({ default: module.PartnersPage })))
const UsersPage = lazy(() => import('../administration/DirectoryPages').then((module) => ({ default: module.UsersPage })))
const CompliancePage = lazy(() => import('../administration/CompliancePage'))
const ConfigurationPage = lazy(() => import('../administration/ConfigurationPage'))
const ReportsPage = lazy(() => import('../reports/ReportsPage'))

export default function SandboxRoutes(props: { workspace: Workspace; module: string }) {
  return <Suspense fallback={<section role="status" className="space-y-4"><p className="text-sm">Loading intelligence workspace…</p><div className="grid gap-4 sm:grid-cols-3">{[1,2,3].map((item) => <div className="settings-card h-28 animate-pulse" key={item} />)}</div><div className="settings-card h-64 animate-pulse" /></section>}><ModuleView {...props} /></Suspense>
}
function ModuleView({ workspace, module }: { workspace: Workspace; module: string }) {
  switch (module) {
    case 'transactions': return <TransactionMonitoring workspace={workspace} />
    case 'risk-intelligence': return <RiskPage workspace={workspace} />
    case 'interventions': return <InterventionCentre workspace={workspace} />
    case 'intervention-simulator': return <InterventionSimulator workspace={workspace} />
    case 'gambling': return <CategoryIntelligence workspace={workspace} category="Gambling" />
    case 'liquor': return <CategoryIntelligence workspace={workspace} category="Liquor" />
    case 'education': return <EducationPage workspace={workspace} />
    case 'nsfas': return <InstitutionPage workspace={workspace} institution="nsfas" />
    case 'sassa': return <InstitutionPage workspace={workspace} institution="sassa" />
    case 'consumer-credit': return <ConsumerPage workspace={workspace} />
    case 'merchants': return <MerchantPage workspace={workspace} />
    case 'smme-credit': return <MerchantPage workspace={workspace} smme />
    case 'merchant-verification': return <MerchantPage workspace={workspace} verification />
    case 'rewards': return <RewardsPage workspace={workspace} />
    case 'communications': return <CommunicationPage workspace={workspace} />
    case 'otp': return <OtpPage workspace={workspace} />
    case 'operators': return <PartnersPage workspace={workspace} />
    case 'reports': return <ReportsPage workspace={workspace} />
    case 'audit-logs': return <CompliancePage workspace={workspace} />
    case 'integrations': return <IntegrationsPage />
    case 'users-roles': return <UsersPage workspace={workspace} />
    case 'configuration': return <ConfigurationPage />
    default: return <ExecutiveOverview workspace={workspace} />
  }
}

