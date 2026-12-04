// Features barrel export
// Re-exports all feature components from their respective subfolders

// Authentication
export { Login, LoginForm, SignUpForm } from './auth';

// Dashboard
// Removed Dashboard export

// Charger Management
export { ChargerManagement } from './chargers';

// User Management
export { UserManagement, UserDialog, DeleteConfirmDialog } from './users';

// Company Management
export { CompanyManagement } from './companies';

// Transactions Dashboard (replaces Billing)
export { TransactionsDashboard } from './transactions';

// Alerts Dashboard
export { AlertsDashboard } from './alerts';

// Customer Management
export { CustomerManagement as CustomerDashboard } from './customers';

//Site Overview
export {SiteOverview as SiteOverview} from './siteOverview';

// Health Analytics
export { SiteAnalyticsDashboard } from './healthAnalytics';