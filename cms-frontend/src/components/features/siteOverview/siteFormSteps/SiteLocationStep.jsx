import * as React from "react";
import {
  Box,
  Typography,
  Grid,
  TextField,
  Button,
  Autocomplete,
  CircularProgress,
} from "@mui/material";
import OpenStreetMap from "../MapComponents";
import { fieldStyle, labelStyle } from "./siteFormStyles";

export default function SiteLocationStep({
  siteData,
  errors,
  handleChange,
  handleSearchLocation,
  isSearching,
  openAutocomplete,
  setOpenAutocomplete,
  options,
  loadingSuggestions,
  updateLocationFromSelection,
  handleMapClick,
  setSiteData,
  setErrors,
}) {
  return (
    <Box sx={{ mt: 1.5 }}>
      <Typography
        sx={{
          fontSize: "16px",
          fontWeight: 700,
          color: "#111827",
          mb: 3,
        }}
      >
        Site Location
      </Typography>

      <Grid container spacing={3} sx={{ mt: 1 }}>
        {/* LEFT SIDE FORM */}
        <Grid item xs={12} md={6}>
          {/* Address / Search Location */}
          <Box>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                mb: 1,
              }}
            >
              <Typography sx={{ ...labelStyle, mb: 0 }}>
                Search Location / Address *
              </Typography>
              <Button
                size="small"
                variant="contained"
                onClick={handleSearchLocation}
                disabled={isSearching}
                sx={{
                  textTransform: "none",
                  fontSize: "12px",
                  fontWeight: 600,
                  bgcolor: "#6366f1",
                  "&:hover": { bgcolor: "#4f46e5" },
                  borderRadius: "8px",
                }}
              >
                {isSearching ? "..." : "Search"}
              </Button>
            </Box>

            <Autocomplete
              open={openAutocomplete}
              onOpen={() => setOpenAutocomplete(true)}
              onClose={() => setOpenAutocomplete(false)}
              isOptionEqualToValue={(option, value) =>
                option.display_name === (value?.display_name || value)
              }
              getOptionLabel={(option) =>
                typeof option === "string" ? option : option.display_name || ""
              }
              options={options}
              loading={loadingSuggestions}
              value={siteData.address}
              onInputChange={(event, newInputValue) => {
                setSiteData((prev) => ({
                  ...prev,
                  address: newInputValue,
                }));
                if (errors.address) {
                  setErrors((prev) => {
                    const newErrors = { ...prev };
                    delete newErrors.address;
                    return newErrors;
                  });
                }
              }}
              onChange={(event, newValue) => {
                if (newValue && typeof newValue !== "string") {
                  updateLocationFromSelection(newValue);
                } else if (newValue && typeof newValue === "string") {
                  // If free-solo selection
                  setSiteData((prev) => ({ ...prev, address: newValue }));
                }
              }}
              freeSolo
              renderInput={(params) => (
                <TextField
                  {...params}
                  fullWidth
                  multiline
                  rows={2}
                  placeholder="Enter address or search for a location"
                  sx={fieldStyle}
                  error={!!errors.address}
                  helperText={errors.address}
                  InputProps={{
                    ...params.InputProps,
                    endAdornment: (
                      <React.Fragment>
                        {loadingSuggestions ? (
                          <CircularProgress color="inherit" size={20} />
                        ) : null}
                        {params.InputProps.endAdornment}
                      </React.Fragment>
                    ),
                  }}
                />
              )}
            />
          </Box>

          {/* City + State */}
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={6}>
              <Typography sx={labelStyle}>City *</Typography>
              <TextField
                fullWidth
                size="small"
                placeholder="City"
                value={siteData.city}
                onChange={handleChange("city")}
                sx={fieldStyle}
                error={!!errors.city}
                helperText={errors.city}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <Typography sx={labelStyle}>State / Province *</Typography>
              <TextField
                fullWidth
                size="small"
                placeholder="State"
                value={siteData.state}
                onChange={handleChange("state")}
                sx={fieldStyle}
                error={!!errors.state}
                helperText={errors.state}
              />
            </Grid>
          </Grid>

          {/* Zip + Country */}
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={6}>
              <Typography sx={labelStyle}>Zip / Postal Code *</Typography>
              <TextField
                fullWidth
                size="small"
                placeholder="Zip Code"
                value={siteData.zipCode}
                onChange={handleChange("zipCode")}
                sx={fieldStyle}
                error={!!errors.zipCode}
                helperText={errors.zipCode}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <Typography sx={labelStyle}>Country *</Typography>
              <TextField
                fullWidth
                size="small"
                placeholder="Country"
                value={siteData.country}
                onChange={handleChange("country")}
                sx={fieldStyle}
                error={!!errors.country}
                helperText={errors.country}
              />
            </Grid>
          </Grid>

          {/* Coordinates */}
          <Box sx={{ mt: 3 }}>
            <Typography
              sx={{
                fontWeight: 700,
                fontSize: "16px",
                mb: 2,
              }}
            >
              Coordinates (Click on map to update)
            </Typography>

            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Typography sx={labelStyle}>Latitude</Typography>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="e.g. 19.0760"
                  value={siteData.latitude}
                  onChange={handleChange("latitude")}
                  sx={fieldStyle}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <Typography sx={labelStyle}>Longitude</Typography>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="e.g. 72.8777"
                  value={siteData.longitude}
                  onChange={handleChange("longitude")}
                  sx={fieldStyle}
                />
              </Grid>
            </Grid>
          </Box>
        </Grid>

        {/* MAP BELOW FORM */}
        <Grid item xs={12}>
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 600,
              color: "#374151",
              mb: 1,
              mt: 2,
            }}
          >
            Map Preview (Click anywhere to pick coordinates)
          </Typography>

          <Box
            sx={{
              height: "400px",
              width: "500px",
              borderRadius: "16px",
              overflow: "hidden",
              border: "1px solid #e5e7eb",
            }}
          >
            <OpenStreetMap
              latitude={siteData.latitude}
              longitude={siteData.longitude}
              onMapClick={handleMapClick}
            />
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
}
