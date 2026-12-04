import React from 'react';
import {
    Box,
    Typography,
    TableRow,
    TableCell,
    IconButton,
    Chip,
    Collapse,
} from '@mui/material';
import ExpandIcon from '@mui/icons-material/ExpandMore';
import CollapseIcon from '@mui/icons-material/ExpandLess';
import {
    directionConfig,
    getMessageTypeStyle,
    formatLogTimestamp,
    formatPayload,
    extractRequestTimestamp,
} from './ocppLogConstants';

/**
 * Renders a single OCPP log row with expandable request/response payloads
 * and an expandable meter values detail panel.
 */
const OcppLogRow = React.memo(function OcppLogRow({
    log,
    isReqPayloadOpen,
    isResPayloadOpen,
    onTogglePayload,
}) {
    const msgStyle = getMessageTypeStyle(log.messageType);
    const dirConfig = directionConfig[log.direction] || {
        label: log.direction || '—',
        bgColor: '#f1f5f9', color: '#475569',
    };

    return (
        <>
            <TableRow
                key={log.id}
                sx={{
                    '&:hover': { backgroundColor: '#f8fafc' },
                    transition: 'background-color 0.15s ease',
                }}
            >
                {/* Spacer cell */}
                <TableCell sx={{ py: 1.5, width: 40 }} />

                {/* Message Type */}
                <TableCell sx={{ py: 1.5 }}>
                    <Box sx={{ display: 'inline-block', px: 1.5, py: 0.5, borderRadius: '4px', fontSize: 11, fontWeight: 600, color: msgStyle.color, backgroundColor: msgStyle.bg, border: `1px solid ${msgStyle.bg}`, letterSpacing: '0.01em' }}>
                        {log.messageType}
                    </Box>
                </TableCell>

                {/* Direction */}
                <TableCell sx={{ py: 1.5 }}>
                    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, px: 1, py: 0.25, borderRadius: '4px', fontSize: 11, fontWeight: 600, backgroundColor: dirConfig.bgColor, color: dirConfig.color }}>
                        {dirConfig.icon}
                        {dirConfig.label}
                    </Box>
                </TableCell>

                {/* Request Payload */}
                <TableCell sx={{ py: 1.5 }}>
                    {log.requestPayload ? (
                        <Box
                            sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.4, cursor: 'pointer' }}
                            onClick={() => onTogglePayload(log.id, 'req')}
                        >
                            <Typography
                                component="span" variant="body2"
                                sx={{
                                    color: isReqPayloadOpen ? '#2563eb' : '#3b82f6',
                                    fontWeight: 600, fontSize: 12,
                                    textDecoration: 'underline', textDecorationStyle: 'dotted',
                                }}
                            >
                                Request Payload
                            </Typography>
                            {isReqPayloadOpen
                                ? <CollapseIcon sx={{ fontSize: 14, color: '#2563eb' }} />
                                : <ExpandIcon sx={{ fontSize: 14, color: '#3b82f6' }} />}
                        </Box>
                    ) : (
                        <Typography variant="body2" color="#cbd5e1" fontSize={12}>—</Typography>
                    )}
                </TableCell>

                {/* Request Timestamp */}
                <TableCell sx={{ color: '#64748b', fontSize: 13, whiteSpace: 'nowrap', py: 1.5 }}>
                    {extractRequestTimestamp(log.requestPayload)
                        ? formatLogTimestamp(extractRequestTimestamp(log.requestPayload))
                        : formatLogTimestamp(log.createdAt)}
                </TableCell>

                {/* Response Payload */}
                <TableCell sx={{ py: 1.5 }}>
                    {(log.responsePayload || log.messageType === 'MeterValues') ? (
                        <Box
                            sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.4, cursor: 'pointer' }}
                            onClick={() => onTogglePayload(log.id, 'res')}
                        >
                            {(() => {
                                // Check if this is an OCPP CALLERROR (Code 4)
                                let isError = false;
                                try {
                                    if (log.responsePayload) {
                                        const parsed = JSON.parse(log.responsePayload);
                                        if (Array.isArray(parsed) && parsed[0] === 4) isError = true;
                                    }
                                } catch {
                                    if (log.responsePayload?.trim().startsWith('[4,')) isError = true;
                                }

                                const color = isError ? '#ef4444' : (isResPayloadOpen ? '#7c3aed' : '#8b5cf6');
                                return (
                                    <Typography
                                        component="span" variant="body2"
                                        sx={{
                                            color: color,
                                            fontWeight: 600, fontSize: 12,
                                            textDecoration: 'underline', textDecorationStyle: 'dotted',
                                        }}
                                    >
                                        Response Payload
                                    </Typography>
                                );
                            })()}
                            {isResPayloadOpen
                                ? <CollapseIcon sx={{ fontSize: 14, color: '#7c3aed' }} />
                                : <ExpandIcon sx={{ fontSize: 14, color: '#8b5cf6' }} />}
                        </Box>
                    ) : (
                        <Typography variant="body2" color="#cbd5e1" fontSize={12}>—</Typography>
                    )}
                </TableCell>

                {/* Response Timestamp */}
                <TableCell sx={{ color: '#64748b', fontSize: 13, whiteSpace: 'nowrap', py: 1.5 }}>
                    {formatLogTimestamp(log.createdAt)}
                </TableCell>
            </TableRow>

            {/* ─── Request Payload Inline Row ─── */}
            {log.requestPayload && (
                <TableRow key={`${log.id}-req-payload`}>
                    <TableCell colSpan={7} sx={{ p: 0, border: isReqPayloadOpen ? undefined : 'none' }}>
                        <Collapse in={isReqPayloadOpen} timeout="auto" unmountOnExit>
                            <Box sx={{ mx: 3, my: 1.5, p: 2, borderRadius: 2, backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', boxShadow: 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.02)' }}>
                                <Typography variant="caption" sx={{ color: '#334155', fontWeight: 700, fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.08em', mb: 1, display: 'block' }}>
                                    Request Payload
                                </Typography>
                                <Box component="pre" sx={{
                                    backgroundColor: '#0f172a', color: '#e2e8f0',
                                    p: 2, borderRadius: 2, overflow: 'auto', maxHeight: 300,
                                    fontSize: 12, fontFamily: '"Fira Code", "JetBrains Mono", monospace',
                                    lineHeight: 1.6, m: 0,
                                    '&::-webkit-scrollbar': { width: 6 },
                                    '&::-webkit-scrollbar-thumb': { backgroundColor: '#475569', borderRadius: 3 },
                                }}>
                                    {formatPayload(log.requestPayload)}
                                </Box>
                            </Box>
                        </Collapse>
                    </TableCell>
                </TableRow>
            )}

            {/* ─── Response Payload Inline Row ─── */}
            {(log.responsePayload || log.messageType === 'MeterValues') && (
                <TableRow key={`${log.id}-res-payload`}>
                    <TableCell colSpan={7} sx={{ p: 0, border: isResPayloadOpen ? undefined : 'none' }}>
                        <Collapse in={isResPayloadOpen} timeout="auto" unmountOnExit>
                            <Box sx={{ mx: 3, my: 1.5, p: 2, borderRadius: 2, backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', boxShadow: 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.02)' }}>
                                <Typography variant="caption" sx={{ color: '#334155', fontWeight: 700, fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.08em', mb: 1, display: 'block' }}>
                                    Response Payload
                                </Typography>
                                <Box component="pre" sx={{
                                    backgroundColor: '#0f172a', color: '#e2e8f0',
                                    p: 2, borderRadius: 2, overflow: 'auto', maxHeight: 300,
                                    fontSize: 12, fontFamily: '"Fira Code", "JetBrains Mono", monospace',
                                    lineHeight: 1.6, m: 0,
                                    '&::-webkit-scrollbar': { width: 6 },
                                    '&::-webkit-scrollbar-thumb': { backgroundColor: '#475569', borderRadius: 3 },
                                }}>
                                    {formatPayload(log.responsePayload || '{}')}
                                </Box>
                            </Box>
                        </Collapse>
                    </TableCell>
                </TableRow>
            )}

        </>
    );
});

export default OcppLogRow;
