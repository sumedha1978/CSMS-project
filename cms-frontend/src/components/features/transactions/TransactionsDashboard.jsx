import {
  useState,
  useEffect,
  lazy,
  Suspense,
  useMemo,
  useCallback,
  useRef,
} from "react";
import { useLocation } from "react-router-dom";
import { Box, Typography, CircularProgress, Pagination } from "@mui/material";
import RefreshIcon from "@mui/icons-material/Refresh";
import TransactionIcon from "@mui/icons-material/Receipt";
import DownloadIcon from "@mui/icons-material/FileDownload";
import toast from "react-hot-toast";

import transactionService from "../../../services/transactions/transactionService";
import { useGlobalWebSocket } from "../../../contexts/WebSocketContext";
import { useSiteContext } from "../../../contexts/SiteContext";
import { handleApiError } from "../../../utils/errorHandler";
import { parseIST } from "../../../utils/dateUtils";
import { downloadCsvBlob } from "../../../utils/downloadCsv";
import { shouldApplyLiveWS } from "../../../utils/rangeUtils";
import { calculateTransactionStats, parseUTC } from "./transactionUtils";

import TransactionStatsCards from "./TransactionStatsCards";
import TransactionAnalyticsCharts from "./TransactionAnalyticsCharts";
import TransactionFilters from "./TransactionFilters";
import TransactionTable from "./TransactionTable";
import DateRangeFilter from "../../common/DateRangeFilter";

// Lazy-load MeterValuesDialog
const MeterValuesDialog = lazy(() => import("./MeterValuesDialog"));

