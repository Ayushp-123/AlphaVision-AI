import { BACKEND_URL } from "../config/env";

export async function checkBackendHealth() {
  const response = await fetch(`${BACKEND_URL}/health`);

  if (!response.ok) {
    throw new Error("Backend health check failed");
  }

  return response.json();
}