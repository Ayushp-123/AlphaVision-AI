import { useEffect, useState } from "react";
import { checkBackendHealth } from "./services/api";

function App() {
  const [backendStatus, setBackendStatus] = useState("Checking...");
  const [error, setError] = useState("");

  useEffect(() => {
    checkBackendHealth()
      .then((data) => {
        setBackendStatus(data.status);
      })
      .catch(() => {
        setError("Backend connection failed");
      });
  }, []);

  return (
    <main>
      <h1>AlphaVision AI</h1>
      <p>AI-Powered Market Intelligence Platform</p>

      <p>
        Backend: {error ? error : backendStatus}
      </p>
    </main>
  );
}

export default App;