import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

/** Polling interval for OCPP logs (ms) */
export const POLL_INTERVAL = 5000;

/** Polling interval for meter values API (ms) — 60 seconds for production */
export const METER_POLL_INTERVAL = 60000;

// ─── Direction config ────────────────────────────────────────────────────────
export const directionConfig = {
    'CP→CMS': {
        label: 'CP → CMS',
        icon: <ArrowForwardIcon sx={{ fontSize: 14 }} />,
        bgColor: '#dbeafe',
        color: '#1e40af',
    },
    'CMS→CP': {
        label: 'CMS → CP',
        icon: <ArrowBackIcon sx={{ fontSize: 14 }} />,
        bgColor: '#f3e8ff',
        color: '#6b21a8',
    },
};

// ─── Message type colors ─────────────────────────────────────────────────────
export const messageTypeColors = {
    Heartbeat: { bg: '#f0fdf4', color: '#166534' },
    StatusNotification: { bg: '#eff6ff', color: '#1e40af' },
    StartTransaction: { bg: '#fefce8', color: '#854d0e' },
    StopTransaction: { bg: '#fef2f2', color: '#991b1b' },
    MeterValues: { bg: '#f0f9ff', color: '#0c4a6e' },
    Authorize: { bg: '#faf5ff', color: '#6b21a8' },
    BootNotification: { bg: '#ecfdf5', color: '#065f46' },
    DataTransfer: { bg: '#fff7ed', color: '#9a3412' },
    RemoteStartTransaction: { bg: '#fffbeb', color: '#92400e' },
    RemoteStopTransaction: { bg: '#fff1f2', color: '#9f1239' },
};

export const getMessageTypeStyle = (type) =>
    messageTypeColors[type] || { bg: '#f1f5f9', color: '#475569' };

export const ALL_MESSAGE_TYPES = Object.keys(messageTypeColors);

// ─── Formatters ──────────────────────────────────────────────────────────────

/**
 * Format a timestamp string to IST display format
 */
export const formatLogTimestamp = (ts) => {
    if (!ts) return '—';
    try {
        let dtStr = ts;
        if (typeof dtStr === 'string' && !dtStr.endsWith('Z') && !dtStr.match(/[+-]\d{2}:\d{2}$/)) {
            dtStr = dtStr.trim().replace(' ', 'T') + 'Z';
        }
        const date = new Date(dtStr);
        if (isNaN(date.getTime())) return ts;
        const formatter = new Intl.DateTimeFormat('en-GB', {
            timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit',
            hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
        });
        const parts = formatter.formatToParts(date);
        const p = {};
        parts.forEach(({ type, value }) => { p[type] = value; });
        return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}:${p.second}`;
    } catch { return ts; }
};

/**
 * Pretty-print a JSON payload string
 */
export const formatPayload = (payload) => {
    if (!payload) return null;
    try { return JSON.stringify(JSON.parse(payload), null, 2); }
    catch { return payload; }
};

/**
 * Extract timestamp from a log entry's request payload
 */
export const extractRequestTimestamp = (payload) => {
    console.log("payload", payload);
    if (!payload) return null;
    try {
        const parsed = JSON.parse(payload);
        console.log("parsed", parsed);
        if (parsed.timestamp) return parsed.timestamp;
        if (Array.isArray(parsed) && parsed.length > 3 && typeof parsed[3] === 'object' && parsed[3]?.timestamp) {
            return parsed[3].timestamp;
        }
        return null;
    } catch { return null; }
};

// ─── Shared style tokens ─────────────────────────────────────────────────────
export const tableHeaderStyle = {
    fontWeight: 700, color: '#475569', textTransform: 'uppercase',
    fontSize: 11, letterSpacing: '0.05em', whiteSpace: 'nowrap',
    backgroundColor: '#f8fafc',
};
