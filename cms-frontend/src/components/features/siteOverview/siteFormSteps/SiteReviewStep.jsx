import * as React from "react";
import { Box, Typography, Stack } from "@mui/material";

const ReviewRow = ({ label, value, color }) => (
  <Box
    sx={{
      display: "flex",
      py: 1.2,
      borderBottom: "1px solid #f1f5f9",
      "&:last-child": { borderBottom: 0 },
    }}
  >
    <Typography
      sx={{
        width: "40%",
        fontSize: "13px",
        color: "#64748b",
        fontWeight: 600,
      }}
    >
      {label}
    </Typography>
    <Typography
      sx={{
        width: "60%",
        fontSize: "14px",
        color: color || "#0f172a",
        fontWeight: 700,
        wordBreak: "break-word",
      }}
    >
      {value || "N/A"}
    </Typography>
  </Box>
);

export default function SiteReviewStep({ siteData, isEdit = false }) {
  return (
    <Box sx={{ mt: 2, pb: 4 }}>
      <Typography variant="h6" sx={{ fontWeight: 800, mb: 3, color: "#0f172a" }}>
        {isEdit ? "Review Site Changes" : "Review Site Information"}
      </Typography>

      <Stack spacing={3}>
        {/* Basic & Contact Section */}
        <Box sx={{ borderRadius: 3, border: "1px solid #e2e8f0", overflow: "hidden" }}>
          <Box sx={{ bgcolor: "#f8fafc", px: 2, py: 1.5, borderBottom: "1px solid #e2e8f0" }}>
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: 800,
                color: "#1e293b",
                textTransform: "uppercase",
              }}
            >
              Basic & Contact Details
            </Typography>
          </Box>
          <Box sx={{ p: 2 }}>
            <ReviewRow label="Site Name" value={siteData.siteName} />
            <ReviewRow label="Site Code" value={siteData.siteCode} />
            <ReviewRow
              label="Site Type"
              value={siteData.siteType?.toUpperCase()}
            />
            <ReviewRow
              label="Operator"
              value={siteData.operatorName?.toUpperCase()}
            />
            <ReviewRow label="Description" value={siteData.description} />
            <ReviewRow label="Contact Person" value={siteData.contactName} />
            <ReviewRow label="Email" value={siteData.contactEmail} />
            <ReviewRow label="Phone" value={siteData.phoneNumber} />
          </Box>
        </Box>

        {/* Location Section */}
        <Box sx={{ borderRadius: 3, border: "1px solid #e2e8f0", overflow: "hidden" }}>
          <Box sx={{ bgcolor: "#f8fafc", px: 2, py: 1.5, borderBottom: "1px solid #e2e8f0" }}>
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: 800,
                color: "#1e293b",
                textTransform: "uppercase",
              }}
            >
              Location Information
            </Typography>
          </Box>
          <Box sx={{ p: 2 }}>
            <ReviewRow label="Address" value={siteData.address} />
            <ReviewRow
              label="City / State"
              value={`${siteData.city}, ${siteData.state}`}
            />
            <ReviewRow
              label="Zip / Country"
              value={`${siteData.zipCode}, ${siteData.country}`}
            />
            <ReviewRow
              label="Coordinates"
              value={`${siteData.latitude}, ${siteData.longitude}`}
            />
          </Box>
        </Box>

        {/* Configuration Section */}
        <Box sx={{ borderRadius: 3, border: "1px solid #e2e8f0", overflow: "hidden" }}>
          <Box sx={{ bgcolor: "#f8fafc", px: 2, py: 1.5, borderBottom: "1px solid #e2e8f0" }}>
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: 800,
                color: "#1e293b",
                textTransform: "uppercase",
              }}
            >
              Operational Configuration
            </Typography>
          </Box>
          <Box sx={{ p: 2 }}>
            <ReviewRow label="Timezone" value={siteData.timezone} />
            <ReviewRow label="Currency" value={siteData.currency} />
            {!isEdit && (
              <>
                <ReviewRow label="Creation Date" value={siteData.defaultDate} />
                <ReviewRow label="Creation Time" value={siteData.defaultTime} />
              </>
            )}
            <ReviewRow
              label="Public Access"
              value={siteData.publicAccess ? "Enabled" : "Disabled"}
              color={siteData.publicAccess ? "#10b981" : "#ef4444"}
            />
            <ReviewRow
              label="Roaming"
              value={siteData.allowingRoaming ? "Enabled" : "Disabled"}
              color={siteData.allowingRoaming ? "#10b981" : "#ef4444"}
            />
            <ReviewRow
              label="Permission Required"
              value={siteData.permissionRequired ? "Yes" : "No"}
              color={siteData.permissionRequired ? "#10b981" : "#ef4444"}
            />
            <ReviewRow
              label="Auto Publish"
              value={siteData.autoPublish ? "Enabled" : "Disabled"}
              color={siteData.autoPublish ? "#10b981" : "#ef4444"}
            />
          </Box>
        </Box>
      </Stack>
    </Box>
  );
}
