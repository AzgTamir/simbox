/** Set by /config.js: written by nginx when the container starts, a stub in public/ for dev. */
interface SimboxRuntimeConfig {
  apiBaseUrl?: string;
}

interface Window {
  __SIMBOX_CONFIG__?: SimboxRuntimeConfig;
}
