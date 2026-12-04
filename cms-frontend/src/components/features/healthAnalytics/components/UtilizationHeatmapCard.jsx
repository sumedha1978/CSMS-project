import React from "react";
import { Card, CardContent, Box, Typography } from "@mui/material";
import Chart from "react-apexcharts";

export default function UtilizationHeatmapCard({ heatmap }) {
  const times = ["12 AM", "4 AM", "8 AM", "12 PM", "4 PM", "8 PM"];

  const dates = heatmap?.dates || [];
  const matrix = heatmap?.matrix || [];

  // Format heatmap data for ApexCharts series
  const series = times.map((time, rIdx) => ({
    name: time,
    data: dates.map((dateStr, cIdx) => {
      const val = (matrix[rIdx] && matrix[rIdx][cIdx]) || 0;
      return {
        x: dateStr,
        y: Math.round(val * 100) // Percentage scale (0 - 100)
      };
    })
  }));

  const options = {
    chart: {
      type: 'heatmap',
      toolbar: { show: false },
      animations: { enabled: true }
    },
    dataLabels: { enabled: false },
    stroke: { width: 1, colors: ['#ffffff'] },
    plotOptions: {
      heatmap: {
        radius: 3,
        enableShades: true,
        shadeIntensity: 0.5,
        colorScale: {
          ranges: [
            {
              from: 0,
              to: 0,
              color: '#f1f5f9', // Idle state (light gray)
              name: 'Idle'
            },
            {
              from: 1,
              to: 20,
              color: '#e0e7ff', // Very Low utilization (Indigo-100)
              name: '1-20%'
            },
            {
              from: 21,
              to: 40,
              color: '#a5b4fc', // Low utilization (Indigo-300)
              name: '21-40%'
            },
            {
              from: 41,
              to: 60,
              color: '#6366f1', // Medium utilization (Indigo-500)
              name: '41-60%'
            },
            {
              from: 61,
              to: 80,
              color: '#4338ca', // High utilization (Indigo-700)
              name: '61-80%'
            },
            {
              from: 81,
              to: 100,
              color: '#1e1b4b', // Very High utilization (Indigo-950)
              name: '81-100%'
            }
          ]
        }
      }
    },
    xaxis: {
      type: 'category',
      tickAmount: dates.length, // Force all date ticks to show
      labels: {
        rotate: -45,
        rotateAlways: true,
        hideOverlappingLabels: false, // Force all date labels to show
        style: {
          colors: '#64748b',
          fontSize: '8px',
          fontFamily: 'inherit',
          fontWeight: 600
        }
      },
      axisBorder: { show: false },
      axisTicks: { show: false }
    },
    yaxis: {
      labels: {
        minWidth: 10, // Reduced from 50 to decrease left white space
        offsetX: -15,
        style: {
          colors: '#64748b',
          fontSize: '8px',
          fontFamily: 'inherit',
          fontWeight: 600
        }
      }
    },
    legend: { show: false },
    tooltip: {
      y: {
        formatter: (val) => `${val}%`
      },
      theme: 'light'
    },
    grid: {
      padding: {
        top: 0,
        bottom: 0,  // Reduced from 20 to decrease bottom white space
        left: -10,  // Added negative left padding to pull chart leftward
        right: 0
      }
    }
  };


  return (
    <Card
      sx={{
        borderRadius: 2,
        boxShadow: "0 4px 12px rgba(0,0,0,0.03)",
        border: "1px solid #e2e8f0",
        height: "100%",
        minHeight: 250,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <CardContent
        sx={{
          p: 2,
          flex: 1,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
          <Box>
            <Typography sx={{ fontWeight: 700, fontSize: "0.875rem", color: "#0f172a" }}>
              Utilization Heatmap
            </Typography>
            <Typography sx={{ fontSize: "0.68rem", color: "#64748b" }}>
              Weekly usage density matrix
            </Typography>
          </Box>

        </Box>

        {/* Heatmap Chart */}
        <Box sx={{ width: "100%", height: 180 }}>
          <Chart
            options={options}
            series={series}
            type="heatmap"
            height="100%"
          />
        </Box>

        {/* Legend */}
        <Box display="flex" alignItems="center" justifyContent="flex-end" gap={1} sx={{ mt: 1 }}>
          <Typography sx={{ fontSize: "8px", color: "#64748b", fontWeight: 600 }}>Low</Typography>
          <Box
            sx={{
              width: 80,
              height: 6,
              borderRadius: 1,
              background: "linear-gradient(to right, #f8fafc, #6366f1)",
            }}
          />
          <Typography sx={{ fontSize: "8px", color: "#64748b", fontWeight: 600 }}>High</Typography>
        </Box>
      </CardContent>
    </Card>
  );
}
