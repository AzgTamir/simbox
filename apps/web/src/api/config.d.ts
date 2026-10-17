/** Set by /config.js (written by nginx at container start; a stub in public/ for dev). */
interface SimboxRuntimeConfig {
  apiBaseUrl?: string;
}

interface Window {
  __SIMBOX_CONFIG__?: SimboxRuntimeConfig;
}
