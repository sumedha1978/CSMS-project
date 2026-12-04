import React, { useState, useEffect, useMemo } from "react";
import {
  Box,
  Typography,
  Popover,
  Button,
  Select,
  MenuItem,
  TextField,
  IconButton,
} from "@mui/material";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";

// ponytail: stdlib Intl & ISO date stringification
const formatDisplay = (d) => (d ? new Intl.DateTimeFormat("en-US").format(d) : "");
const formatForApi = (d) => (d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}` : "");

const DAYS_OF_WEEK = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec", 
];

export default function DateRangeFilter({ startDate, endDate, onDateChange }) {
  const [anchorEl, setAnchorEl] = useState(null);

  // State for the Popover UI
  const [tempStart, setTempStart] = useState(null);
  const [tempEnd, setTempEnd] = useState(null);
  const [activeFilter, setActiveFilter] = useState("custom");
  const [currentMonthView, setCurrentMonthView] = useState(new Date());

  // New state to track calendar zoom level
  const [viewMode, setViewMode] = useState("date"); // 'date' | 'month' | 'year'

  // Get current date normalized to midnight for future-date checking
  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  // Initialize from props
  useEffect(() => {
    const s = startDate ? new Date(`${startDate}T00:00:00`) : new Date();
    const e = endDate ? new Date(`${endDate}T00:00:00`) : new Date();

    setTempStart(s);
    setTempEnd(e);
    setCurrentMonthView(new Date(s));

    if (startDate === endDate) {
      setActiveFilter("today");
    }
  }, [startDate, endDate]);

  const handleOpen = (event) => {
    setAnchorEl(event.currentTarget);
    setViewMode("date"); // Reset to default view when opened
  };

  const handleClose = () => {
    setAnchorEl(null);
    setTempStart(startDate ? new Date(`${startDate}T00:00:00`) : null);
    setTempEnd(endDate ? new Date(`${endDate}T00:00:00`) : null);
  };

  const handleApply = () => {
    if (typeof onDateChange === "function") {
      onDateChange(formatForApi(tempStart), formatForApi(tempEnd));
    } else {
      console.error("onDateChange is missing or not a function!");
    }

    setAnchorEl(null);
  };

  // --- Calendar Navigation & View Modes ---
  const handleHeaderClick = () => {
    if (viewMode === "date") setViewMode("month");
    else if (viewMode === "month") setViewMode("year");
  };

  const handlePrev = () => {
    if (viewMode === "date") {
      setCurrentMonthView(
        new Date(
          currentMonthView.getFullYear(),
          currentMonthView.getMonth() - 1,
          1,
        ),
      );
    } else if (viewMode === "month") {
      setCurrentMonthView(
        new Date(
          currentMonthView.getFullYear() - 1,
          currentMonthView.getMonth(),
          1,
        ),
      );
    } else if (viewMode === "year") {
      setCurrentMonthView(
        new Date(
          currentMonthView.getFullYear() - 12,
          currentMonthView.getMonth(),
          1,
        ),
      );
    }
  };

  const handleNext = () => {
    if (viewMode === "date") {
      setCurrentMonthView(
        new Date(
          currentMonthView.getFullYear(),
          currentMonthView.getMonth() + 1,
          1,
        ),
      );
    } else if (viewMode === "month") {
      setCurrentMonthView(
        new Date(
          currentMonthView.getFullYear() + 1,
          currentMonthView.getMonth(),
          1,
        ),
      );
    } else if (viewMode === "year") {
      setCurrentMonthView(
        new Date(
          currentMonthView.getFullYear() + 12,
          currentMonthView.getMonth(),
          1,
        ),
      );
    }
  };

  // Block navigating past the current real-world month/year based on viewMode
  let isNextDisabled = false;
  if (viewMode === "date") {
    isNextDisabled =
      currentMonthView.getFullYear() > today.getFullYear() ||
      (currentMonthView.getFullYear() === today.getFullYear() &&
        currentMonthView.getMonth() >= today.getMonth());
  } else if (viewMode === "month") {
    isNextDisabled = currentMonthView.getFullYear() >= today.getFullYear();
  } else if (viewMode === "year") {
    const startYear = Math.floor(currentMonthView.getFullYear() / 12) * 12;
    isNextDisabled = startYear + 11 >= today.getFullYear();
  }

  // --- Date Selection Logic ---
  const handleDayClick = (date) => {
    setActiveFilter("custom");
    if (!tempStart || (tempStart && tempEnd)) {
      setTempStart(date);
      setTempEnd(null);
    } else if (tempStart && !tempEnd) {
      if (date < tempStart) {
        setTempStart(date);
      } else {
        setTempEnd(date);
      }
    }
  };

  // --- Dropdown Filters ---
  const handleDropdownChange = (e) => {
    const val = e.target.value;
    setActiveFilter(val);

    if (val === "custom" || val === "all-time") {
      if (val === "all-time") {
        setTempStart(null);
        setTempEnd(null);
      }
      return;
    }

    const start = new Date(today);
    const end = new Date(today);

    switch (val) {
      case "today":
        break;
      case "last-7-days":
        start.setDate(today.getDate() - 6);
        break;
      case "last-15-days":
        start.setDate(today.getDate() - 14);
        break;
      case "last-30-days":
        start.setDate(today.getDate() - 29);
        break;
      default:
        break;
    }

    setTempStart(start);
    setTempEnd(end);
    setCurrentMonthView(new Date(start));
    setViewMode("date"); // Always snap back to date view on quick filter
  };

  // --- Grid Generators ---
  const calendarDays = useMemo(() => {
    const year = currentMonthView.getFullYear();
    const month = currentMonthView.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const prevMonthDays = new Date(year, month, 0).getDate();

    const days = [];
    for (let i = firstDay - 1; i >= 0; i--) {
      days.push({
        date: new Date(year, month - 1, prevMonthDays - i),
        isCurrentMonth: false,
      });
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push({ date: new Date(year, month, i), isCurrentMonth: true });
    }
    const remaining = 42 - days.length;
    for (let i = 1; i <= remaining; i++) {
      days.push({ date: new Date(year, month + 1, i), isCurrentMonth: false });
    }
    return days;
  }, [currentMonthView]);

  // --- Render Helpers ---
  const isSelected = (date) => {
    if (!date) return false;
    const dTime = date.getTime();
    return (
      (tempStart && dTime === tempStart.getTime()) ||
      (tempEnd && dTime === tempEnd.getTime())
    );
  };

  const isInRange = (date) => {
    if (!tempStart || !tempEnd || !date) return false;
    return date > tempStart && date < tempEnd;
  };

  const getInputValue = () => {
    if (tempStart && tempEnd)
      return `${formatDisplay(tempStart)} - ${formatDisplay(tempEnd)}`;
    if (tempStart) return formatDisplay(tempStart);
    if (!tempStart && !tempEnd && startDate && endDate)
      return `${formatDisplay(new Date(startDate))} - ${formatDisplay(new Date(endDate))}`;
    return "";
  };

  const getHeaderText = () => {
    if (viewMode === "date")
      return `${MONTHS[currentMonthView.getMonth()]} ${currentMonthView.getFullYear()}`;
    if (viewMode === "month") return `${currentMonthView.getFullYear()}`;
    if (viewMode === "year") {
      const startYear = Math.floor(currentMonthView.getFullYear() / 12) * 12;
      return `${startYear} - ${startYear + 11}`;
    }
  };

  const open = Boolean(anchorEl);

  const inputStyles = {
    backgroundColor: "#fff",
    borderRadius: "8px",
    "& .MuiOutlinedInput-notchedOutline": { border: "none" },
    "& .MuiOutlinedInput-root": {
      borderRadius: "8px",
      boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
      fontSize: "0.85rem",
      height: "36px",
    },
  };

  return (
    <Box>
      {/* Trigger Input */}
      <TextField
        value={getInputValue()}
        onClick={handleOpen}
        placeholder="Select Date Range"
        size="small"
        InputProps={{
          readOnly: true,
          sx: {
            backgroundColor: "#f8fafc",
            borderRadius: "12px",
            width: 240, // Slightly more compact trigger button
            cursor: "pointer",
            fontWeight: 500,
            color: "#334155",
            "& fieldset": { borderColor: "#cbd5e1" },
            "&:hover fieldset": { borderColor: "#94a3b8" },
          },
        }}
      />

      {/* Styled Popover */}
      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        transformOrigin={{ vertical: "top", horizontal: "left" }}
        PaperProps={{
          sx: {
            mt: 1,
            borderRadius: "16px", // Less extreme rounding
            boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
            backgroundColor: "#f4f5f7",
            overflow: "hidden",
            p: 1.5, // Reduced outer padding
          },
        }}
      >
        <Box sx={{ display: "flex", gap: 2 }}>
          {" "}
          {/* Reduced gap between panels */}
          {/* LEFT: Calendar Panel */}
          <Box sx={{ width: 280, minHeight: 280 }}>
            {" "}
            {/* Reduced width & height */}
            {/* Dynamic Header */}
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                mb: 1,
                px: 1,
              }}
            >
              {" "}
              {/* Reduced bottom margin */}
              <Typography
                onClick={handleHeaderClick}
                sx={{
                  fontWeight: 700,
                  fontSize: "1rem", // Slightly smaller text
                  color: viewMode !== "year" ? "#0066ff" : "#1e293b",
                  cursor: viewMode !== "year" ? "pointer" : "default",
                  "&:hover":
                    viewMode !== "year" ? { textDecoration: "underline" } : {},
                }}
              >
                {getHeaderText()}
              </Typography>
              <Box>
                <IconButton
                  onClick={handlePrev}
                  size="small"
                  sx={{ color: "#0066ff", p: 0.5 }}
                >
                  <ChevronLeftIcon fontSize="small" />
                </IconButton>
                <IconButton
                  onClick={handleNext}
                  disabled={isNextDisabled}
                  size="small"
                  sx={{ color: isNextDisabled ? "#cbd5e1" : "#0066ff", p: 0.5 }}
                >
                  <ChevronRightIcon fontSize="small" />
                </IconButton>
              </Box>
            </Box>
            {/* VIEWS */}
            {viewMode === "date" && (
              <>
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: "repeat(7, 1fr)",
                    mb: 0.5,
                    textAlign: "center",
                  }}
                >
                  {DAYS_OF_WEEK.map((day) => (
                    <Typography
                      key={day}
                      sx={{
                        fontSize: "0.65rem",
                        fontWeight: 700,
                        color: "#94a3b8",
                      }}
                    >
                      {day}
                    </Typography>
                  ))}
                </Box>
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: "repeat(7, 1fr)",
                  }}
                >
                  {" "}
                  {/* Removed rowGap entirely */}
                  {calendarDays.map((dayObj, i) => {
                    const selected = isSelected(dayObj.date);
                    const inRange = isInRange(dayObj.date);
                    const isStart =
                      tempStart &&
                      dayObj.date.getTime() === tempStart.getTime();
                    const isEnd =
                      tempEnd && dayObj.date.getTime() === tempEnd.getTime();
                    const isFuture = dayObj.date > today;

                    return (
                      <Box
                        key={i}
                        sx={{
                          position: "relative",
                          display: "flex",
                          justifyContent: "center",
                          alignItems: "center",
                          height: 36, // Reduced row height
                          ...(inRange &&
                            !isFuture && { backgroundColor: "#dbeafe" }),
                          ...(isStart &&
                            tempEnd &&
                            !isFuture && {
                              background:
                                "linear-gradient(90deg, transparent 50%, #dbeafe 50%)",
                            }),
                          ...(isEnd &&
                            tempStart &&
                            !isFuture && {
                              background:
                                "linear-gradient(90deg, #dbeafe 50%, transparent 50%)",
                            }),
                        }}
                      >
                        <Box
                          onClick={
                            isFuture
                              ? undefined
                              : () => handleDayClick(dayObj.date)
                          }
                          sx={{
                            width: 32,
                            height: 32, // Reduced hover circle size
                            display: "flex",
                            justifyContent: "center",
                            alignItems: "center",
                            borderRadius: "50%",
                            cursor: isFuture ? "default" : "pointer",
                            fontSize: "0.85rem",
                            fontWeight: selected ? 600 : 500,
                            color: isFuture
                              ? "#cbd5e1"
                              : selected
                                ? "#fff"
                                : dayObj.isCurrentMonth
                                  ? "#334155"
                                  : "#94a3b8",
                            backgroundColor: selected
                              ? "#0066ff"
                              : "transparent",
                            zIndex: 2,
                            "&:hover": {
                              backgroundColor: isFuture
                                ? "transparent"
                                : selected
                                  ? "#0066ff"
                                  : "#e2e8f0",
                            },
                          }}
                        >
                          {dayObj.date.getDate()}
                        </Box>
                      </Box>
                    );
                  })}
                </Box>
              </>
            )}
            {viewMode === "month" && (
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3, 1fr)",
                  gap: 1,
                  mt: 1,
                  px: 1,
                }}
              >
                {SHORT_MONTHS.map((month, index) => {
                  const isFuture =
                    currentMonthView.getFullYear() === today.getFullYear() &&
                    index > today.getMonth();
                  return (
                    <Button
                      key={month}
                      disabled={isFuture}
                      onClick={() => {
                        setCurrentMonthView(
                          new Date(currentMonthView.getFullYear(), index, 1),
                        );
                        setViewMode("date");
                      }}
                      sx={{
                        py: 1.5,
                        borderRadius: "8px",
                        color: isFuture ? "#cbd5e1" : "#334155",
                        fontWeight: 600,
                        fontSize: "0.85rem",
                        "&:hover": {
                          backgroundColor: "#dbeafe",
                          color: "#0066ff",
                        },
                      }}
                    >
                      {month}
                    </Button>
                  );
                })}
              </Box>
            )}
            {viewMode === "year" && (
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3, 1fr)",
                  gap: 1,
                  mt: 1,
                  px: 1,
                }}
              >
                {Array.from({ length: 12 }).map((_, i) => {
                  const startYear =
                    Math.floor(currentMonthView.getFullYear() / 12) * 12;
                  const year = startYear + i;
                  const isFuture = year > today.getFullYear();
                  return (
                    <Button
                      key={year}
                      disabled={isFuture}
                      onClick={() => {
                        setCurrentMonthView(
                          new Date(year, currentMonthView.getMonth(), 1),
                        );
                        setViewMode("month");
                      }}
                      sx={{
                        py: 1.5,
                        borderRadius: "8px",
                        color: isFuture ? "#cbd5e1" : "#334155",
                        fontWeight: 600,
                        fontSize: "0.85rem",
                        "&:hover": {
                          backgroundColor: "#dbeafe",
                          color: "#0066ff",
                        },
                      }}
                    >
                      {year}
                    </Button>
                  );
                })}
              </Box>
            )}
          </Box>
          {/* RIGHT: Controls Panel */}
          <Box
            sx={{
              width: 160,
              display: "flex",
              flexDirection: "column",
              gap: 1.5,
            }}
          >
            {" "}
            {/* Reduced width & gap */}
            {/* Dropdown */}
            <Box>
              <Typography
                variant="caption"
                sx={{
                  color: "#475569",
                  fontWeight: 600,
                  display: "block",
                  mb: 0,
                  ml: 0.5,
                }}
              >
                Date range
              </Typography>
              <Select
                value={activeFilter}
                onChange={handleDropdownChange}
                fullWidth
                sx={{ inputStyles, height: 30 }}
              >
                <MenuItem value="custom" sx={{ fontSize: "0.85rem" }}>
                  Custom
                </MenuItem>
                <MenuItem value="all-time" sx={{ fontSize: "0.85rem" }}>
                  All time
                </MenuItem>
                <MenuItem value="today" sx={{ fontSize: "0.85rem" }}>
                  Today
                </MenuItem>
                <MenuItem value="last-7-days" sx={{ fontSize: "0.85rem" }}>
                  Last 7 days
                </MenuItem>
                <MenuItem value="last-15-days" sx={{ fontSize: "0.85rem" }}>
                  Last 15 days
                </MenuItem>
                <MenuItem value="last-30-days" sx={{ fontSize: "0.85rem" }}>
                  Last 30 days
                </MenuItem>
              </Select>
            </Box>
            {/* Start Input */}
            <Box>
              <Typography
                variant="caption"
                sx={{
                  color: "#475569",
                  fontWeight: 600,
                  display: "block",
                  mb: 0.25,
                  ml: 0.5,
                }}
              >
                Start
              </Typography>
              <TextField
                value={formatDisplay(tempStart)}
                placeholder="MM/DD/YYYY"
                fullWidth
                sx={inputStyles}
                InputProps={{ readOnly: true }}
              />
            </Box>
            {/* End Input */}
            <Box>
              <Typography
                variant="caption"
                sx={{
                  color: "#475569",
                  fontWeight: 600,
                  display: "block",
                  mb: 0.25,
                  ml: 0.5,
                }}
              >
                End
              </Typography>
              <TextField
                value={formatDisplay(tempEnd)}
                placeholder="MM/DD/YYYY"
                fullWidth
                sx={inputStyles}
                InputProps={{ readOnly: true }}
              />
            </Box>
            <Box sx={{ flex: 1 }} /> {/* Spacer */}
            {/* Action Buttons */}
            <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
              {" "}
              {/* Tighter button gap */}
              <Button
                onClick={handleApply}
                fullWidth
                sx={{
                  borderRadius: "16px",
                  bgcolor: "#e2e8f0",
                  color: "#0f172a",
                  fontWeight: 600,
                  fontSize: "0.85rem",
                  textTransform: "none",
                  py: 0.5,
                  "&:hover": { bgcolor: "#cbd5e1" },
                }}
              >
                Apply
              </Button>
              <Button
                onClick={handleClose}
                fullWidth
                sx={{
                  borderRadius: "16px",
                  bgcolor: "#e2e8f0",
                  color: "#0f172a",
                  fontWeight: 600,
                  fontSize: "0.85rem",
                  textTransform: "none",
                  py: 0.5,
                  "&:hover": { bgcolor: "#cbd5e1" },
                }}
              >
                Cancel
              </Button>
            </Box>
          </Box>
        </Box>
      </Popover>
    </Box>
  );
}
