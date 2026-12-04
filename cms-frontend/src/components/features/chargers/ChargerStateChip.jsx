import { Chip, Tooltip, Skeleton } from '@mui/material';
import { STATE_CONFIG } from './chargerConstants';

/**
 * State chip component for displaying charger state.
 * Only renders backend-known states: OFFLINE, AVAILABLE, CHARGING, FAULTED, PARTIALLY_FAULTED.
 * Shows a loading skeleton while the state is still being fetched.
 */
export default function ChargerStateChip({ state }) {
    if (!state) {
        return <Skeleton variant="rounded" width={80} height={24} sx={{ borderRadius: 4 }} />;
    }

    const config = STATE_CONFIG[state];

    if (!config) {
        // Unrecognized state from backend — display the raw value
        return (
            <Chip
                label={state}
                size="small"
                sx={{
                    fontWeight: 600,
                    backgroundColor: '#f1f5f9',
                    color: '#475569',
                    transition: 'all 0.2s ease',
                }}
            />
        );
    }

    return (
        <Tooltip title={config.description || ''}>
            <Chip
                label={config.label}
                size="small"
                sx={{
                    fontWeight: 600,
                    backgroundColor: config.backgroundColor,
                    color: config.color,
                    transition: 'all 0.2s ease',
                }}
            />
        </Tooltip>
    );
}
