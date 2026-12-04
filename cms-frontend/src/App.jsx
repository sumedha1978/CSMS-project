import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import {
  ThemeProvider,
  CssBaseline,
  LinearProgress,
  Box,
} from "@mui/material";
import theme from "./theme";
import { WebSocketProvider } from "./contexts/WebSocketContext";
import { SiteProvider } from "./contexts/SiteContext";

// Common (loaded eagerly — small + needed on every page)
import ProtectedRoute from "./components/common/ProtectedRoute";
import ErrorBoundary from "./components/common/ErrorBoundary";
import NotFound from "./components/common/NotFound";

// Layout (loaded eagerly — shared shell)
import { AppLayout } from "./components/layout";

// Features — lazy loaded per route (code splitting)
const Login = lazy(() => import("./components/features/auth/Login"));
const SiteOverview = lazy(() => import("./components/features/siteOverview/SiteOverview"));
const SiteDetail = lazy(() => import("./components/features/siteOverview/SiteDetail"));
const ChargerManagement = lazy(() => import("./components/features/chargers/ChargerManagement"));
const OcppLogStream = lazy(() => import("./components/features/ocpp/OcppLogStream"));
const UserManagement = lazy(() => import("./components/features/users/UserManagement"));
const CompanyManagement = lazy(() => import("./components/features/companies/CompanyManagement"));
const TransactionsDashboard = lazy(() => import("./components/features/transactions/TransactionsDashboard"));
const AlertsDashboard = lazy(() => import("./components/features/alerts/AlertsDashboard"));
const CustomerDashboard = lazy(() => import("./components/features/customers/CustomerManagement"));
const Billing = lazy(() => import("./components/features/billing/Billing"));
const BillingIntelligence = lazy(() => import("./components/features/billingIntelligence/BillingIntelligence"));
const SiteAnalyticsDashboard = lazy(() => import("./components/features/healthAnalytics/SiteAnalyticsDashboard"));
const SiteHealthAnalytics = lazy(() => import("./components/features/healthAnalytics/SiteHealthAnalytics"));
const DynamicPricingLayout = lazy(() => import("./components/features/dynamicPricing/DynamicPricingLayout"));

// Loading fallback for lazy routes
const PageLoader = () => (
  <Box sx={{ width: "100%", position: "fixed", top: 0, left: 0, zIndex: 9999 }}>
    <LinearProgress color="primary" />
  </Box>
);

/**
 * Main application component.
 * Sets up routing, theme provider, and global contextual components
 * such as error boundaries and toast notifications.
 * @module App
 */
export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <ErrorBoundary>
        <BrowserRouter>
          <SiteProvider>
            <WebSocketProvider>
              <Suspense fallback={<PageLoader />}>
                <Routes>
                  {/* Public routes */}
                  <Route path="/" element={<Login />} />

                  {/* Protected routes with AppLayout */}
                  <Route
                    path="/sites"
                    element={
                      <ProtectedRoute path="/sites">
                        <AppLayout>
                          <SiteOverview />
                        </AppLayout>
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/sites/:siteId"
                    element={
                      <ProtectedRoute path="/sites">
                        <AppLayout>
                          <SiteDetail />
                        </AppLayout>
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/chargers"
                    element={
                      <ProtectedRoute path="/chargers">
                        <AppLayout>
                          <ChargerManagement />
                        </AppLayout>
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/ocpp-stream"
                    element={
                      <ProtectedRoute path="/ocpp-stream">
                        <AppLayout>
                          <OcppLogStream />
                        </AppLayout>
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/companies"
                    element={
                      <ProtectedRoute path="/companies">
                        <AppLayout>
                          <CompanyManagement />
                        </AppLayout>
                      </ProtectedRoute>
                    }
                  />

                  {/* Users - Admin and Manager only */}
                  <Route
                    path="/users"
                    element={
                      <ProtectedRoute path="/users">
                        <AppLayout>
                          <UserManagement />
                        </AppLayout>
                      </ProtectedRoute>
                    }
                  />

                  {/* Transactions - Admin only */}
                  <Route
                    path="/billing"
                    element={
                      <ProtectedRoute path="/billing">
                        <AppLayout>
                          <TransactionsDashboard />
                        </AppLayout>
                      </ProtectedRoute>
                    }
                  />

                  {/* Revenue & Billing */}
                  <Route
                    path="/revenue"
                    element={
                      <ProtectedRoute path="/revenue">
                        <AppLayout>
                          <Billing />
                        </AppLayout>
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/billing-intelligence"
                    element={
                      <ProtectedRoute path="/billing-intelligence">
                        <AppLayout>
                          <BillingIntelligence />
                        </AppLayout>
                      </ProtectedRoute>
                    }
                  />

                  {/* Dynamic Pricing */}
                  <Route
                    path="/dynamic-pricing/*"
                    element={
                      <ProtectedRoute path="/dynamic-pricing">
                        <AppLayout>
                          <DynamicPricingLayout />
                        </AppLayout>
                      </ProtectedRoute>
                    }
                  />

                  {/* Alerts */}
                  <Route
                    path="/alerts"
                    element={
                      <ProtectedRoute path="/alerts">
                        <AppLayout>
                          <AlertsDashboard />
                        </AppLayout>
                      </ProtectedRoute>
                    }
                  />

                  {/* Customers */}
                  <Route
                    path="/customers"
                    element={
                      <ProtectedRoute path="/customers">
                        <AppLayout>
                          <CustomerDashboard />
                        </AppLayout>
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/analytics"
                    element={
                      <ProtectedRoute path="/analytics">
                        <AppLayout>
                          <SiteAnalyticsDashboard />
                        </AppLayout>
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/analytics/site/:siteId"
                    element={
                      <ProtectedRoute path="/analytics">
                        <AppLayout>
                          <SiteHealthAnalytics />
                        </AppLayout>
                      </ProtectedRoute>
                    }
                  />
                  {/* 404 Catch-all */}
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
              <Toaster position="bottom-right" reverseOrder={false} />
            </WebSocketProvider>
          </SiteProvider>
        </BrowserRouter>
      </ErrorBoundary>
    </ThemeProvider>
  );
}
