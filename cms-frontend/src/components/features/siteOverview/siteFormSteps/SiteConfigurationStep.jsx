import * as React from "react";
import {
  Box,
  Typography,
  Grid,
  FormControl,
  Select,
  MenuItem,
  FormHelperText,
  TextField,
  Switch,
} from "@mui/material";
import { fieldStyle, labelStyle, selectStyle } from "./siteFormStyles";

export default function SiteConfigurationStep({
  siteData,
  errors,
  handleChange,
  setSiteData,
  isEdit = false,
}) {
  return (
    <Box sx={{ mt: 1.5 }}>
      {/* Operational Settings */}
      <Typography
        sx={{
          fontSize: "16px",
          fontWeight: 700,
          color: "#111827",
          mb: 3,
        }}
      >
        OPERATIONAL SETTINGS
      </Typography>

      {/* Timezone + Currency */}
      <Grid container spacing={2} sx={{ mt: 1 }}>
        {/* Timezone */}
        <Grid item xs={12} sm={6}>
          <Typography sx={labelStyle}>Timezone *</Typography>
          <FormControl
            fullWidth
            size="small"
            sx={{ width: "245px" }}
            error={!!errors.timezone}
          >
            <Select inputProps={{ 'aria-label': 'Select option' }} 
              value={siteData.timezone}
              onChange={handleChange("timezone")}
              sx={selectStyle}
              displayEmpty
            >
              <MenuItem value="">Select Timezone</MenuItem>
              <MenuItem value="Asia/Kolkata">
                (UTC+05:30) India Standard Time (Asia/Kolkata)
              </MenuItem>
              <MenuItem value="UTC">
                (UTC+00:00) UTC (UTC)
              </MenuItem>
              <MenuItem value="Europe/London">
                (UTC+00:00) Greenwich Mean Time (Europe/London)
              </MenuItem>
              <MenuItem value="America/New_York">
                (UTC-05:00) Eastern Standard Time (America/New_York)
              </MenuItem>
              <MenuItem value="Europe/Berlin">
                (UTC+01:00) Central European Time (Europe/Berlin)
              </MenuItem>
              <MenuItem value="Europe/Paris">
                (UTC+01:00) Central European Time (Europe/Paris)
              </MenuItem>
              <MenuItem value="Asia/Dubai">
                (UTC+04:00) Gulf Standard Time (Asia/Dubai)
              </MenuItem>
              <MenuItem value="Asia/Singapore">
                (UTC+08:00) Singapore Standard Time (Asia/Singapore)
              </MenuItem>
            </Select>
            {errors.timezone && (
              <FormHelperText>{errors.timezone}</FormHelperText>
            )}
          </FormControl>
        </Grid>

        {/* Currency */}
        <Grid item xs={12} sm={6}>
          <Typography sx={labelStyle}>Currency *</Typography>
          <FormControl
            fullWidth
            size="small"
            sx={{ width: "245px" }}
            error={!!errors.currency}
          >
            <Select inputProps={{ 'aria-label': 'Select option' }} 
              value={siteData.currency}
              onChange={handleChange("currency")}
              sx={selectStyle}
              displayEmpty
            >
              <MenuItem value="">Select Currency</MenuItem>
              <MenuItem value="INR">Indian Rupee (₹)</MenuItem>
              <MenuItem value="USD">US Dollar ($)</MenuItem>
              <MenuItem value="EUR">Euro (€)</MenuItem>
            </Select>
            {errors.currency && (
              <FormHelperText>{errors.currency}</FormHelperText>
            )}
          </FormControl>
        </Grid>

        {/* Render default date/time fields only when creating a new site */}
        {!isEdit && (
          <Grid container spacing={2} sx={{ mt: 1, ml: 0 }}>
            {/* Default Time */}
            <Grid item xs={12} md={6} sx={{ width: "245px" }}>
              <Typography sx={labelStyle}>Default Time *</Typography>
              <TextField
                fullWidth
                size="small"
                type="time"
                value={siteData.defaultTime}
                onChange={handleChange("defaultTime")}
                sx={fieldStyle}
                InputLabelProps={{ shrink: true }}
                error={!!errors.defaultTime}
                helperText={errors.defaultTime}
              />
            </Grid>

            {/* Default Date */}
            <Grid item xs={12} md={6} sx={{ width: "245px" }}>
              <Typography sx={labelStyle}>Default Date *</Typography>
              <TextField
                fullWidth
                size="small"
                type="date"
                value={siteData.defaultDate}
                onChange={handleChange("defaultDate")}
                sx={fieldStyle}
                InputLabelProps={{ shrink: true }}
                error={!!errors.defaultDate}
                helperText={errors.defaultDate}
              />
            </Grid>
          </Grid>
        )}

        {/* Site Settings */}
        <Box sx={{ mt: 3.5, width: "100%" }}>
          <Typography
            sx={{
              fontSize: "16px",
              fontWeight: 700,
              color: "#111827",
              mb: 3,
            }}
          >
            SITE SETTINGS
          </Typography>

          <Grid container spacing={2}>
            {[
              {
                label: "Public Access",
                field: "publicAccess",
              },
              {
                label: "Allowing Roaming",
                field: "allowingRoaming",
              },
              {
                label: "Permission Required",
                field: "permissionRequired",
              },
              {
                label: "Auto Publish",
                field: "autoPublish",
              },
            ].map((item) => (
              <Grid item xs={12} sm={6} key={item.field}>
                <Box
                  sx={{
                    border: "1px solid #E5E7EB",
                    borderRadius: "12px",
                    px: 2,
                    py: 1.8,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    backgroundColor: "#F8FAFC",
                    minHeight: "72px",
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: "13px",
                      fontWeight: 600,
                      color: "#374151",
                    }}
                  >
                    {item.label}
                  </Typography>

                  <Switch inputProps={{ 'aria-label': 'Toggle' }} 
                    checked={siteData[item.field]}
                    onChange={(e) =>
                      setSiteData((prev) => ({
                        ...prev,
                        [item.field]: e.target.checked,
                      }))
                    }
                    color="primary"
                  />
                </Box>
              </Grid>
            ))}
          </Grid>
        </Box>
      </Grid>
    </Box>
  );
}
