import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { Box, Typography, CircularProgress } from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import DownloadIcon from '@mui/icons-material/Download';
import toast from 'react-hot-toast';
import transactionService from '../../../services/transactions/transactionService';
import { handleApiError } from '../../../utils/errorHandler';
import { buildDailyRevenue, exportBillingCSV } from './billingUtils';
import { TIME_RANGES, getTimeRangeStart, parseUTC } from '../transactions/transactionUtils';
import BillingStatsCards from './BillingStatsCards';
import RevenueTrendChart from './RevenueTrendChart';
import BillingFilters from './BillingFilters';
import BillingTable from './BillingTable';
import { useSiteContext } from '../../../contexts/SiteContext';
import { useGlobalWebSocket } from '../../../contexts/WebSocketContext';

const PER_PAGE = 12;

/** Billing & Revenue page */
export default function Billing() {
  // State
  const [allBills, setAllBills] = useState([]); // KPIs/chart dataset
  const [paginatedBills, setPaginatedBills] = useState([]); // paginated dataset
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [timeRange, setTimeRange] = useState("today");

  // Site Context
  const { selectedSiteId } = useSiteContext();
  const { triggerRestSync } = useGlobalWebSocket();

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [orderBy, setOrderBy] = useState("billedAt");
  const [order, setOrder] = useState("desc");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);

  // Date range filter
  const [filterStartDate, setFilterStartDate] = useState("");
  const [filterEndDate, setFilterEndDate] = useState("");
  const [appliedDateRange, setAppliedDateRange] = useState({
    startDate: "",
    endDate: "",
  });

  // Status filter
  const [statusFilter, setStatusFilter] = useState("all");

  // Export state
  const [exporting, setExporting] = useState(false);

  // Search debounce
  useEffect(() => {
    const timer = setTimeout(() => {
            if (debouncedSearch !== search) {
                setDebouncedSearch(search);
                setPage(1);
            }
        }, 500);
        return () => clearTimeout(timer);
    }, [search, debouncedSearch]);

    // Fetch all bills for KPIs
    const fetchAllBills = useCallback(async () => {
        try {
            const data = await transactionService.getAllBills();
            setAllBills(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error('Failed to fetch all bills for KPIs', error);
        }
    }, [selectedSiteId]);

    // Fetch paginated bills
    const fetchPaginatedBills = useCallback(async (showToast = false) => {
        if (!paginatedBills.length && !allBills.length) setLoading(true);
        try {
            const payload = {
                page: page - 1,  // API is 0-indexed
                size: PER_PAGE,
            };

            // Keyword search
            if (debouncedSearch) payload.keyword = debouncedSearch;

            // Status filter
            if (statusFilter && statusFilter !== 'all') payload.status = statusFilter;

            // Date range
            if (appliedDateRange.startDate) {
                payload.startDate = appliedDateRange.startDate + 'T00:00:00';
                payload.dateRangeValid = true;
            }
            if (appliedDateRange.endDate) {
                payload.endDate = appliedDateRange.endDate + 'T23:59:59';
                payload.dateRangeValid = true;
            }

            // Sorting
            if (orderBy) {
                payload.sortBy = orderBy;
                payload.sortDirection = order === 'asc' ? 'ASC' : 'DESC';
            }

            const searchResponse = await transactionService.searchBilling(payload);
            const content = searchResponse?.content ?? [];

            setPaginatedBills(Array.isArray(content) ? content : []);
            setTotalPages(searchResponse?.totalPages || 1);
            setTotalElements(searchResponse?.totalElements || content.length);

            if (showToast) toast.success('Billing data refreshed');
        } catch (error) {
            handleApiError(error, 'Failed to fetch billing data');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [page, debouncedSearch, statusFilter, appliedDateRange, orderBy, order, selectedSiteId]);

    // Event-driven REST sync on billing updates (e.g. transaction stopped / updated)
    const syncDebounceRef = useRef(null);
    useEffect(() => {
        if (triggerRestSync > 0) {
            clearTimeout(syncDebounceRef.current);
            syncDebounceRef.current = setTimeout(() => {
                fetchAllBills();
                fetchPaginatedBills();
            }, 5000);
        }
        return () => clearTimeout(syncDebounceRef.current);
    }, [triggerRestSync, fetchAllBills, fetchPaginatedBills]);

    // Fetch all bills for KPIs & Charts whenever selectedSiteId changes
    useEffect(() => {
        fetchAllBills();
    }, [selectedSiteId, fetchAllBills]);

    // Fetch paginated bills whenever filters, page, or selectedSiteId changes
    useEffect(() => {
        fetchPaginatedBills();
    }, [page, debouncedSearch, statusFilter, appliedDateRange, orderBy, order, selectedSiteId, fetchPaginatedBills]);

    const handleRefresh = () => {
        setRefreshing(true);
        fetchAllBills();
        fetchPaginatedBills(true);
    };

    const handleSort = (prop) => {
        const isAsc = orderBy === prop && order === 'asc';
        setOrder(isAsc ? 'desc' : 'asc');
        setOrderBy(prop);
        setPage(1);
    };

    const handleApplyFilter = () => {
        setAppliedDateRange({ startDate: filterStartDate, endDate: filterEndDate });
        setPage(1);
    };

  // Filter allBills by timeRange for KPIs and charts only
  const filteredAllBills = useMemo(() => {
    const start = getTimeRangeStart(timeRange);
    if (!start) return allBills;
    const startTime = start.getTime();
    return allBills.filter((bill) => {
      const billDate = parseUTC(bill.billedAt || bill.createdAt);
      const billTime = billDate ? billDate.getTime() : 0;
      return billTime >= startTime;
    });
  }, [allBills, timeRange]);

  // Stats calculations (use filteredAllBills)
  const stats = useMemo(() => {
    const totalRevenue = filteredAllBills.reduce(
      (s, b) => s + Number(b.totalAmount || 0),
      0,
    );
    const totalEnergy = filteredAllBills.reduce(
      (s, b) => s + Number(b.energyKwh || 0),
      0,
    );
    const avgPerSession =
      filteredAllBills.length > 0 ? totalRevenue / filteredAllBills.length : 0;
    const customerRevenue = {};
    filteredAllBills.forEach((b) => {
      if (b.customerId)
        customerRevenue[b.customerId] =
          (customerRevenue[b.customerId] || 0) + Number(b.totalAmount || 0);
    });
    const topCustomer =
      Object.entries(customerRevenue).sort((a, b) => b[1] - a[1])[0] || null;
    return {
      totalRevenue,
      totalEnergy,
      avgPerSession,
      invoiceCount: filteredAllBills.length,
      topCustomer,
    };
  }, [filteredAllBills]);

  const dailyRevenue = useMemo(() => {
    let days = 30;
    if (timeRange === "today") days = 1;
    else if (timeRange === "7d") days = 7;
    else if (timeRange === "15d") days = 15;

    return buildDailyRevenue(filteredAllBills, days);
  }, [filteredAllBills, timeRange]);

  // Build customerMap
  const customerMap = useMemo(() => {
    const cMap = {};
    paginatedBills.forEach((b) => {
      if (b.customerId && b.customerName) {
        cMap[b.customerId] = b.customerName;
      }
    });
    // Also add from allBills for stats display
    allBills.forEach((b) => {
      if (b.customerId && b.customerName && !cMap[b.customerId]) {
        cMap[b.customerId] = b.customerName;
      }
    });
    return cMap;
  }, [paginatedBills, allBills]);

  // CSV Export
  const handleExport = async () => {
    if (exporting) return;
    setExporting(true);

    try {
      const payload = {
        sortBy: "billedAt",
        sortDirection: "DESC",
      };

      // API ignores 'keyword' filter
      if (statusFilter && statusFilter !== "all") payload.status = statusFilter;
      if (appliedDateRange.startDate) {
        payload.startDate = appliedDateRange.startDate + "T00:00:00+05:30";
        payload.dateRangeValid = true;
      }
      if (appliedDateRange.endDate) {
        payload.endDate = appliedDateRange.endDate + "T23:59:59+05:30";
        payload.dateRangeValid = true;
      }

      const blob = await transactionService.exportBilling(payload);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `billing_export_${appliedDateRange.startDate || "all"}_to_${appliedDateRange.endDate || "all"}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Billing data exported successfully");
    } catch (error) {
      // Client-side CSV fallback
      if (paginatedBills.length === 0) {
        toast.error("No billing data matches the current filter");
      } else {
        exportBillingCSV(
          paginatedBills,
          appliedDateRange.startDate,
          appliedDateRange.endDate,
        );
        toast.success(
          `Exported ${paginatedBills.length} billing records (client-side)`,
        );
      }
    } finally {
      setExporting(false);
    }
  };

  // Render
  return (
    <Box sx={{ p: 3, display: "flex", flexDirection: "column", gap: 2.5 }}>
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
            Billing & Revenue
          </Typography>
          <Typography sx={{ color: "#64748b", fontSize: "0.875rem", mt: 0.3 }}>
            Revenue analytics, invoices, and billing insights
          </Typography>
        </Box>
        <Box display="flex" gap={1.5} alignItems="center" flexWrap="wrap">
          {/* Time Range Pill Selector */}
          <Box
            sx={{
              display: "flex",
              gap: 0.5,
              p: 0.5,
              backgroundColor: "#f1f5f9",
              borderRadius: 2,
            }}
          >
            {TIME_RANGES.map((r) => (
              <Box
                key={r.key}
                onClick={() => setTimeRange(r.key)}
                sx={{
                  px: 1.8,
                  py: 0.5,
                  borderRadius: 1.5,
                  cursor: "pointer",
                  fontSize: "0.78rem",
                  fontWeight: 600,
                  transition: "all 0.2s ease",
                  ...(timeRange === r.key
                    ? {
                        backgroundColor: "#fff",
                        color: "#0f172a",
                        boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                      }
                    : { color: "#64748b", "&:hover": { color: "#0f172a" } }),
                }}
              >
                {r.label}
              </Box>
            ))}
          </Box>
          <Box
            onClick={handleExport}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              px: 2,
              py: 0.8,
              borderRadius: "10px",
              cursor: exporting ? "not-allowed" : "pointer",
              pointerEvents: exporting ? "none" : "auto",
              opacity: exporting ? 0.7 : 1,
              border: "1px solid #e2e8f0",
              backgroundColor: "#fff",
              color: "#64748b",
              transition: "all 0.25s ease",
              "&:hover": {
                borderColor: "#cbd5e1",
                color: "#1e293b",
                backgroundColor: "#f1f5f9",
                transform: "translateY(-1px)",
              },
            }}
          >
            {exporting ? (
              <CircularProgress size={18} color="inherit" />
            ) : (
              <DownloadIcon sx={{ fontSize: 18 }} />
            )}
            <Typography sx={{ fontSize: "0.82rem", fontWeight: 600 }}>
              {exporting ? "Exporting..." : "Export CSV"}
            </Typography>
          </Box>
          <Box
            onClick={handleRefresh}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              px: 2,
              py: 0.8,
              borderRadius: "10px",
              border: "1px solid #e2e8f0",
              backgroundColor: "#fff",
              color: "#64748b",
              cursor: "pointer",
              transition: "all 0.25s ease",
              "&:hover": {
                borderColor: "#cbd5e1",
                color: "#1e293b",
                backgroundColor: "#f1f5f9",
                transform: "translateY(-1px)",
              },
            }}
          >
            <RefreshIcon
              sx={{
                fontSize: 18,
                animation: refreshing ? "rotate 1s linear infinite" : "none",
              }}
            />
            <Typography sx={{ fontSize: "0.82rem", fontWeight: 600 }}>
              Refresh
            </Typography>
          </Box>
        </Box>
      </Box>

      <BillingStatsCards stats={stats} loading={loading} />
      <RevenueTrendChart
        dailyRevenue={dailyRevenue}
        stats={stats}
        customerMap={customerMap}
        loading={loading}
      />
      <BillingFilters
        search={search}
        onSearchChange={(v) => {
          setSearch(v);
        }}
        startDate={filterStartDate}
        onStartDateChange={setFilterStartDate}
        endDate={filterEndDate}
        onEndDateChange={setFilterEndDate}
        onApplyFilter={handleApplyFilter}
        filteredCount={totalElements}
        statusFilter={statusFilter}
        onStatusFilterChange={(v) => {
          setStatusFilter(v);
          setPage(1);
        }}
      />
      <BillingTable
        bills={paginatedBills}
        customerMap={customerMap}
        loading={loading}
        orderBy={orderBy}
        order={order}
        onSort={handleSort}
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
      />
    </Box>
  );
}
