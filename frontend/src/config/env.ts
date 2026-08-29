/**
 * AlphaVision AI - Centralized Environment & Configuration
 */

export const BACKEND_URL: string =
  import.meta.env.VITE_BACKEND_URL || "http://127.0.0.1:8000";

export const APP_ENV: string =
  import.meta.env.MODE || "development";
