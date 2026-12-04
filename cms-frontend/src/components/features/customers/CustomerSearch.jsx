import { Box, TextField, InputAdornment } from "@mui/material";
import SearchIcon from '@mui/icons-material/Search';

/**
 * Customer search bar.
 *
 * @param {object} props
 * @param {string} props.value
 * @param {Function} props.onChange
 */
export default function CustomerSearch({ value, onChange }) {
  return (
    <Box
      className="animate-fade-in-up stagger-4"
      sx={{
        width: {
          xs: "100%",
          sm: 320,
          md: 380,
        },
      }}
    >
      <TextField
        placeholder="Search by name, email, phone, or city..."
        size="small"
        fullWidth
        value={value}
        onChange={(e) => onChange(e.target.value)}
        sx={{
          "& .MuiOutlinedInput-root": {
            borderRadius: 2,
            backgroundColor: "#fff",
            fontSize: "0.85rem",
            height: 42,
          },
        }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon
                sx={{
                  fontSize: 18,
                  color: "#64748b",
                }}
              />
            </InputAdornment>
          ),
        }}
      />
    </Box>
  );
}