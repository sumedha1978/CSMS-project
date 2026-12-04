import { Box, Typography, Chip, Fade, Collapse, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Skeleton } from '@mui/material';
import TimeIcon from '@mui/icons-material/AccessTime';
import { useNavigate } from 'react-router-dom';
import { formatIST } from '../../../utils/dateUtils';
import { STAT_CARDS, getStatusChipProps, tableHeaderStyle, CONNECTOR_STATUS_COLORS } from './dashboardUtils';

/**
 * Collapsible detail table shown below the KPI cards.
 *
 * @param {object}     props
 * @param {string|null} props.expandedCard
 * @param {Array}      props.chargers       - filtered chargers for the selected card
 * @param {object}     props.connectorMap   - { chargerId: connector[] }
 */
export default function ChargerDetailTable({ expandedCard, chargers, connectorMap }) {
    const navigate = useNavigate();

    return (
        <Collapse in={!!expandedCard} timeout={350}>
            {expandedCard && (
                <Fade in timeout={300}>
                    <Box sx={{
                        backgroundColor: '#fff', borderRadius: 3,
                        border: '1px solid #e2e8f0', overflow: 'hidden',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
                    }}>
                        {/* Table header bar */}
                        <Box sx={{
                            px: 3, py: 1.5,
                            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                            backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0',
                        }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#0f172a' }}>
                                    {STAT_CARDS.find(c => c.key === expandedCard)?.label} — Detail View
                                </Typography>
                                <Chip
                                    label={`${chargers.length} charger${chargers.length !== 1 ? 's' : ''}`}
                                    size="small"
                                    sx={{ fontSize: 11, fontWeight: 600, backgroundColor: '#e0e7ff', color: '#3730a3' }}
                                />
                            </Box>
                        </Box>

                        {chargers.length === 0 ? (
                            <Box sx={{ py: 4, textAlign: 'center' }}>
                                <Typography variant="body2" color="#94a3b8">No chargers in this state</Typography>
                            </Box>
                        ) : (
                            <TableContainer sx={{ maxHeight: 360 }}>
                                <Table stickyHeader size="small">
                                    <TableHead>
                                        <TableRow>
                                            <TableCell sx={tableHeaderStyle}>Charger ID</TableCell>
                                            <TableCell sx={tableHeaderStyle}>Vendor</TableCell>
                                            <TableCell sx={tableHeaderStyle}>Connector Type</TableCell>
                                            <TableCell sx={tableHeaderStyle}>Capacity (kW)</TableCell>
                                            <TableCell sx={tableHeaderStyle}>Charger Status</TableCell>
                                            <TableCell sx={tableHeaderStyle}>Connector Status</TableCell>
                                            <TableCell sx={tableHeaderStyle}>Last Updated</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {chargers.map((charger) => {
                                            const chipProps = getStatusChipProps(charger.state);
                                            const chargerConnectors = connectorMap[charger.chargerId] || [];
                                            return (
                                                <TableRow
                                                    key={charger.chargerId}
                                                    onClick={() => navigate('/chargers', { state: { chargerId: charger.chargerId } })}
                                                    sx={{
                                                        cursor: 'pointer',
                                                        '&:hover': { backgroundColor: '#fafafe' },
                                                        transition: 'background 0.15s ease',
                                                    }}
                                                >
                                                    <TableCell sx={{ fontFamily: 'monospace', fontWeight: 700, fontSize: 13, color: '#1e293b' }}>
                                                        {charger.chargerId}
                                                    </TableCell>
                                                    <TableCell sx={{ color: '#334155', fontWeight: 600, fontSize: 13 }}>
                                                        {charger.vendor || '—'}
                                                    </TableCell>
                                                    <TableCell sx={{ color: '#475569', fontSize: 13 }}>
                                                        {chargerConnectors[0]?.connectorType || charger.connectorType || '—'}
                                                    </TableCell>
                                                    <TableCell sx={{ color: '#475569', fontSize: 13, fontWeight: 600 }}>
                                                        {(charger.capacityKw || charger.maxPower)
                                                            ? `${charger.capacityKw || charger.maxPower} kW`
                                                            : '—'}
                                                    </TableCell>
                                                    <TableCell>
                                                        {charger.state ? (
                                                            <Chip label={chipProps.label} size="small" sx={{
                                                                backgroundColor: chipProps.bg, color: chipProps.color,
                                                                fontWeight: 600, fontSize: 11,
                                                            }} />
                                                        ) : (
                                                            <Skeleton variant="rounded" width={70} height={24} sx={{ borderRadius: 4 }} />
                                                        )}
                                                    </TableCell>
                                                    <TableCell>
                                                        {chargerConnectors.length > 0 ? (
                                                            <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                                                                {chargerConnectors.map(conn => {
                                                                    const s = CONNECTOR_STATUS_COLORS[conn.status];
                                                                    if (!s) {
                                                                        return <Skeleton key={conn.connectorId} variant="rounded" width={60} height={22} sx={{ borderRadius: 4 }} />;
                                                                    }
                                                                    return (
                                                                        <Chip
                                                                            key={conn.connectorId}
                                                                            label={`#${conn.connectorId} ${conn.status}`}
                                                                            size="small"
                                                                            sx={{ fontSize: 10, fontWeight: 600, backgroundColor: s.bg, color: s.color, height: 22 }}
                                                                        />
                                                                    );
                                                                })}
                                                            </Box>
                                                        ) : (
                                                            <Typography sx={{ color: '#cbd5e1', fontSize: 12 }}>No data</Typography>
                                                        )}
                                                    </TableCell>
                                                    <TableCell sx={{ color: '#64748b', fontSize: 12, whiteSpace: 'nowrap' }}>
                                                        {charger.lastHeartbeat ? (
                                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                                <TimeIcon sx={{ fontSize: 14, color: '#94a3b8' }} />
                                                                {formatIST(charger.lastHeartbeat)}
                                                            </Box>
                                                        ) : (
                                                            <Typography variant="body2" sx={{ color: '#cbd5e1', fontSize: 13 }}>Never</Typography>
                                                        )}
                                                    </TableCell>
                                                </TableRow>
                                            );
                                        })}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        )}
                    </Box>
                </Fade>
            )}
        </Collapse>
    );
}
