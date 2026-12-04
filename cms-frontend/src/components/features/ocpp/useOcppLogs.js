import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import chargerService from "../../../services/chargers/chargerService";
import { POLL_INTERVAL } from "./ocppLogConstants";
import { useGlobalWebSocket } from "../../../contexts/WebSocketContext";

/**
 * Custom hook that encapsulates all OCPP log fetching, active transaction
 * detection, meter values polling, filtering, and CSV export logic.
 *
 * @param {string} chargerId - The charger to fetch logs for
 * @param {boolean} polling - Whether real-time polling is enabled
 * @returns {Object} All state and handlers needed by the UI
 */
export default function useOcppLogs(chargerId, polling = true) {
  const { recentOcppLogs } = useGlobalWebSocket();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Pagination states
  const [page, setPage] = useState(0);
  const [pageSize] = useState(50);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  // Get initial 24h date range
  const getInitialDates = () => {
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - 1);

    const pad = (n) => n.toString().padStart(2, "0");
    const format = (d) =>
      `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

    return { startStr: format(start), endStr: format(end) };
  };

  const initialDates = useMemo(() => getInitialDates(), []);

  // Filter state
  const [filterMsgTypes, setFilterMsgTypes] = useState([]);
  const [filterChargePoint, setFilterChargePoint] = useState("");
  const getToday = () => {
    return new Date().toISOString().split("T")[0];
  };

  const [startDate, setStartDate] = useState(getToday());
  const [endDate, setEndDate] = useState(getToday());
  const today = getToday();

  const [appliedFilters, setAppliedFilters] = useState({
    msgTypes: [],
    chargePoint: "",
    startDate: today,
    endDate: today,
  });

  const intervalRef = useRef(null);
  const meterIntervalsRef = useRef({});
  const parsedPayloadCacheRef = useRef(new Map());
  const latestTxnsRef = useRef({ active: [], historical: [] });
  const fetchedHistoricalRef = useRef(new Set());

  // ─── Charger Change Reset ────────────────────────────────────────────────
  useEffect(() => {
    // Clear all state and caches when chargerId changes to prevent data bleeding
    fetchedHistoricalRef.current.clear();
    parsedPayloadCacheRef.current.clear();
    latestTxnsRef.current = { active: [], historical: [] };
    setPage(0); // Reset to first page
  }, [chargerId]);

  // ─── Fetch OCPP Logs ─────────────────────────────────────────────────────
  const fetchLogs = useCallback(
    async (showLoader = false, pageIndex = page) => {
      if (!chargerId) return;
      if (showLoader) setLoading(true);
      try {
        const payload = {
          chargerId,
          page: pageIndex,
          size: pageSize,
          sortBy: "timestamp",
          sortDirection: "DESC",
        };

        const getUtcRange = (dateStr, isEnd = false) => {
          const date = new Date(`${dateStr}T00:00:00`);

          if (isEnd) {
            date.setHours(23, 59, 59, 999);
          }

          return date.toISOString();
        };

        if (appliedFilters.startDate) {
          payload.startDate = getUtcRange(appliedFilters.startDate);
        }

        if (appliedFilters.endDate) {
          payload.endDate = getUtcRange(appliedFilters.endDate, true);
        }

        // Backend search endpoint supports a list of messageTypes or messageType (both List<String> in Java DTO)
        if (appliedFilters.msgTypes && appliedFilters.msgTypes.length > 0) {
          const typesList = Array.isArray(appliedFilters.msgTypes)
            ? appliedFilters.msgTypes
            : [appliedFilters.msgTypes];
          payload.messageTypes = typesList;
          payload.messageType = typesList;
        }

        const data = await chargerService.getOcppLogs(payload);
        const logListRaw = Array.isArray(data)
          ? data
          : data?.content || data?.logs || data?.data?.data || [];

        // Normalize timestamps to createdAt and generate a unique id for consistent UI sorting, formatting, and keying
        const logList = logListRaw.map((log, index) => ({
          ...log,
          id:
            log.id ||
            `${log.timestamp || log.createdAt || ""}-${log.messageType || ""}-${index}`,
          createdAt: log.createdAt || log.timestamp,
        }));

        setLogs(logList);

        if (data && !Array.isArray(data)) {
          setTotalPages(data.totalPages || 0);
          setTotalElements(data.totalElements || 0);
        } else {
          setTotalPages(0);
          setTotalElements(logList.length);
        }

        setError(null);
      } catch (err) {
        console.error("Failed to fetch OCPP logs:", err);
        setError("Failed to load OCPP logs");
        setLogs([]);
      } finally {
        setLoading(false);
      }
    },
    [chargerId, page, pageSize, appliedFilters],
  );

  useEffect(() => {
    if (!chargerId) return;
    fetchLogs(true, page);
  }, [fetchLogs, chargerId, page]);

  // Stream live logs from WebSocket in real-time
  useEffect(() => {
    if (!chargerId || recentOcppLogs.length === 0) return;

    const latestLog = recentOcppLogs[0];
    if (
      latestLog &&
      String(latestLog.chargerId || "") === String(chargerId || "")
    ) {
      setLogs((prev) => {
        // Prevent duplicate entries
        if (
          prev.some(
            (l) =>
              l.id === latestLog.id ||
              (l.timestamp === latestLog.timestamp &&
                l.messageType === latestLog.messageType),
          )
        ) {
          return prev;
        }
        // Normalize createdAt property
        const normalizedLog = {
          ...latestLog,
          createdAt: latestLog.createdAt || latestLog.timestamp,
        };
        return [normalizedLog, ...prev].slice(0, pageSize);
      });
      setTotalElements((prev) => prev + 1);
    }
  }, [recentOcppLogs, chargerId, pageSize]);

  // ─── Derive Active and Historical Transactions from Logs ──────────────────
  const transactions = useMemo(() => {
    if (!chargerId || logs.length === 0) return { active: [], historical: [] };

    const stoppedTxnIds = new Set();
    for (const log of logs) {
      if (log.messageType === "StopTransaction") {
        let reqParsed;
        if (parsedPayloadCacheRef.current.has(log.id)) {
          reqParsed = parsedPayloadCacheRef.current.get(log.id);
        } else {
          try {
            reqParsed = JSON.parse(log.requestPayload || "{}");
          } catch {
            reqParsed = {};
          }
          parsedPayloadCacheRef.current.set(log.id, reqParsed);
        }
        if (reqParsed.transactionId != null) {
          stoppedTxnIds.add(reqParsed.transactionId);
        }
      }
    }

    const active = [];
    const historical = [];

    for (const log of logs) {
      if (log.messageType === "StartTransaction") {
        let parsedResult;
        if (parsedPayloadCacheRef.current.has(log.id)) {
          parsedResult = parsedPayloadCacheRef.current.get(log.id);
        } else {
          try {
            const reqParsedRaw = JSON.parse(log.requestPayload || "{}");
            const resParsedRaw = JSON.parse(log.responsePayload || "{}");

            const reqParsed =
              Array.isArray(reqParsedRaw) && reqParsedRaw[0] === 2
                ? reqParsedRaw[3]
                : reqParsedRaw;
            const resParsed =
              Array.isArray(resParsedRaw) && resParsedRaw[0] === 3
                ? resParsedRaw[2]
                : resParsedRaw;

            parsedResult = {
              connectorId: reqParsed?.connectorId,
              transactionId: resParsed?.transactionId,
            };
          } catch (e) {
            parsedResult = { connectorId: null, transactionId: null };
          }
          parsedPayloadCacheRef.current.set(log.id, parsedResult);
        }

        const { connectorId, transactionId } = parsedResult;
        if (connectorId != null && transactionId != null) {
          const txn = { chargerId, connectorId, transactionId };
          if (stoppedTxnIds.has(transactionId)) {
            historical.push(txn);
          } else {
            active.push(txn);
          }
        }
      }
    }

    // Deep compare custom comparator to prevent new reference allocation if content is identical
    const prevActiveStr = latestTxnsRef.current.active
      .map((t) => t.transactionId)
      .sort()
      .join(",");
    const newActiveStr = active
      .map((t) => t.transactionId)
      .sort()
      .join(",");
    const prevHistoricalStr = latestTxnsRef.current.historical
      .map((t) => t.transactionId)
      .sort()
      .join(",");
    const newHistoricalStr = historical
      .map((t) => t.transactionId)
      .sort()
      .join(",");

    if (
      prevActiveStr !== newActiveStr ||
      prevHistoricalStr !== newHistoricalStr
    ) {
      latestTxnsRef.current = { active, historical };
    }

    return latestTxnsRef.current;
  }, [logs, chargerId]);

  // ─── Apply filters ───────────────────────────────────────────────────────
  const handleApplyFilters = () => {
    setAppliedFilters({
      msgTypes: filterMsgTypes,
      chargePoint: filterChargePoint,
      startDate,
      endDate,
    });
  };

  // ─── Filtered & merged logs ──────────────────────────────────────────────
  const filteredLogs = useMemo(() => {
    return logs;
  }, [logs]);

  return {
    logs,
    loading,
    error,
    filteredLogs,
    fetchLogs,

    // Pagination
    page,
    setPage,
    totalPages,
    totalElements,

    // Filter controls
    filterMsgTypes,
    setFilterMsgTypes,
    filterChargePoint,
    setFilterChargePoint,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    handleApplyFilters,
  };
}
