import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";

import LandingPage from "./pages/LandingPage";
import StockDashboard from "./pages/StockDashboard";

function App() {
  return (
    <BrowserRouter>

      <Routes>

        {/* Public landing page */}
        <Route
          path="/"
          element={<LandingPage />}
        />

        {/* Stock analysis application */}
        <Route
          path="/app"
          element={<StockDashboard />}
        />

      </Routes>

    </BrowserRouter>
  );
}

export default App;