import * as React from "react";
import {
  Box,
  Typography,
  Grid,
  TextField,
  FormControl,
  Select,
  MenuItem,
  FormHelperText,
} from "@mui/material";

import { fieldStyle, labelStyle, selectStyle } from "./siteFormStyles";

export default function SiteBasicInfoStep({ siteData, errors, handleChange }) {
  return (
    <Box sx={{ mt: 1.5 }}>
      {/* Section Title */}
      <Typography
        sx={{
          fontSize: "16px",
          fontWeight: 700,
          color: "#111827",
          mb: 3,
        }}
      >
        Basic Information
      </Typography>

      <Grid container spacing={3}>
        {/* Site Name */}
        <Grid item xs={12} md={6}>
          <Typography sx={labelStyle}>Site Name *</Typography>
          <TextField
            fullWidth
            required
            size="small"
            placeholder="e.g. Tech Hub North"
            value={siteData.siteName}
            onChange={handleChange("siteName")}
            sx={fieldStyle}
            error={!!errors.siteName}
            helperText={errors.siteName}
          />
        </Grid>

        {/* Site Code */}
        <Grid item xs={12} md={6}>
          <Typography sx={labelStyle}>Site Code / ID *</Typography>
          <TextField
            fullWidth
            required
            size="small"
            placeholder="e.g. THN-001"
            value={siteData.siteCode}
            onChange={handleChange("siteCode")}
            sx={fieldStyle}
            error={!!errors.siteCode}
            helperText={errors.siteCode}
          />
        </Grid>

        {/* Site Type */}
        <Grid item xs={12} md={6}>
          <Typography sx={labelStyle}>Site Type *</Typography>
          <FormControl
            fullWidth
            size="small"
            sx={{ width: "245px" }}
            error={!!errors.siteType}
          >
            <Select inputProps={{ 'aria-label': 'Select option' }} 
              required
              value={siteData.siteType}
              onChange={handleChange("siteType")}
              displayEmpty
              sx={selectStyle}
            >
              <MenuItem value="">Select site type</MenuItem>
              <MenuItem value="PUBLIC">Public Station</MenuItem>
              <MenuItem value="PRIVATE">Private / Office</MenuItem>
              <MenuItem value="RESIDENTIAL">Residential</MenuItem>
              <MenuItem value="COMMERCIAL">Commercial Hub</MenuItem>
            </Select>
            {errors.siteType && (
              <FormHelperText>{errors.siteType}</FormHelperText>
            )}
          </FormControl>
        </Grid>

        {/* Operator / Owner */}
        <Grid item xs={12} md={6}>
          <Typography sx={labelStyle}>Operator / Owner *</Typography>
          <FormControl
            fullWidth
            size="small"
            sx={{ width: "245px" }}
            error={!!errors.operatorName}
          >
            <Select inputProps={{ 'aria-label': 'Select option' }} 
              required
              value={siteData.operatorName}
              onChange={handleChange("operatorName")}
              displayEmpty
              sx={selectStyle}
            >
              <MenuItem value="">Select operator</MenuItem>
              <MenuItem value="CPO">CPO</MenuItem>
              <MenuItem value="OWNER">Owner</MenuItem>
            </Select>
            {errors.operatorName && (
              <FormHelperText>{errors.operatorName}</FormHelperText>
            )}
          </FormControl>
        </Grid>

        {/* Description */}
        <Grid item xs={12} sx={{ width: "100%" }}>
          <Typography sx={labelStyle}>Description (Optional)</Typography>
          <TextField
            fullWidth
            multiline
            rows={2}
            placeholder="Enter site description"
            value={siteData.description}
            onChange={handleChange("description")}
            sx={fieldStyle}
          />
        </Grid>
      </Grid>

      {/* Contact Information */}
      <Box sx={{ mt: 3.5 }}>
        <Typography
          sx={{
            fontSize: "16px",
            fontWeight: 700,
            color: "#111827",
            mb: 3,
          }}
        >
          Contact Information
        </Typography>

        <Grid container spacing={3}>
          {/* Contact Name */}
          <Grid item xs={12} md={6}>
            <Typography sx={labelStyle}>Primary Contact Name *</Typography>
            <TextField
              fullWidth
              required
              size="small"
              placeholder="Enter full name"
              value={siteData.contactName}
              onChange={handleChange("contactName")}
              sx={fieldStyle}
              error={!!errors.contactName}
              helperText={errors.contactName}
            />
          </Grid>

          {/* Email */}
          <Grid item xs={12} md={6}>
            <Typography sx={labelStyle}>Email Address *</Typography>
            <TextField
              fullWidth
              required
              size="small"
              placeholder="name@company.com"
              value={siteData.contactEmail}
              onChange={handleChange("contactEmail")}
              sx={fieldStyle}
              error={!!errors.contactEmail}
              helperText={errors.contactEmail}
            />
          </Grid>

          {/* Phone */}
          <Grid item xs={12} md={6}>
            <Typography sx={labelStyle}>Phone Number *</Typography>
            <TextField
              fullWidth
              required
              size="small"
              placeholder="+91 9876543210"
              value={siteData.phoneNumber}
              onChange={handleChange("phoneNumber")}
              sx={fieldStyle}
              error={!!errors.phoneNumber}
              helperText={errors.phoneNumber}
            />
          </Grid>

          {/* Alt Phone */}
          <Grid item xs={12} md={6}>
            <Typography sx={labelStyle}>Alternate Contact (Optional)</Typography>
            <TextField
              fullWidth
              size="small"
              placeholder="Enter alternate contact"
              value={siteData.alternativeContactPhone}
              onChange={handleChange("alternativeContactPhone")}
              sx={fieldStyle}
            />
          </Grid>
        </Grid>
      </Box>
    </Box>
  );
}
