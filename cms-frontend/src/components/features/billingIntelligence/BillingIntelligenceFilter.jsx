import {
  Box,
  FormControl,
  MenuItem,
  Select,
} from "@mui/material";

export default function BillingIntelligenceFilters({
  range = 0,
  onRangeChange,
}) {
  return (
    <Box>
      <FormControl size="small">
        <Select
          value={range}
          onChange={(e) => onRangeChange(e.target.value)}
          sx={{
            minWidth: 170,
            borderRadius: "10px",
            bgcolor: "#fff",
          }}
        >
          <MenuItem value={0}>Today</MenuItem>
          <MenuItem value={7}>Last 7 Days</MenuItem>
          <MenuItem value={15}>Last 15 Days</MenuItem>
          <MenuItem value={30}>Last 30 Days</MenuItem>
        </Select>
      </FormControl>
    </Box>
  );
}