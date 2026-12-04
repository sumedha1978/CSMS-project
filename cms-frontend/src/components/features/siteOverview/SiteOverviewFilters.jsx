import React, { useEffect, useRef } from 'react';
import { Box } from '@mui/material';
import DateRangeFilter from '../../common/DateRangeFilter'; // Update this path if needed

export default function SiteOverviewFilters({
    startDate,
    onStartDateChange,
    endDate,
    onEndDateChange,
    onApplyFilter,
}) {
    // We use a ref to track if an API call is waiting to happen. 
    // Updating a ref does NOT trigger re-renders or ESLint warnings.
    const isPendingApply = useRef(false);

    const handleDateChange = (start, end) => {
        // 1. Mark that we need to fetch data
        isPendingApply.current = true;
        
        // 2. Tell the parent to update its state
        onStartDateChange(start);
        onEndDateChange(end);
    };

    // 3. This effect listens for the exact moment the parent finishes updating 
    // its state and passes the NEW startDate and endDate back down as props.
    useEffect(() => {
        if (isPendingApply.current) {
            isPendingApply.current = false; // Reset the trap
            
            if (onApplyFilter) {
                onApplyFilter(); // Fire the API call with the guaranteed new dates
            }
        }
    }, [startDate, endDate, onApplyFilter]);

    return (
        <Box
            sx={{
                display: 'flex',
                flexDirection: { xs: 'column', sm: 'row' },
                alignItems: { xs: 'stretch', sm: 'center' }, 
                justifyContent: { xs: 'stretch', sm: 'flex-end' }, 
                gap: 2,
                width: { xs: '100%', md: 'auto' },
            }}
        >
            <DateRangeFilter 
                startDate={startDate}
                endDate={endDate}
                onDateChange={handleDateChange}
            />
        </Box>
    );
}