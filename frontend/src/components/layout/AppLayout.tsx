import type { ReactNode } from "react";
import Sidebar from "./Sidebar";

interface AppLayoutProps {
  children: ReactNode;
}

function AppLayout({
  children,
}: AppLayoutProps) {
  return (
    <div className="dashboard-layout">
      <Sidebar />

      <div className="dashboard-main">
        <header className="dashboard-topbar">
          <div className="mobile-brand">
            <div className="brand-mark">
              A
            </div>

            <strong>
              AlphaVision AI
            </strong>
          </div>

          <div className="app-topbar-title">
            Indian Market Intelligence
          </div>

          <div className="topbar-actions">
            <div className="market-page-status">
              <span className="market-dot" />
              NSE / BSE
            </div>
          </div>
        </header>

        {children}
      </div>
    </div>
  );
}

export default AppLayout;