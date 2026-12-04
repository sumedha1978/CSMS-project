/**
 * Converts exact OCPP 1.6J strings into human-readable business terms for CPOs.
 */

const MEASURAND_MAP = {
    'Energy.Active.Import.Register': 'Total Energy Delivered (Wh)',
    'Power.Active.Import': 'Live Charging Speed (Power)',
    'Current.Import': 'Amperage Draw (Current)',
    'Voltage': 'Grid Voltage',
    'SoC': 'Battery Percentage (SoC)',
    'Temperature': 'Connector Temperature',
    'Energy.Active.Export.Register': 'Energy Exported to Grid',
    'Power.Offered': 'Max Power Offered by Hardware',
    'Power.Derived': 'Calculated Power Estimate'
};

const CONTEXT_MAP = {
    'Sample.Periodic': 'Routine Heartbeat',
    'Transaction.Begin': 'Session Started',
    'Transaction.End': 'Session Stopped',
    'Trigger': 'Manual Trigger',
    'Sample.Clock': 'Clock Sync'
};

export const translateMeasurand = (measurand) => (measurand ? (MEASURAND_MAP[measurand] || measurand) : null);
export const translateContext = (context) => (context ? (CONTEXT_MAP[context] || context) : null);

