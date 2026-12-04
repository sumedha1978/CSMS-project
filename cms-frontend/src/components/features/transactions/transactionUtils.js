import {
  parseIST as parseUTC,
  formatIST as formatDate,
} from "../../../utils/dateUtils";

export { parseUTC, formatDate };

// ─── Time Range Pill Config ──────────────────────────────────────────────────
export const TIME_RANGES = [
  { key: "today", label: "Today" },
  { key: "7d", label: "7 Days" },
  { key: "15d", label: "15 Days" },
  { key: "30d", label: "30 Days" },
];

/**
 * Returns the cutoff Date for a given time-range key, or null for "all".
 * @param {string} range
 * @returns {Date|null}
 */
export const getTimeRangeStart = (range) => {
  const now = new Date();
  const todayISTString = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
  }).format(now);
  const todayMidnight = new Date(`${todayISTString}T00:00:00+05:30`);

  switch (range) {
    case "today":
      return todayMidnight;
    case "7d": {
      const start = new Date(todayMidnight);
      start.setDate(start.getDate() - 6);
      return start;
    }
    case "15d": {
      const start = new Date(todayMidnight);
      start.setDate(start.getDate() - 14);
      return start;
    }
    case "30d": {
      const start = new Date(todayMidnight);
      start.setDate(start.getDate() - 29);
      return start;
    }
    default:
      return null;
  }
};

/**
 * Group transactions by 2-hour intervals for a specific range
 */
export const groupTransactionsByHour = (
  transactions,
  hours = 24,
  interval = 1,
) => {
  const buckets = Array.from({ length: 25 }, (_, i) => ({
    date: `${i}h`,
    energy: 0,
    count: 0,
  }));

  if (!Array.isArray(transactions) || transactions.length === 0) return buckets;

  const now = new Date();
  const todayISTString = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
  }).format(now);

  const hourFormatter = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    hour12: false,
    timeZone: "Asia/Kolkata",
    hourCycle: "h23",
  });

  const dateFormatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
  });

  for (const transaction of transactions) {
    const rawTime = transaction.startTime || transaction.timestamp || transaction.date;
    if (!rawTime) continue;

    const parsedDate =
      transaction._parsedStartTime || parseUTC(rawTime) || (typeof rawTime === "object" ? rawTime : new Date(rawTime));
    if (!parsedDate || isNaN(parsedDate.getTime())) continue;

    // Filter to today if hours === 24
    if (hours === 24) {
      const txnDateString = dateFormatter.format(parsedDate);
      if (txnDateString !== todayISTString) continue;
    }

    const hour = Number(hourFormatter.format(parsedDate));
    if (hour >= 0 && hour <= 24 && buckets[hour]) {
      let val = Number(
        transaction.energyConsumedKwh ??
        transaction.energyConsumed ??
        transaction.totalEnergyConsumption ??
        transaction.energyValue ??
        transaction.energy ??
        0
      );
      // Wh to kWh safeguard: If val > 500 kWh for a single session, it's Wh
      if (val > 500) val = val / 1000;
      buckets[hour].energy += val;
      buckets[hour].count += 1;
    }
  }

  return buckets.map((bucket) => ({
    date: bucket.date,
    energy: Math.round(bucket.energy * 100) / 100,
    count: bucket.count,
  }));
};

/**
 * Calculate statistics from transactions array
 */