export default function TransactionsDashboard() {
  const location = useLocation();

  // State
  const [paginatedTransactions, setPaginatedTransactions] = useState([]);
  const [kpiData, setKpiData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Site Context
  const { selectedSiteId } = useSiteContext();

  // Inject Live WebSocket State
  const { recentTransactions, wsTransactionKPI, wsSiteTransactionKPI, triggerRestSync } = useGlobalWebSocket();
  const [timeRange, setTimeRange] = useState("today");

  const [filters, setFilters] = useState({
    keyword: location.state?.searchTerm || "",
    state: "all",
    sortBy: "newest",
  });
  const getTodayDateString = () => {
    const d = new Date();
    return d.toISOString().split("T")[0];
  };

  const [kpiStartDate, setKpiStartDate] = useState(getTodayDateString());
  const [kpiEndDate, setKpiEndDate] = useState(getTodayDateString());
  // Dialog state
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  // Export state
  const [exporting, setExporting] = useState(false);

  // Pagination
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalTransactions, setTotalTransactions] = useState(0);
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(
    filters.keyword,
  );
  const itemsPerPage = 12;

  // Search Debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      if (debouncedSearchTerm !== filters.keyword) {
        setDebouncedSearchTerm(filters.keyword);
        setPage(1);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [filters.keyword, debouncedSearchTerm]);

  const fetchPaginatedTransactions = useCallback(
    async (showToast = false, searchOverride = null) => {
      const searchTerm =
        searchOverride !== null ? searchOverride : debouncedSearchTerm;

      if (!paginatedTransactions.length)
        setLoading(true);
      try {
        const payload = {
          page: page - 1,
          size: itemsPerPage,
        };

        if (searchTerm) payload.keyword = searchTerm;
        if (filters.state && filters.state !== "all")
          payload.state = filters.state;

        if (kpiStartDate) payload.startTimeFrom = `${kpiStartDate}T00:00:00`;
        if (kpiEndDate) payload.startTimeTo = `${kpiEndDate}T23:59:59`;

        if (filters.sortBy === "newest") {
          payload.sortBy = "startTime";
          payload.sortDirection = "DESC";
        } else if (filters.sortBy === "oldest") {
          payload.sortBy = "startTime";
          payload.sortDirection = "ASC";
        } else if (filters.sortBy === "energy-high" || filters.sortBy === "highest_energy") {
          payload.sortBy = "totalEnergy";
          payload.sortDirection = "DESC";
        } else if (filters.sortBy === "energy-low") {
          payload.sortBy = "totalEnergy";
          payload.sortDirection = "ASC";
        }

        const searchResponse =
          await transactionService.searchTransactions(payload);
        const transactionsData =
          searchResponse?.content ??
          (Array.isArray(searchResponse)
            ? searchResponse
            : (searchResponse?.data ?? []));

        setTotalPages(searchResponse?.totalPages || 1);
        setTotalTransactions(
          searchResponse?.totalElements || transactionsData.length,
        );

        const enrichedPaginated = (
          Array.isArray(transactionsData) ? transactionsData : []
        ).map((transaction) => ({
          ...transaction,
          _parsedStartTime: transaction.startTime
            ? parseUTC(transaction.startTime)
            : null,
          _parsedEndTime: transaction.endTime
            ? parseUTC(transaction.endTime)
            : null,
        }));

        setPaginatedTransactions(enrichedPaginated);

        if (showToast) {
          toast.success(
            searchTerm ? "Search results updated" : "Transactions refreshed",
          );
        }
      } catch (error) {
        handleApiError(error, "Failed to fetch transactions");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [
      filters.state,
      filters.sortBy,
      kpiStartDate,
      kpiEndDate,
      page,
      debouncedSearchTerm,
    ],
  );

  const fetchKpiData = useCallback(async () => {
    try {
      const options = {};
      if (kpiStartDate || kpiEndDate) {
        if (kpiStartDate) options.startDate = kpiStartDate;
        if (kpiEndDate) options.endDate = kpiEndDate;
      } else {
        options.days = 0;
      }

      const data = await transactionService.getTransactionKPI(options);
      if (data) {
        setKpiData(data);
      }
    } catch (err) {
      console.error("Failed to fetch transaction KPI data", err);
    }
  }, [selectedSiteId, kpiStartDate, kpiEndDate]);

  useEffect(() => {
    fetchKpiData();
  }, [fetchKpiData]);

  useEffect(() => {
    const initialSearch = location.state?.searchTerm;
    if (initialSearch) {
      setFilters((prev) => ({ ...prev, keyword: initialSearch }));
      window.history.replaceState({}, document.title);
    }
  }, [location.state?.searchTerm]);

  useEffect(() => {
    fetchPaginatedTransactions();
  }, [
    page,
    filters.state,
    filters.sortBy,
    kpiStartDate,
    kpiEndDate,
    debouncedSearchTerm,
    selectedSiteId,
    fetchPaginatedTransactions,
  ]);

  const livePaginatedTransactions = useMemo(() => {
    let combined = [...paginatedTransactions];

    if (
      recentTransactions &&
      recentTransactions.length > 0 &&
      page === 1 &&
      !filters.keyword
    ) {
      const startMs = kpiStartDate
        ? new Date(`${kpiStartDate}T00:00:00`).getTime()
        : 0;
      const endMs = kpiEndDate
        ? new Date(`${kpiEndDate}T23:59:59`).getTime()
        : Infinity;

      const validRecentTransactions = recentTransactions.filter((txn) => {
        if (!txn.startTime) return false;
        const txnTime = new Date(txn.startTime).getTime();
        return txnTime >= startMs && txnTime <= endMs;
      });

      combined = [...validRecentTransactions, ...combined];
    }

    const unique = [];
    const seen = new Set();
    for (const txn of combined) {
      const key = txn.transactionId || txn.id;
      if (!seen.has(key)) {
        seen.add(key);
        unique.push(txn);
      }
    }

    return unique.slice(0, itemsPerPage);
  }, [
    paginatedTransactions,
    recentTransactions,
    page,
    filters.keyword,
    kpiStartDate,
    kpiEndDate,
  ]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchKpiData();
    fetchPaginatedTransactions(true);
  };

  const handleViewDetails = (transaction) => {
    setSelectedTransaction(transaction);
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setSelectedTransaction(null);
  };

  const handleFilterChange = (newFilters) => {
    if (
      filters.state !== newFilters.state ||
      filters.sortBy !== newFilters.sortBy
    ) {
      setPage(1);
    }
    setFilters(newFilters);
  };

  const handleDateChange = (start, end) => {
    setKpiStartDate(start);
    setKpiEndDate(end);
    setPage(1); // Reset page on date change
  };

  const liveAllTransactions = useMemo(() => {
    if (!recentTransactions || recentTransactions.length === 0) {
      return paginatedTransactions;
    }

    const allTxnMap = new Map();

    paginatedTransactions.forEach((txn) => {
      const key = txn.transactionId || txn.id;
      allTxnMap.set(key, txn);
    });

    recentTransactions.forEach((txn) => {
      const key = txn.transactionId || txn.id;
      const enrichedTxn = {
        ...txn,
        _parsedStartTime: txn.startTime ? parseUTC(txn.startTime) : null,
        _parsedEndTime: txn.endTime ? parseUTC(txn.endTime) : null,
      };
      allTxnMap.set(key, enrichedTxn);
    });

    return Array.from(allTxnMap.values());
  }, [paginatedTransactions, recentTransactions]);

  const filteredAllTransactions = useMemo(() => {
    if (!kpiStartDate && !kpiEndDate) return liveAllTransactions;

    const start = kpiStartDate
      ? new Date(`${kpiStartDate}T00:00:00`).getTime()
      : 0;
    const end = kpiEndDate
      ? new Date(`${kpiEndDate}T23:59:59`).getTime()
      : Infinity;

    return liveAllTransactions.filter((transaction) => {
      if (!transaction._parsedStartTime) return false;
      const txnTime = transaction._parsedStartTime.getTime();
      return txnTime >= start && txnTime <= end;
    });
  }, [liveAllTransactions, kpiStartDate, kpiEndDate]);

  const stats = useMemo(() => {
    const computed = calculateTransactionStats(filteredAllTransactions);
    const isLiveMode = shouldApplyLiveWS(timeRange);
    const effectiveWsTxnKpi = (selectedSiteId && wsSiteTransactionKPI?.[selectedSiteId])
      ? wsSiteTransactionKPI[selectedSiteId]
      : wsTransactionKPI;

    if (isLiveMode) {
      return {
        total: effectiveWsTxnKpi?.totalTransactions ?? kpiData?.totalTransactions ?? kpiData?.total ?? kpiData?.totalCount ?? computed.total,
        completed: effectiveWsTxnKpi?.completedTransactions ?? kpiData?.completedTransactions ?? kpiData?.completed ?? kpiData?.completedCount ?? computed.completed,
        active: effectiveWsTxnKpi?.activeTransactions ?? kpiData?.activeTransactions ?? kpiData?.active ?? kpiData?.activeCount ?? computed.active,
        totalEnergy: effectiveWsTxnKpi?.totalEnergyConsumption ?? kpiData?.totalEnergyConsumption ?? kpiData?.totalEnergy ?? kpiData?.energyConsumedKwh ?? computed.totalEnergy,
        avgDuration: effectiveWsTxnKpi?.averageDurationMinutes ?? kpiData?.averageDurationMinutes ?? kpiData?.avgDuration ?? kpiData?.averageDuration ?? computed.avgDuration,
        ...kpiData,
      };
    }

    return {
      total:
        kpiData?.totalTransactions ??
        kpiData?.total ??
        kpiData?.totalCount ??
        computed.total,
      completed:
        kpiData?.completedTransactions ??
        kpiData?.completed ??
        kpiData?.completedCount ??
        computed.completed,
      active:
        kpiData?.activeTransactions ??
        kpiData?.active ??
        kpiData?.activeCount ??
        computed.active,
      totalEnergy:
        kpiData?.totalEnergyConsumption ??
        kpiData?.totalEnergy ??
        kpiData?.energyConsumedKwh ??
        computed.totalEnergy,
      avgDuration:
        kpiData?.averageDurationMinutes ??
        kpiData?.avgDuration ??
        kpiData?.averageDuration ??
        computed.avgDuration,
      ...kpiData,
    };
  }, [filteredAllTransactions, kpiData, wsTransactionKPI, wsSiteTransactionKPI, selectedSiteId, timeRange]);

  const handleExportTransactions = async () => {
    if (exporting) return;
    setExporting(true);

    try {
      const payload = {};

      if (filters.keyword) payload.keyword = filters.keyword;
      if (filters.state && filters.state !== "all") {
        payload.state = filters.state;
      }

      if (kpiStartDate) {
        const start = parseIST(`${kpiStartDate}T00:00:00+05:30`);
        if (start) payload.startTimeFrom = start.toISOString();
      }
      if (kpiEndDate) {
        const end = parseIST(`${kpiEndDate}T23:59:59+05:30`);
        if (end) payload.startTimeTo = end.toISOString();
      }

      if (filters.sortBy === "newest") {
        payload.sortBy = "startTime";
        payload.sortDirection = "DESC";
      } else if (filters.sortBy === "oldest") {
        payload.sortBy = "startTime";
        payload.sortDirection = "ASC";
      } else if (filters.sortBy === "energy-high" || filters.sortBy === "highest_energy") {
        payload.sortBy = "totalEnergy";
        payload.sortDirection = "DESC";
      } else if (filters.sortBy === "energy-low") {
        payload.sortBy = "totalEnergy";
        payload.sortDirection = "ASC";
      }

      const blob = await transactionService.exportTransactions(payload);
      downloadCsvBlob(
        blob,
        `transactions_${kpiStartDate || "all"}_to_${kpiEndDate || "all"}.csv`
      );
      toast.success("Transactions exported successfully");
    } catch (error) {
      handleApiError(error, "Failed to export transactions");
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "60vh",
        }}
      >
        <CircularProgress size={48} />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3, display: "flex", flexDirection: "column", gap: 2 }}>
      {/* Header */}
      <Box
        className="animate-fade-in-down"
        display="flex"
        justifyContent="space-between"
        alignItems="flex-start"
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
            Transactions Dashboard
          </Typography>
          <Typography sx={{ color: "#64748b", fontSize: "0.875rem", mt: 0.3 }}>
            Monitor charging sessions, energy consumption, and billing analytics
          </Typography>
        </Box>

        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          {/* Replaced massive MUI Popover with reusable DateRangeFilter */}
          <DateRangeFilter
            startDate={kpiStartDate}
            endDate={kpiEndDate}
            onDateChange={handleDateChange}
          />

          {/* Refresh Button */}
          <Box
            onClick={handleRefresh}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              px: 2,
              py: 0.8,
              height: 38,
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

      <TransactionStatsCards stats={stats} />

      <TransactionAnalyticsCharts
        transactions={filteredAllTransactions}
        startDate={kpiStartDate}
        endDate={kpiEndDate}
        kpiData={kpiData}
      />

      <Box className="animate-fade-in-up stagger-3">
        <Box
          display="flex"
          alignItems="center"
          justifyContent="space-between"
          mb={1}
          flexWrap="wrap"
          gap={1}
        >
          <Box display="flex" alignItems="center" gap={1}>
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: 2,
                background: "linear-gradient(135deg, #e0e7ff 0%, #c7d2fe 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <TransactionIcon sx={{ color: "#6366f1", fontSize: 20 }} />
            </Box>
            <Box>
              <Typography variant="h6" fontWeight={700} color="#0f172a">
                All Transactions
              </Typography>
              <Typography variant="caption" color="#64748b">
                {totalTransactions} transactions found
              </Typography>
            </Box>
          </Box>

          <TransactionFilters
            filters={filters}
            onFilterChange={handleFilterChange}
          />

          <Box
            onClick={handleExportTransactions}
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
        </Box>

        <TransactionTable
          transactions={livePaginatedTransactions}
          loading={loading}
          filters={filters}
          onFilterChange={handleFilterChange}
          page={page - 1}
          rowsPerPage={itemsPerPage}
          totalElements={totalTransactions}
          onPageChange={(newPage) => setPage(newPage + 1)}
          onRowsPerPageChange={() => {}}
          onViewDetails={handleViewDetails}
          onExport={handleExportTransactions}
          onRemoteStop={(transaction) => {
            console.log(transaction);
          }}
        />

        {totalPages > 1 && (
          <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
            <Pagination
              count={totalPages}
              page={page}
              onChange={(event, value) => setPage(value)}
              color="primary"
              showFirstButton
              showLastButton
            />
          </Box>
        )}
      </Box>

      <Suspense fallback={null}>
        <MeterValuesDialog
          open={dialogOpen}
          onClose={handleCloseDialog}
          transaction={selectedTransaction}
          customerName={
            selectedTransaction
              ? selectedTransaction.customerName ||
                customersMap[selectedTransaction.customerId] ||
                selectedTransaction.userId ||
                `#${selectedTransaction.customerId || "?"}`
              : undefined
          }
          onRefresh={handleRefresh}
        />
      </Suspense>
    </Box>
  );
}
