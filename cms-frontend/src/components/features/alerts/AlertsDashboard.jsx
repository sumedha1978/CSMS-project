import React, { useState, useEffect, useCallback} from 'react';
import { Box, Button, Typography } from '@mui/material';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';


import { siteService } from '../../../services';
import alertService from '../../../services/alerts/alertService';
import { handleApiError } from '../../../utils/errorHandler';
import RefreshIcon from '@mui/icons-material/Refresh';
import AlertStatsCards from './AlertStatsCards';
import ResolveAlertDialog from './ResolveAlertDialog';
import AlertSiteSection from './AlertSiteSection'; 
import { useGlobalWebSocket } from '../../../contexts/WebSocketContext'; 

export default function AlertsDashboard() {
    const [loading, setLoading] = useState(true);
    const [apiStats, setApiStats] = useState(null);
    const [sites, setSites] = useState([]); 

    const [resolveDialog, setResolveDialog] = useState({ open: false, alert: null, siteId: null });
    const [resolveReason, setResolveReason] = useState('');
    const [resolving, setResolving] = useState(false);
    const [resolvedAlertSignal, setResolvedAlertSignal] = useState(null);

    const { triggerRestSync, wsAlertSummary } = useGlobalWebSocket();

    const mergedStats = React.useMemo(() => {
        if (!wsAlertSummary || Object.keys(wsAlertSummary).length === 0) return apiStats;
        let critical = 0;
        let warning = 0;
        let resolved = 0;

        Object.values(wsAlertSummary).forEach(site => {
            if (typeof site === 'object' && site !== null) {
                critical += site.criticalCount ?? site.criticalAlerts ?? site.critical ?? 0;
                warning += site.warningCount ?? site.warningAlerts ?? site.warning ?? 0;
                resolved += site.resolvedCount ?? site.resolved ?? 0;
            }
        });

        return {
            ...apiStats,
            critical,
            warning,
            resolved,
            uniqueChargers: apiStats?.uniqueChargers ?? 0,
        };
    }, [apiStats, wsAlertSummary]);

    const fetchDashboardData = useCallback(async () => {
        setLoading(true);
        try {
            const companyAlertData = await alertService.getCompanyAlertsStats();
            const statsPayload = companyAlertData?.data;
            if (statsPayload) {
                setApiStats({
                    critical: statsPayload.criticalCount ?? 0,
                    warning: statsPayload.warningCount ?? 0,
                    resolved: statsPayload.resolvedCount ?? 0,
                    uniqueChargers: statsPayload.totalAffectedChargersCount ?? 0,
                });
            }
            const companySiteDetails = await siteService.getAllSites();
            const sitesArray = Array.isArray(companySiteDetails)
                ? companySiteDetails
                : (companySiteDetails?.content ?? companySiteDetails?.data ?? []);
            setSites(sitesArray);
        } catch (error) {
            handleApiError(error, 'Failed to load alerts');
        } finally {
            setLoading(false);
        }
    }, []);

    // Event-driven REST sync on alerts raised/resolved
    useEffect(() => {
        if (triggerRestSync > 0) {
            fetchDashboardData();
        }
    }, [triggerRestSync, fetchDashboardData]);

    useEffect(() => {
        fetchDashboardData();
    }, [fetchDashboardData]);

    const handleResolveConfirm = async () => {
        if (!resolveReason.trim()) {
            toast.error('Please enter a reason');
            return;
        }

        setResolving(true);
        const alertBeingResolved = resolveDialog.alert;

        try {
            await alertService.resolveAlert(alertBeingResolved.id, resolveReason, resolveDialog.siteId);
            toast.success('Alert resolved successfully');
            
            setApiStats(prev => {
                if (!prev) return prev;
                return {
                    ...prev,
                    critical: alertBeingResolved.severity === 'CRITICAL' ? Math.max(0, prev.critical - 1) : prev.critical,
                    warning: alertBeingResolved.severity === 'WARNING' ? Math.max(0, prev.warning - 1) : prev.warning,
                    resolved: prev.resolved + 1
                };
            });

            setResolvedAlertSignal({ ...alertBeingResolved, _timestamp: Date.now() });
            setResolveDialog({ open: false, alert: null, siteId: null });
            
        } catch (error) {
            handleApiError(error, 'Failed to resolve alert');
        } finally {
            setResolving(false);
        }
    };

    const handleResolve = (alert, siteId) => {
        setResolveReason('');
        setResolveDialog({ open: true, alert, siteId });
    };

    return (
       <Box sx={{ p: 2, display: "flex", flexDirection: "column", gap: 2 }}>
      {/* Header */}
      <Box
        className="animate-fade-in-down"
        display="flex"
        justifyContent="space-between"
        alignItems="center"
      >
        <Box>
          <Typography
            variant="h4"
            sx={{
              fontWeight: 800,
              color: "#0f172a",
              letterSpacing: "-0.02em",
              lineHeight: 1.2,
            }}
          >
            Alerts
          </Typography>
          <Typography sx={{ color: "#64748b", fontSize: "0.875rem", mt: 0.3 }}>
            Real-time alerts from chargers, customers, connectors, and transaction
          </Typography>
        </Box>
       
      </Box>

      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 1.5,
        }}
      >
            <AlertStatsCards stats={mergedStats || { critical: 0, warning: 0, resolved: 0, uniqueChargers: 0 }} loading={loading} />
            <AlertSiteSection
                sites={sites}
                loading={loading}
                onResolve={handleResolve}
                resolvedAlertSignal={resolvedAlertSignal} 
            />
            <ResolveAlertDialog
                open={resolveDialog.open}
                alert={resolveDialog.alert}
                reason={resolveReason}
                onReasonChange={setResolveReason}
                resolving={resolving}
                onConfirm={handleResolveConfirm}
                onClose={() => setResolveDialog({ open: false, alert: null, siteId: null })}
            />
        </Box>
    </Box>
    );
}