export const calculateTransactionStats = (transactions) => {
  if (!transactions || transactions.length === 0) {
    return {
      total: 0,
      active: 0,
      completed: 0,
      totalEnergy: 0,
      avgDuration: 0,
    };
  }

  let activeCount = 0;
  let completedCount = 0;
  let totalEnergyConsumed = 0;
  let totalDurationMs = 0;
  let completedWithDurationCount = 0;

  for (const transaction of transactions) {
    // Active transactions include 'ACTIVE'
    if (transaction.state === "ACTIVE") activeCount++;
    // Completed includes 'STOPPED', 'COMPLETED', 'BILLED'
    if (["STOPPED", "COMPLETED", "BILLED"].includes(transaction.state))
      completedCount++;

    totalEnergyConsumed += transaction.energyConsumedKwh || 0;

    if (transaction.startTime && transaction.endTime) {
      const startDate =
        transaction._parsedStartTime || parseUTC(transaction.startTime);
      const endDate =
        transaction._parsedEndTime || parseUTC(transaction.endTime);
      if (startDate && endDate) {
        totalDurationMs += endDate - startDate;
        completedWithDurationCount++;
      }
    }
  }

  return {
    total: transactions.length,
    active: activeCount,
    completed: completedCount,
    totalEnergy: Math.round(totalEnergyConsumed * 100) / 100,
    avgDuration:
      completedWithDurationCount > 0
        ? totalDurationMs / completedWithDurationCount
        : 0,
  };
};

/**
 * Format duration from milliseconds to human readable
 */
