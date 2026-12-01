import ExecutiveOverview from './ExecutiveOverview'
import { TransactionMonitoring, CategoryIntelligence, InterventionCentre } from '../transactions/TransactionPages'
import InterventionSimulator from '../interventions/InterventionSimulator'
import RiskPage from '../risk-intelligence/RiskPage'
import EducationPage from '../education/EducationPage'
import CommunicationPage from '../communications/CommunicationPage'
import OtpPage from '../otp/OtpSimulator'
import MerchantPage from '../merchants/MerchantPage'
import ConsumerPage from '../consumer-credit/ConsumerPage'
import RewardsPage from '../rewards/RewardsPage'
import InstitutionPage from '../institutions/InstitutionPage'
import { IntegrationsPage, PartnersPage, UsersPage } from '../administration/DirectoryPages'
import CompliancePage from '../administration/CompliancePage'
import ConfigurationPage from '../administration/ConfigurationPage'
import ReportsPage from '../reports/ReportsPage'
import type { Workspace } from '../dashboard/workspaceData'

export default function SandboxRoutes({ workspace, module }: { workspace: Workspace; module: string }) {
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
