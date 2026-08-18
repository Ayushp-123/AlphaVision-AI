import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";

import StockDashboard from "./pages/StockDashboard";
import MarketsPage from "./pages/MarketsPage";
import WatchlistPage from "./pages/WatchlistPage";
import AIInsightsPage from "./pages/AIInsightsPage";
import SettingsPage from "./pages/SettingsPage";

import ProtectedRoute from "./components/auth/ProtectedRoute";
import AppLayout from "./components/layout/AppLayout";

function ProtectedApp({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute>
      <AppLayout>
        {children}
      </AppLayout>
    </ProtectedRoute>
  );
}

function App() {
  return (
    <BrowserRouter>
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
    </BrowserRouter>
  );
}

export default App;