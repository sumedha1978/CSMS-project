import React, { useState, useMemo } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Select,
  MenuItem,
  FormControl,
} from "@mui/material";

// Labels from the screenshot
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const TIMES = ["12 AM", "4 AM", "8 AM", "12 PM", "4 PM", "8 PM"];

const UtilizationHeatmap = () => {
  const [view, setView] = useState("week");

  // Generate mock data for the 6 rows (times) and 7 columns (days)
  // In reality, you will replace this with data fetched from your API
  const heatmapData = useMemo(() => {
    const data = [];
    for (let timeIndex = 0; timeIndex < TIMES.length; timeIndex++) {
      for (let dayIndex = 0; dayIndex < DAYS.length; dayIndex++) {
        // Generating random utilization percentages (0 to 100)
        // Adjusting logic to make middle of the week/day randomly darker like the image
        const baseValue = (timeIndex > 1 && timeIndex < 5) ? 40 : 10;
        const randomSpike = Math.random() * 60;
        data.push({
          day: DAYS[dayIndex],
          time: TIMES[timeIndex],
          value: Math.min(100, Math.floor(baseValue + randomSpike)),
        });
      }
    }
    return data;
  }, []);

  // Function to calculate the background color based on utilization value
  const getCellColor = (value) => {
    // Using a nice violet/purple color that matches your design
    // The higher the value (0-100), the higher the opacity
    const opacity = Math.max(0.08, value / 100); // minimum 0.08 so empty cells are still slightly visible
    return `rgba(139, 92, 246, ${opacity})`;
  };

  return (
    <Card
      sx={{
        borderRadius: 2,
        p: 1,
        boxShadow: "0 4px 20px rgba(0,0,0,0.04)",
        border: "1px solid #e2e8f0",
        height: "100%",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <CardContent
        sx={{
          p: 2,
          pb: "16px !important",
          flexGrow: 1,
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Header Section */}
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          mb={3}
        >
          <Typography
            sx={{ fontWeight: 700, fontSize: "1rem", color: "#0f172a" }}
          >
            Utilization Heatmap
          </Typography>

          <FormControl size="small">
            <Select inputProps={{ 'aria-label': 'Select option' }}
              value={view}
              onChange={(e) => setView(e.target.value)}
              sx={{
                fontSize: "0.8rem",
                borderRadius: 2,
                "& .MuiOutlinedInput-notchedOutline": {
                  borderColor: "#e2e8f0",
                },
                "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                  borderColor: "#8b5cf6",
                },
              }}
            >
              <MenuItem value="week" sx={{ fontSize: "0.85rem" }}>Week View</MenuItem>
              <MenuItem value="month" sx={{ fontSize: "0.85rem" }}>Month View</MenuItem>
            </Select>
          </FormControl>
        </Box>

        {/* Heatmap Grid Area */}
        <Box display="flex" flexGrow={1}>
          {/* Y-Axis Labels (Times) */}
          <Box
            display="flex"
            flexDirection="column"
            justifyContent="space-between"
            pr={2}
            pb={3} // Padding bottom to align with the grid above the X-axis labels
          >
            {TIMES.map((time) => (
              <Typography
                key={time}
                sx={{
                  fontSize: "0.75rem",
                  color: "#64748b",
                  fontWeight: 600,
                  height: "24px", // Fixed height to match grid row height
                  display: "flex",
                  alignItems: "center",
                }}
              >
                {time}
              </Typography>
            ))}
          </Box>

          {/* Grid and X-Axis Labels */}
          <Box display="flex" flexDirection="column" flexGrow={1}>
            {/* The actual cells */}
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: `repeat(${DAYS.length}, 1fr)`,
                gridTemplateRows: `repeat(${TIMES.length}, 1fr)`,
                gap: 1,
                flexGrow: 1,
              }}
            >
              {heatmapData.map((cell, index) => (
                <Box
                  key={index}
                  title={`${cell.day} ${cell.time} - ${cell.value}%`}
                  sx={{
                    backgroundColor: getCellColor(cell.value),
                    borderRadius: 1,
                    minHeight: 24,
                    transition: "all 0.2s ease-in-out",
                    "&:hover": {
                      transform: "scale(1.05)",
                      cursor: "pointer",
                      boxShadow: "0 2px 8px rgba(139, 92, 246, 0.4)",
                    },
                  }}
                />
              ))}
            </Box>

            {/* X-Axis Labels (Days) */}
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: `repeat(${DAYS.length}, 1fr)`,
                gap: 1,
                mt: 1.5,
              }}
            >
              {DAYS.map((day) => (
                <Typography
                  key={day}
                  sx={{
                    fontSize: "0.75rem",
                    color: "#64748b",
                    fontWeight: 500,
                    textAlign: "center",
                  }}
                >
                  {day}
                </Typography>
              ))}
            </Box>
          </Box>
        </Box>

        {/* Legend */}
        <Box display="flex" alignItems="center" mt={3} gap={2}>
          <Typography sx={{ fontSize: "0.75rem", color: "#64748b", fontWeight: 500 }}>
            Low
          </Typography>
          <Box
            sx={{
              flexGrow: 1,
              height: 6,
              borderRadius: 3,
              background: "linear-gradient(to right, rgba(139, 92, 246, 0.1), rgba(139, 92, 246, 1))",
            }}
          />
          <Typography sx={{ fontSize: "0.75rem", color: "#64748b", fontWeight: 500 }}>
            High
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
};

export default UtilizationHeatmap;