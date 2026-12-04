import {
  Box,
  TextField,
  InputAdornment,
  FormControl,
  Select,
  MenuItem,
  Typography,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import FilterIcon from '@mui/icons-material/FilterList';
import SortIcon from '@mui/icons-material/Sort';

const STATUS_OPTIONS = [
  { value: 'all', label: 'All statuses' },
  { value: 'CREATED', label: 'Created' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'STOPPED', label: 'Stopped' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'BILLED', label: 'Billed' },
];

export default function TransactionFilters({
  filters = {},
  onFilterChange,
}) {
  const handleSearchChange = (e) => {
    // Aligns with the API key: 'keyword'
    onFilterChange({ ...filters, keyword: e.target.value });
  };

  const handleStatusSelectChange = (event) => {
    const value = event.target.value;
    // Aligns with the API key: 'state'
    onFilterChange({ ...filters, state: value });
  };

  const handleSortChange = (event) => {
    // Aligns with the API key: 'sortBy'
    onFilterChange({ ...filters, sortBy: event.target.value });
  };

  const selectStyle = {
    minWidth: 160,
    '& .MuiOutlinedInput-root': {
      borderRadius: 2,
      backgroundColor: '#fff',
      '& fieldset': {
        borderColor: '#e2e8f0',
      },
      '&:hover fieldset': {
        borderColor: '#cbd5e1',
      },
    },
    '& .MuiSelect-select': {
      py: 1,
      fontSize: '0.82rem',
    },
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: { xs: 'column', md: 'row' },
        gap: 2,
        alignItems: { xs: 'stretch', md: 'center' },
        flexWrap: 'wrap',
        p: 1.5,
        backgroundColor: '#f8fafc',
      }}
    >
      {/* Search -> mapped to keyword */}
      <TextField
        placeholder="Search by ID, charger, customer..."
        value={filters.keyword || ''}
        onChange={handleSearchChange}
        size="small"
        sx={{
          flex: 1,
          minWidth: 250,
          '& .MuiOutlinedInput-root': {
            borderRadius: 2,
            backgroundColor: '#fff',
            '& fieldset': {
              borderColor: '#e2e8f0',
            },
            '&:hover fieldset': {
              borderColor: '#cbd5e1',
            },
          },
        }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon sx={{ color: '#64748b', fontSize: 20 }} />
            </InputAdornment>
          ),
        }}
      />

      

      {/* Status -> mapped to state */}
      <FormControl size="small" sx={selectStyle}>
        <Select inputProps={{ 'aria-label': 'Select option' }} 
          value={filters.status || 'all'}
          onChange={handleStatusSelectChange}
          displayEmpty
          startAdornment={
            <InputAdornment position="start">
              <FilterIcon sx={{ color: '#64748b', fontSize: 18 }} />
            </InputAdornment>
          }
          renderValue={(value) => {
            const current =
              STATUS_OPTIONS.find((opt) => opt.value === value) ||
              STATUS_OPTIONS[0];
            return (
              <Typography sx={{ fontSize: '0.82rem', color: '#0f172a' }}>
                {current.label}
              </Typography>
            );
          }}
        >
          {STATUS_OPTIONS.map((option) => (
            <MenuItem key={option.value} value={option.value}>
              <Typography sx={{ fontSize: '0.82rem' }}>
                {option.label}
              </Typography>
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      {/* Sort */}
      <FormControl size="small" sx={selectStyle}>
        <Select inputProps={{ 'aria-label': 'Select option' }} 
          value={filters.sortBy || 'newest'}
          onChange={handleSortChange}
          startAdornment={
            <InputAdornment position="start">
              <SortIcon sx={{ color: '#64748b', fontSize: 18 }} />
            </InputAdornment>
          }
        >
          <MenuItem value="newest">Newest First</MenuItem>
          <MenuItem value="oldest">Oldest First</MenuItem>
          <MenuItem value="energy-high">Highest Energy</MenuItem>
          <MenuItem value="energy-low">Lowest Energy</MenuItem>
        </Select>
      </FormControl>
    </Box>
  );
}