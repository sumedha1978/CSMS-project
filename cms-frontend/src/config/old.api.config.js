/**
 * API Configuration
 * Reads configuration values from .env files.
 * Note: Vite requires environment variables to be prefixed with VITE_
 * @type {Object}
 * @property {string} serverUrl - The base URL for REST API calls
 * @property {string} websocketUrl - The URL for the main dashboard WebSocket
 * @property {string} billingWebsocketUrl - The URL for the billing intelligence WebSocket
 */
const config = {
    serverUrl: import.meta.env.VITE_API_URL || "http://172.25.10.247:8087/",
    websocketUrl: import.meta.env.VITE_WS_URL || "ws://172.25.10.247:8087/ws/dashboard",
    billingWebsocketUrl: import.meta.env.VITE_WS_BILLING_URL || "ws://172.25.10.247:8087/ws/billing-intelligence",
};

export default config;
