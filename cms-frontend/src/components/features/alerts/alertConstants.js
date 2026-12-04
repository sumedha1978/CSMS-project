/**
 * Alert feature constants — severity and type configurations.
 * @module alertConstants
 */
import WarningIcon from '@mui/icons-material/Warning';
import ErrorIcon from '@mui/icons-material/Error';
import InfoIcon from '@mui/icons-material/Info';
import ChargerIcon from '@mui/icons-material/EvStation';
import AlertActiveIcon from '@mui/icons-material/NotificationsActive';
import SecurityIcon from '@mui/icons-material/Shield';
import MeterIcon from '@mui/icons-material/Speed';
import ConnectorIcon from '@mui/icons-material/PowerSettingsNew';
import HealthIcon from '@mui/icons-material/TrendingDown';

/** @type {Object.<string, {label:string, icon:Function, color:string, bgColor:string, borderColor:string, chipBg:string}>} */
export const SEVERITY_CONFIG = {
    CRITICAL: { label: 'Critical', icon: ErrorIcon,   color: '#dc2626', bgColor: '#fef2f2', borderColor: '#fecaca', chipBg: '#fee2e2' },
    WARNING:  { label: 'Warning',  icon: WarningIcon, color: '#d97706', bgColor: '#fffbeb', borderColor: '#fde68a', chipBg: '#fef3c7' },
    INFO:     { label: 'Info',     icon: InfoIcon,    color: '#2563eb', bgColor: '#eff6ff', borderColor: '#bfdbfe', chipBg: '#dbeafe' },
};

/** @type {Object.<string, {label:string, icon:Function, color:string}>} */
export const TYPE_CONFIG = {
    CHARGER:            { label: 'Charger',     icon: ChargerIcon,     color: '#7c3aed' },
    CONNECTOR:          { label: 'Connector',   icon: ConnectorIcon,   color: '#2563eb' },
    TRANSACTION:        { label: 'Transaction', icon: AlertActiveIcon, color: '#ea580c' },
    METER:              { label: 'Meter',       icon: MeterIcon,       color: '#0d9488' },
    SECURITY:           { label: 'Security',    icon: SecurityIcon,    color: '#dc2626' },
    HEALTH_DEGRADATION: { label: 'Health',      icon: HealthIcon,      color: '#ca8a04' },
};
