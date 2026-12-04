import React from "react";
import {
  Card,
  CardContent,
  Typography,
  Grid,
  Box,
  Chip,
  Button,
  Stack,
} from "@mui/material";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import LocationOnIcon from "@mui/icons-material/LocationOn";

const SiteInformation = ({ site }) => {
  return (
    <Card
      sx={{
        borderRadius: 3,
        height: 300,
        display: "flex",
        flexDirection: "column",
        boxShadow: "0 4px 12px rgba(0,0,0,0.03)",
        transition: "all 0.3s ease",
        "&:hover": {
          transform: "translateY(-2px)",
          boxShadow: "0 8px 24px rgba(0,0,0,0.06)",
        },
      }}
    >
      <CardContent
        sx={{
          p: { xs: 2, sm: 2.5, md: 3 },
          flexGrow: 1,
          "&:last-child": {
            pb: { xs: 2, sm: 2.5, md: 3 },
          },
        }}
      >
        <Box display="flex" alignItems="center" gap={1.5} mb={1}>
          <Box>
            <Typography variant="body1" sx={{ fontWeight: 700 }}>
              Site Information
            </Typography>
          </Box>
        </Box>

        <Grid
          container
          spacing={2}
          sx={{
            mt: 0.5,
          }}
        >
          {/* Right Column */}
          <Grid item xs={12} sm={6}>
           <Stack spacing={1.5}>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Site Type
                </Typography>
                <Typography fontWeight={600} variant="body2">
                  {site?.siteType}
                </Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Site ID
                </Typography>
                <Typography fontWeight={600} variant="body2">
                  {site?.siteId}
                </Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Total Connectors
                </Typography>
                <Typography fontWeight={600} variant="body2">
                  {site?.totalConnectors}
                </Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Commission Date
                </Typography>
                <Typography fontWeight={600} variant="body2">
                  {site?.commissionDate}
                </Typography>
              </Box>
            </Stack>
          </Grid>

          {/* Left Column */}
          <Grid item xs={12} sm={6}>
          <Stack spacing={1.5}>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Timezone
                </Typography>
                <Typography fontWeight={600} variant="body2">
                  {site?.timezone}
                </Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  OCPP Version
                </Typography>
                <Typography fontWeight={600} variant="body2">
                  {site?.ocppVersion}
                </Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Operator
                </Typography>
                <Typography fontWeight={600} variant="body2">
                  {site?.operator}
                </Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Status
                </Typography>
                <Box mt={0.5}>
                  <Chip
                    label={site?.status}
                    size="small"
                    color={
                      site?.status === "OPERATIONAL"
                        ? "success"
                        : site?.status === "MAINTENANCE"
                          ? "warning"
                          : "error"
                    }
                  />
                </Box>
              </Box>
            </Stack>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
};

export default SiteInformation;
