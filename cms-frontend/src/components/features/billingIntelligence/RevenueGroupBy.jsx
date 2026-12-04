import React, { useMemo, useState } from "react";
import {
  Box,
  Typography,
  ToggleButton,
  ToggleButtonGroup,
  TextField,
  InputAdornment,
  IconButton,
  Menu,
  MenuItem,
  Button,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import SettingsIcon from "@mui/icons-material/Settings";

export default function RevenueGroupBy({ value = "location", onChange }) {
  const handleChange = (event, newValue) => {
    if (newValue !== null && onChange) {
      onChange(newValue);
    }
  };
  const [search, setSearch] = useState("");
  const [locationAnchor, setLocationAnchor] = useState(null);

  const locations = [
    "All Locations",
    "Pune",
    "Mumbai",
    "Nagpur",
    "Delhi",
    "Bengaluru",
  ];

  const [selectedLocation, setSelectedLocation] = useState("All Locations");

  return (
    <Box
      display="flex"
      alignItems="center"
      gap={2}
      sx={{
        // mb: 1,
        mt: 0.5,
        flexWrap: "wrap",
      }}
    >
      <Typography fontWeight={600}>Group By :</Typography>

      <ToggleButtonGroup
        exclusive
        value={value}
        onChange={handleChange}
        size="small"
        sx={{
          background: "#F8FAFC",
          borderRadius: "10px",
          p: "3px",
          gap: 0.5,

          "& .MuiToggleButton-root": {
            border: "1px solid transparent",
            borderRadius: "8px !important",
            textTransform: "none",
            color: "#64748B",
            fontWeight: 600,
            fontSize: "12px",
            px: 2.5,
            py: 0.6,
            minWidth: 82,
            background: "transparent",

            "&:hover": {
              background: "#F1F5F9",
            },

            "&.Mui-selected": {
              background: "#EFF6FF",
              color: "#2563EB",
              border: "1px solid #BFDBFE",
              boxShadow: "0 1px 3px rgba(0,0,0,.06)",

              "&:hover": {
                background: "#EFF6FF",
              },
            },
          },
        }}
      >
        <Button
          onClick={(e) => setLocationAnchor(e.currentTarget)}
          sx={{
            textTransform: "none",
            borderRadius: "8px",
            px: 2.5,
            color: "#64748B",
            fontWeight: 600,
            minWidth: 120,
          }}
        >
          {selectedLocation}
        </Button>

        <Menu
          anchorEl={locationAnchor}
          open={Boolean(locationAnchor)}
          onClose={() => setLocationAnchor(null)}
        >
          {locations.map((location) => (
            <MenuItem
              key={location}
              onClick={() => {
                setSelectedLocation(location);
                setLocationAnchor(null);

                // send selected location to parent if needed
                if (onChange) {
                  onChange("location", location);
                }
              }}
            >
              {location}
            </MenuItem>
          ))}
        </Menu>

        <ToggleButton value="site">Site</ToggleButton>

        <ToggleButton value="charger">Charger</ToggleButton>

        <ToggleButton value="connector">Connector</ToggleButton>
      </ToggleButtonGroup>
      <Box
        display="flex"
        justifyContent="flex-end"
        alignItems="center"
        p={2}
        gap={1.5}
        flex={1}
      >
        <TextField
          size="small"
          placeholder="Search in table..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{
            width: 260,
            "& .MuiOutlinedInput-root": {
              borderRadius: 2,
            },
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ fontSize: 18 }} />
              </InputAdornment>
            ),
          }}
        />

        <IconButton
          sx={{
            border: "1px solid #E5E7EB",
            borderRadius: 2,
          }}
        >
          <SettingsIcon />
        </IconButton>
      </Box>
    </Box>
  );
}
