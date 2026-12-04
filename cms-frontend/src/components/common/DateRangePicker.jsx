import React, { useState } from 'react';
import {
    Box,
    Button,
    Popover,
    TextField,
    Typography,
    Stack,
    IconButton,
} from '@mui/material';
import CalendarIcon from '@mui/icons-material/CalendarToday';
import CloseIcon from '@mui/icons-material/Close';

/**
 * A custom Date Range Picker component that uses standard HTML5 date inputs
 * wrapped in MUI components to provide a calendar picker without heavy dependencies.
 */
export default function DateRangePicker({ 
    startDate, 
    endDate, 
    onDateRangeChange, 
    label = 'Select Date Range',
    buttonProps = {}
}) {
    const [anchorEl, setAnchorEl] = useState(null);
    const [tempStart, setTempStart] = useState(startDate || '');
    const [tempEnd, setTempEnd] = useState(endDate || '');

    const handleClick = (event) => {
        setTempStart(startDate || '');
        setTempEnd(endDate || '');
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleApply = () => {
        if (tempStart && tempEnd) {
            if (new Date(tempStart) > new Date(tempEnd)) {
                // Swap if start is after end
                onDateRangeChange(tempEnd, tempStart);
            } else {
                onDateRangeChange(tempStart, tempEnd);
            }
        } else if (tempStart || tempEnd) {
             // If only one is selected, use it for both
             const singleDate = tempStart || tempEnd;
             onDateRangeChange(singleDate, singleDate);
        } else {
            onDateRangeChange('', '');
        }
        handleClose();
    };

    const handleClear = () => {
        setTempStart('');
        setTempEnd('');
        onDateRangeChange('', '');
        handleClose();
    };

    const open = Boolean(anchorEl);
    const id = open ? 'date-range-popover' : undefined;

    // Format display label
    let displayLabel = label;
    if (startDate && endDate) {
        if (startDate === endDate) {
            displayLabel = new Date(startDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
        } else {
            displayLabel = `${new Date(startDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} - ${new Date(endDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}`;
        }
    }

    return (
        <Box>
            <Button
                variant="outlined"
                startIcon={<CalendarIcon sx={{ fontSize: 16 }} />}
                onClick={handleClick}
                sx={{
                    borderRadius: 2,
                    textTransform: "none",
                    fontWeight: 600,
                    fontSize: "0.75rem",
                    height: "36px",
                    px: 2,
                    borderColor: "#e2e8f0",
                    color: "#64748b",
                    bgcolor: "#fff",
                    "&:hover": {
                        borderColor: "#cbd5e1",
                        backgroundColor: "#f1f5f9",
                    },
                    ...buttonProps
                }}
            >
                {displayLabel}
            </Button>
            <Popover
                id={id}
                open={open}
                anchorEl={anchorEl}
                onClose={handleClose}
                anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'right',
                }}
                transformOrigin={{
                    vertical: 'top',
                    horizontal: 'right',
                }}
                sx={{ mt: 1 }}
            >
                <Box sx={{ p: 3, width: 320 }}>
                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                        <Typography variant="subtitle1" fontWeight={700} color="#0f172a">
                            Custom Date Range
                        </Typography>
                        <IconButton size="small" onClick={handleClose}>
                            <CloseIcon fontSize="small" />
                        </IconButton>
                    </Box>

                    <Stack spacing={2}>
                        <TextField
                            label="Start Date"
                            type="date"
                            value={tempStart}
                            onChange={(e) => setTempStart(e.target.value)}
                            InputLabelProps={{ shrink: true }}
                            fullWidth
                            size="small"
                        />
                        <TextField
                            label="End Date"
                            type="date"
                            value={tempEnd}
                            onChange={(e) => setTempEnd(e.target.value)}
                            InputLabelProps={{ shrink: true }}
                            fullWidth
                            size="small"
                        />
                        
                        <Box display="flex" justifyContent="flex-end" gap={1} mt={1}>
                            <Button 
                                size="small" 
                                color="inherit" 
                                onClick={handleClear}
                                sx={{ color: '#64748b' }}
                            >
                                Clear
                            </Button>
                            <Button 
                                variant="contained" 
                                size="small" 
                                onClick={handleApply}
                                disableElevation
                                sx={{
                                    bgcolor: '#2563eb',
                                    '&:hover': { bgcolor: '#1d4ed8' }
                                }}
                            >
                                Apply
                            </Button>
                        </Box>
                    </Stack>
                </Box>
            </Popover>
        </Box>
    );
}