export const formatDuration = (val) => {
  if (!val || val <= 0) return "0m";
  if (typeof val === "string") return val;

  // If value is in minutes (e.g., 70.35), convert to milliseconds
  const ms = val < 100000 ? val * 60 * 1000 : val;

  const hours = Math.floor(ms / (1000 * 60 * 60));
  const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${minutes}m`;
};

/**
 * Calculate duration between start and end time.
 *
 * For active sessions (no endTime), we generate "now" as a naive IST string
 * and parse it through the same parseIST pipeline as startTime. This ensures
 * both endpoints receive identical timezone treatment — without this, parseIST
 * shifts start by +05:30 while raw new Date() does not, inflating the result
 * by exactly 5 hours 30 minutes.
 */
export const calculateDuration = (startTime, endTime) => {
  if (!startTime) return null;
  const start = parseUTC(startTime);
  if (!start) return null;
  const end = endTime ? parseUTC(endTime) : parseUTC(new Date().toISOString());
  return Math.max(0, end - start);
};

/**
 * Get status color based on transaction state
 */
export const getStatusColor = (state) => {
  switch (state) {
    case "CREATED":
      return { bg: "#fef3c7", text: "#ca8a04", border: "#fde68a" };
    case "ACTIVE":
      return { bg: "#dbeafe", text: "#2563eb", border: "#93c5fd" };
    case "STOPPED":
    case "COMPLETED":
      return { bg: "#dcfce7", text: "#16a34a", border: "#86efac" };
    case "BILLED":
      return { bg: "#e0e7ff", text: "#6366f1", border: "#a5b4fc" };
    default:
      return { bg: "#f1f5f9", text: "#64748b", border: "#e2e8f0" };
  }
};

/**
 * Get status label
 */
export const getStatusLabel = (state) => {
  switch (state) {
    case "CREATED":
      return "Created";
    case "ACTIVE":
      return "Active";
    case "STOPPED":
      return "Stopped";
    case "COMPLETED":
      return "Completed";
    case "BILLED":
      return "Billed";
    default:
      return state || "—";
  }
};

/**
 * Format currency (INR)
 */
export const formatCurrency = (amount) => {
  if (amount === null || amount === undefined) return "₹0";
  return `₹${amount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
};

/**
 * Format energy value
 */
export const formatEnergy = (kwh) => {
  if (kwh === null || kwh === undefined) return "0 kWh";
  return `${kwh.toFixed(2)} kWh`;
};

/**
 * Filter transactions based on filters
 */
export const filterTransactions = (transactions, filters) => {
  if (!transactions) return [];

  return transactions.filter((t) => {
    // Status filter
    if (filters.status && filters.status !== "all") {
      if (t.state !== filters.status) return false;
    }

    // Search filter (charger ID, transaction ID)
    if (filters.search) {
      const search = String(filters.search).toLowerCase();
      const matchesCharger = t.chargerId?.toLowerCase().includes(search);
      const matchesTransaction = t.transactionId?.toString().includes(search);
      const matchesCustomer = t.customerId?.toString().includes(search);
      if (!matchesCharger && !matchesTransaction && !matchesCustomer)
        return false;
    }

    // Date range filter (From / To pickers)
    // Parse the user-picked date as IST midnight (not UTC midnight).
    // <input type="date"> returns "YYYY-MM-DD". new Date("YYYY-MM-DD") treats it
    // as UTC midnight, which is 5:30 AM IST — silently excluding the first 5.5 hrs
    // of the selected day. We explicitly append the IST offset to fix this.
    if (filters.startDate) {
      const start = parseUTC(`${filters.startDate}T00:00:00+05:30`);
      if (!start || parseUTC(t.startTime) < start) return false;
    }
    if (filters.endDate) {
      const end = parseUTC(`${filters.endDate}T23:59:59+05:30`);
      if (!end || parseUTC(t.startTime) > end) return false;
    }

    return true;
  });
};

/**
 * Sort transactions
 */
export const sortTransactions = (transactions, sortBy) => {
  if (!transactions) return [];

  const sorted = [...transactions];

  switch (sortBy) {
    case "newest":
      return sorted.sort(
        (a, b) =>
          (parseUTC(b.startTime)?.getTime() || 0) -
          (parseUTC(a.startTime)?.getTime() || 0),
      );
    case "oldest":
      return sorted.sort(
        (a, b) =>
          (parseUTC(a.startTime)?.getTime() || 0) -
          (parseUTC(b.startTime)?.getTime() || 0),
      );
    case "energy-high":
      return sorted.sort(
        (a, b) => (b.energyConsumedKwh || 0) - (a.energyConsumedKwh || 0),
      );
    case "energy-low":
      return sorted.sort(
        (a, b) => (a.energyConsumedKwh || 0) - (b.energyConsumedKwh || 0),
      );
    default:
      return sorted;
  }
};

/**
 * Group transactions by date for charts
 */
export const groupTransactionsByDate = (transactions, days = 7) => {
  const dateFormatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
  });
  const labelFormatter = new Intl.DateTimeFormat("en-IN", {
    month: "short",
    day: "numeric",
    timeZone: "Asia/Kolkata",
  });
  const now = new Date();

  // 1. Initialize buckets for the last X days
  const buckets = {};
  const dateKeys = [];

  for (let dayOffset = days - 1; dayOffset >= 0; dayOffset--) {
    const dateObject = new Date(now);
    dateObject.setDate(dateObject.getDate() - dayOffset);
    const dateKeyString = dateFormatter.format(dateObject);
    buckets[dateKeyString] = {
      energy: 0,
      count: 0,
      label: labelFormatter.format(dateObject),
      fullDate: dateObject,
    };
    dateKeys.push(dateKeyString);
  }

  // 2. Single pass through transactions
  for (const transaction of transactions) {
    const rawTime = transaction.startTime || transaction.timestamp || transaction.date;
    if (!rawTime) continue;

    const parsedTransactionDate =
      transaction._parsedStartTime || parseUTC(rawTime) || (typeof rawTime === "object" ? rawTime : new Date(rawTime));
    if (!parsedTransactionDate || isNaN(parsedTransactionDate.getTime())) continue;

    const dateKeyString = dateFormatter.format(parsedTransactionDate);
    if (buckets[dateKeyString]) {
      let val = Number(
        transaction.energyConsumedKwh ??
        transaction.energyConsumed ??
        transaction.totalEnergyConsumption ??
        transaction.energyValue ??
        transaction.energy ??
        0
      );
      if (val > 500) val = val / 1000;
      buckets[dateKeyString].energy += val;
      buckets[dateKeyString].count += 1;
    }
  }

  // 3. Convert buckets back to array in correct order
  return dateKeys.map((key) => ({
    date: buckets[key].label,
    fullDate: buckets[key].fullDate,
    energy: Math.round(buckets[key].energy * 100) / 100,
    count: buckets[key].count,
  }));
};
