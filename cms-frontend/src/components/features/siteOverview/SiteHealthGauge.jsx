import React from 'react';
import { Box, Typography, LinearProgress, Divider } from '@mui/material';
import { PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line, Tooltip } from 'recharts';

const SiteHealthGauge = ({ value, siteName, startDate, endDate }) => {
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => {
    setMounted(true);
  }, []);

   const today = new Date().toISOString().split('T')[0];

    const isToday =
        startDate === today &&
        endDate === today;
  // const isHistorical = range !== "today";
  const isHistorical = !isToday;

  // Gauge Data
  const gaugeData = [
    { name: 'Health', value: value },
    { name: 'Remaining', value: 100 - value },
  ];

  // 7-Day Trend Data
  const trendData = [
    { day: 'M', h: 92 },
    { day: 'T', h: 94 },
    { day: 'W', h: 90 },
    { day: 'T', h: 95 },
    { day: 'F', h: 91 },
    { day: 'S', h: 93 },
    { day: 'S', h: value },
  ];

  const getColor = (val) => {
    if (val >= 90) return '#22c55e';
    if (val >= 70) return '#f59e0b';
    return '#ef4444';
  };

  const healthColor = getColor(value);

  return (
    <Box sx={{
        p: 2.5, borderRadius: 3, backgroundColor: '#fff',
        border: '1px solid #e2e8f0',
        animation: 'fadeInUp 0.4s ease 0.5s both',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        '@keyframes pulse': {
            '0%': { opacity: 1, transform: 'scale(1)' },
            '50%': { opacity: 0.5, transform: 'scale(1.2)' },
            '100%': { opacity: 1, transform: 'scale(1)' },
        }
    }}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
          <Typography variant="body1" sx={{ fontWeight: 700 }}>
              Site Health Score
          </Typography>
          <Box sx={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: 0.8, 
              backgroundColor: isHistorical ? '#f8fafc' : '#f0fdf4', 
              px: 1, py: 0.4, 
              borderRadius: 1.5,
              border: isHistorical ? '1px solid #e2e8f0' : 'none'
          }}>
              {!isHistorical && (
                  <Box sx={{ 
                      width: 6, height: 6, borderRadius: '50%', backgroundColor: '#22c55e',
                      animation: 'pulse 2s infinite ease-in-out'
                  }} />
              )}
              <Typography sx={{ fontSize: '0.65rem', fontWeight: 700, color: isHistorical ? '#64748b' : '#166534', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  {isHistorical ? 'Historical' : 'Live'}
              </Typography>
          </Box>
      </Box>

      {/* Main Content - Centered Gauge */}
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <Box sx={{ position: 'relative', width: 220, height: 140 }}>
          {mounted && (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={gaugeData}
                  cx="50%"
                  cy="90%" 
                  startAngle={180}
                  endAngle={0}
                  innerRadius={65}
                  outerRadius={95}
                  paddingAngle={0}
                  dataKey="value"
                  stroke="none"
                  isAnimationActive={false}
                >
                  <Cell key="cell-0" fill={healthColor} />
                  <Cell key="cell-1" fill="#f1f5f9" />
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          )}
          
          <Box
            sx={{
              position: 'absolute',
              bottom: '5%',
              left: '50%',
              transform: 'translateX(-50%)',
              textAlign: 'center',
            }}
          >
            <Typography sx={{ fontSize: '1.8rem', fontWeight: 800, color: '#0f172a', lineHeight: 1 }}>
              {Math.round(value)}
            </Typography>
            <Typography sx={{ fontSize: '0.65rem', color: '#64748b', fontWeight: 700 }}>
              /100
            </Typography>
            <Typography sx={{ fontSize: '0.65rem', fontWeight: 700, color: healthColor, textTransform: 'uppercase', mt: 0.2 }}>
              {value >= 90 ? 'Healthy' : value >= 70 ? 'Warning' : 'Critical'}
            </Typography>
          </Box>
        </Box>

        <Divider sx={{ width: '80%', my: 1.5, borderColor: '#f1f5f9' }} />
        <Typography 
          variant="caption" 
          sx={{ 
            mb: 1, 
            fontWeight: value >= 90 ? 500 : 700,
            color: value >= 90 ? 'text.secondary' : healthColor
          }}
        >
          {value >= 90 ? 'All Systems Operational' : value >= 70 ? 'Degraded Performance' : 'Critical Issues Detected'}
        </Typography>
       
        
      </Box>
    </Box>
  );
};

export default SiteHealthGauge;
