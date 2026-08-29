import React, { Suspense } from "react";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import ProtectedRoute from "./components/auth/ProtectedRoute";
import AppLayout from "./components/layout/AppLayout";

// Route-based code splitting
const LandingPage = React.lazy(() => import("./pages/LandingPage"));
const LoginPage = React.lazy(() => import("./pages/LoginPage"));
const SignupPage = React.lazy(() => import("./pages/SignupPage"));

const OverviewPage = React.lazy(() => import("./pages/OverviewPage"));
const StockDashboard = React.lazy(() => import("./pages/StockDashboard"));
const MarketsPage = React.lazy(() => import("./pages/MarketsPage"));
const WatchlistPage = React.lazy(() => import("./pages/WatchlistPage"));
const AIInsightsPage = React.lazy(() => import("./pages/AIInsightsPage"));
const SettingsPage = React.lazy(() => import("./pages/SettingsPage"));

function PageLoader() {
  return (
    <div style={{ display: "grid", placeItems: "center", minHeight: "60vh", color: "#64748b", fontSize: "14px", fontWeight: 500 }}>
      Loading workspace...
    </div>
  );
}

function ProtectedApp({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute>
      <AppLayout>
        <Suspense fallback={<PageLoader />}>
          {children}
        </Suspense>
      </AppLayout>
    </ProtectedRoute>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Public */}
          <Route
            path="/"
            element={<LandingPage />}
          />

          <Route
            path="/login"
            element={<LoginPage />}
          />

          <Route
            path="/signup"
            element={<SignupPage />}
          />

          {/* Protected application */}
          <Route
            path="/app"
            element={
              <ProtectedApp>
                <OverviewPage />
              </ProtectedApp>
            }
          />

          <Route
            path="/app/stocks"
            element={
              <ProtectedApp>
                <StockDashboard />
              </ProtectedApp>
            }
          />

          <Route
            path="/app/markets"
            element={
              <ProtectedApp>
                <MarketsPage />
              </ProtectedApp>
            }
          />

          <Route
            path="/app/watchlist"
            element={
              <ProtectedApp>
                <WatchlistPage />
              </ProtectedApp>
            }
          />

          <Route
            path="/app/ai"
            element={
              <ProtectedApp>
                <AIInsightsPage />
              </ProtectedApp>
            }
          />

          <Route
            path="/app/settings"
            element={
              <ProtectedApp>
                <SettingsPage />
              </ProtectedApp>
            }
          />

          {/* Fallback */}
          <Route
            path="*"
            element={
              <Navigate
                to="/"
                replace
              />
            }
          />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;