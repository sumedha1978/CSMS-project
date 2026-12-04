/**
 * Calculate the number of days for the selected chart range.
 *
 * IMPORTANT:
 * Custom dates have priority over preset range values.
 *
 * @param {string|Date} startDate
 * @param {string|Date} endDate
 * @param {number|string} range
 *
 * @returns {number}
 *
 * Today:
 *   0
 *
 * Preset:
 *   7 / 15 / 30
 *
 * Custom:
 *   Actual inclusive calendar days
 */
export const getDiffDays = (startDate, endDate, range = 7) => {
  const numericRange = Number(range);

  /*
   * ----------------------------------------------------------
   * CUSTOM DATE RANGE
   * ----------------------------------------------------------
   * from incorrectly returning 7 because range happens
   * to contain the default value 7.
   */
  if (startDate && endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (!isNaN(start.getTime()) && !isNaN(end.getTime())) {
      /*
       * Remove time portion.
       *
       * This makes the calculation based only on
       * calendar dates.
       */
      const startDay = new Date(
        start.getFullYear(),
        start.getMonth(),
        start.getDate(),
      );

      const endDay = new Date(end.getFullYear(), end.getMonth(), end.getDate());

      const diffTime = Math.abs(endDay.getTime() - startDay.getTime());

      /*
       * +1 means both start and end dates are included.
       *
       * 1 Aug -> 1 Aug = 1
       * 1 Aug -> 7 Aug = 7
       * 1 Aug -> 15 Aug = 15
       */
      return Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;
    }
  }

  /*
   * ----------------------------------------------------------
   * TODAY
   * ----------------------------------------------------------
   *
   * 0 means hourly data.
   */
  if (numericRange === 0) {
    return 0;
  }

  /*
   * ----------------------------------------------------------
   * PRESET RANGES
   * ----------------------------------------------------------
   */
  if ([7, 15, 30].includes(numericRange)) {
    return numericRange;
  }

  /*
   * ----------------------------------------------------------
   * FALLBACK
   * ----------------------------------------------------------
   */
  return numericRange > 0 ? numericRange : 7;
};

/**
 * ============================================================
 * X-AXIS INTERVAL
 * ============================================================
 *
 * Recharts interval behavior:
 *
 * interval={0}
 * -> show every data point
 *
 * interval={1}
 * -> show every 2nd data point
 *
 * interval={2}
 * -> show every 3rd data point
 *
 *
 * TODAY:
 * hourly data
 *
 * We want:
 *
 * 0 hrs
 * 2 hrs
 * 4 hrs
 * 6 hrs
 * ...
 *
 * Therefore:
 *
 * interval = 1
 *
 *
 * DATE RANGES:
 *
 * 1–15 days  -> every date
 * 16–30 days -> every 2nd date
 * 31–45 days -> every 3rd date
 * 46–60 days -> every 4th date
 *
 * Above 60 days -> dynamically calculate gap.
 */
export const getXAxisInterval = (diffDays) => {
  const days = Number(diffDays);

  /*
   * TODAY
   *
   * Hourly data.
   *
   * Show:
   * 0, 2, 4, 6, 8, 10...
   */
  if (days === 0) {
    return 1;
  }

  /*
   * 1–15 days
   *
   * Show every date.
   */
  if (days <= 15) {
    return 0;
  }

  /*
   * 16–30 days
   *
   * Show every 2nd date.
   */
  if (days <= 30) {
    return 1;
  }

  /*
   * 31–45 days
   *
   * Show every 3rd date.
   */
  if (days <= 45) {
    return 2;
  }

  /*
   * 46–60 days
   *
   * Show every 4th date.
   */
  if (days <= 60) {
    return 3;
  }

  /*
   * More than 60 days.
   *
   * Dynamically target approximately 15 labels.
   *
   * Example:
   *
   * 61 days  -> interval 4
   * 90 days  -> interval 5
   * 120 days -> interval 7
   * 180 days -> interval 11
   */
  return Math.max(1, Math.ceil(days / 15) - 1);
};

/**
 * ============================================================
 * FORMAT CHART DATE
 * ============================================================
 *
 * TODAY:
 *
 * 0 hrs
 * 2 hrs
 * 4 hrs
 * 6 hrs
 * ...
 * 22 hrs
 * 24 hrs
 *
 * OTHER RANGES:
 *
 * 5 Aug
 * 6 Aug
 * 7 Aug
 */
export const formatChartDate = (dateStr, diffDays) => {
  if (!dateStr) {
    return "";
  }

  const date = new Date(dateStr);

  if (isNaN(date.getTime())) {
    return dateStr;
  }

  // TODAY → show hourly labels
  if (Number(diffDays) === 0) {
    const hour = date.getHours();

    // API returns next day's 00:00 as the final point.
    // Display it as 24 hrs instead of 0 hrs.
    if (hour === 0) {
      return "24 hrs";
    }

    return `${hour} hrs`;
  }

  // OTHER DATE RANGES → show date
  return date.toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
  });
};

/**
 * ============================================================
 * MAP CHART DATA
 * ============================================================
 *
 * Common helper for all charts.
 *
 * IMPORTANT:
 * Keep the ORIGINAL timestamp in `time`.
 *
 * Do NOT format `time` here.
 *
 * The XAxis should use:
 *
 * tickFormatter={(value) =>
 *   formatChartDate(value, diffDays)
 * }
 *
 * This keeps the raw date available for:
 *
 * - X-axis
 * - Tooltip
 * - Sorting
 * - Comparisons
 * - Peak calculations
 */
export const mapChartData = (
  data = [],
  valueKey = "value",
  dateKey = "date",
) => {
  return data.map((item) => ({
    time: item[dateKey] || item.timestamp || "",

    value: Number(item[valueKey] ?? 0),
  }));
};

/**
 * ============================================================
 * GET CHART CONFIG
 * ============================================================
 *
 * Optional helper.
 *
 * This gives every chart a single common configuration.
 *
 * Example:
 *
 * const chartConfig = getChartConfig(
 *   startDate,
 *   endDate,
 *   range
 * );
 *
 * Returns:
 *
 * {
 *   diffDays,
 *   interval,
 *   isToday
 * }
 */
export const getChartConfig = (startDate, endDate, range = 7) => {
  const diffDays = getDiffDays(startDate, endDate, range);

  return {
    diffDays,

    interval: getXAxisInterval(diffDays),

    isToday: diffDays === 0,
  };
};
