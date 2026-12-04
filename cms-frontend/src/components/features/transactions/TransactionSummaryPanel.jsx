import * as React from "react";
import { Box, Typography, Chip } from "@mui/material";
import { getStatusLabel } from "./transactionUtils";

export default function TransactionSummaryPanel({
  transaction,
  customerName,
  duration,
  statusColors,
  formatDuration,
  formatEnergy,
  formatDate,
}) {
 const infoCardStyle = {
  minHeight: 70,
  height: 70,
  border: "1px solid #e2e8f0",
  borderRadius: 2,
  backgroundColor: "#ffffff",
  px: 1.2,
  py: 1,
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
};

  return (
    <Box
      sx={{
        p: 2,
        backgroundColor: "#f8fafc",
      }}
    >
      {/* Top Summary Grid */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr 1fr",
            sm: "repeat(3,1fr)",
            md: `repeat(${customerName ? 5 : 4}, 1fr)`,
          },
          gap: 1,
        }}
      >
        {/* Status */}
        <Box sx={infoCardStyle}>
          <Typography
            variant="caption"
            color="#64748b"
            sx={{ fontSize: "0.75rem", mb: 0.5 }}
          >
            Status
          </Typography>

          <Chip
            label={getStatusLabel(transaction.state)}
            size="small"
            sx={{
              background: statusColors.bg,
              color: statusColors.text,
              fontWeight: 700,
              border: `1px solid ${statusColors.border}`,
              width: "fit-content",
              height: 24,
              fontSize: "0.7rem",
            }}
          />
        </Box>

        {/* Duration */}
        <Box sx={infoCardStyle}>
          <Typography
            variant="caption"
            color="#64748b"
            sx={{ fontSize: "0.68rem", mb: 0.5 }}
          >
            Duration
          </Typography>

          <Typography
            sx={{
              fontSize: "0.9rem",
              fontWeight: 700,
              color: "#0f172a",
            }}
          >
            {formatDuration(duration)}
          </Typography>
        </Box>

        {/* Energy */}
        <Box sx={infoCardStyle}>
          <Typography
            variant="caption"
            color="#64748b"
            sx={{ fontSize: "0.68rem", mb: 0.5 }}
          >
            Total Energy
          </Typography>

          <Typography
            sx={{
              fontSize: "0.9rem",
              fontWeight: 700,
              color: "#2563eb",
            }}
          >
            {formatEnergy(transaction.energyConsumedKwh)}
          </Typography>
        </Box>

        {/* Charger */}
        <Box sx={infoCardStyle}>
          <Typography
            variant="caption"
            color="#64748b"
            sx={{ fontSize: "0.68rem", mb: 0.5 }}
          >
            Charger
          </Typography>

          <Typography
            sx={{
              fontSize: "0.9rem",
              fontWeight: 700,
              color: "#0f172a",
            }}
            noWrap
          >
            {transaction.chargerId}
          </Typography>
        </Box>

        {/* Customer */}
        {customerName && (
          <Box sx={infoCardStyle}>
            <Typography
              variant="caption"
              color="#64748b"
              sx={{ fontSize: "0.68rem", mb: 0.5 }}
            >
              Customer
            </Typography>

            <Typography
              sx={{
                fontSize: "0.9rem",
                fontWeight: 700,
                color: "#0f172a",
              }}
              noWrap
              title={customerName}
            >
              {customerName}
            </Typography>
          </Box>
        )}
      </Box>

      {/* Bottom Time Information */}
      <Box
        sx={{
          mt: 1.5,
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "1fr 1fr",
            md: transaction.stopReason
              ? "repeat(3,1fr)"
              : "repeat(2,1fr)",
          },
          gap: 1.5,
        }}
      >
        {/* Started */}
        <Box sx={infoCardStyle}>
          <Typography
            variant="caption"
            color="#64748b"
            sx={{ fontSize: "0.68rem", mb: 0.5 }}
          >
            Started
          </Typography>

          <Typography
            sx={{
              fontSize: "0.82rem",
              fontWeight: 600,
              color: "#0f172a",
            }}
          >
            {formatDate(transaction.startTime)}
          </Typography>
        </Box>

        {/* Ended */}
        <Box sx={infoCardStyle}>
          <Typography
            variant="caption"
            color="#64748b"
            sx={{ fontSize: "0.68rem", mb: 0.5 }}
          >
            Ended
          </Typography>

          <Typography
            sx={{
              fontSize: "0.82rem",
              fontWeight: 600,
              color: "#0f172a",
            }}
          >
            {transaction.endTime
              ? formatDate(transaction.endTime)
              : "In Progress"}
          </Typography>
        </Box>

        {/* Stop Reason */}
        {transaction.stopReason && (
          <Box sx={infoCardStyle}>
            <Typography
              variant="caption"
              color="#64748b"
              sx={{ fontSize: "0.68rem", mb: 0.5 }}
            >
              Stop Reason
            </Typography>

            <Typography
              sx={{
                fontSize: "0.82rem",
                fontWeight: 600,
                color: "#0f172a",
              }}
              noWrap
            >
              {transaction.stopReason}
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
}
// import * as React from "react";
// import { Box, Typography, Chip } from "@mui/material";
// import { getStatusLabel } from "./transactionUtils";

// export default function TransactionSummaryPanel({
//   transaction,
//   customerName,
//   duration,
//   statusColors,
//   formatDuration,
//   formatEnergy,
//   formatDate,
// }) {
//   return (
//     <Box sx={{ p: 3, backgroundColor: "#f8fafc" }}>
//       <Box
//         sx={{
//           display: "grid",
//           gridTemplateColumns: {
//             xs: "1fr 1fr",
//             md: `repeat(${customerName ? 5 : 4}, 1fr)`,
//           }, 
//           gap: 3,
//         }}
//       >
//         {/* Status */}
//         <Box>
//           <Typography variant="caption" color="#64748b" display="block" mb={0.5}>
//             Status
//           </Typography>
//           <Chip
//             label={getStatusLabel(transaction.state)}
//             sx={{
//               background: statusColors.bg,
//               color: statusColors.text,
//               fontWeight: 600,
//               border: `1px solid ${statusColors.border}`,
//             }}
//           />
//         </Box>

//         {/* Duration */}
//         <Box>
//           <Typography variant="caption" color="#64748b" display="block" mb={0.5}>
//             Duration
//           </Typography>
//           <Typography variant="h6" fontWeight={700} color="#0f172a">
//             {formatDuration(duration)}
//           </Typography>
//         </Box>

//         {/* Energy */}
//         <Box>
//           <Typography variant="caption" color="#64748b" display="block" mb={0.5}>
//             Total Energy
//           </Typography>
//           <Typography variant="h6" fontWeight={700} color="#2563eb">
//             {formatEnergy(transaction.energyConsumedKwh)}
//           </Typography>
//         </Box>

//         {/* Charger */}
//         <Box>
//           <Typography variant="caption" color="#64748b" display="block" mb={0.5}>
//             Charger
//           </Typography>
//           <Typography variant="h6" fontWeight={700} color="#0f172a">
//             {transaction.chargerId}
//           </Typography>
//         </Box>

//         {/* Customer */}
//         {customerName && (
//           <Box>
//             <Typography variant="caption" color="#64748b" display="block" mb={0.5}>
//               Customer
//             </Typography>
//             <Typography
//               variant="h6"
//               fontWeight={700}
//               color="#0f172a"
//               noWrap
//               title={customerName}
//             >
//               {customerName}
//             </Typography>
//           </Box>
//         )}
//       </Box>

//       {/* Time Info */}
//       <Box
//         sx={{
//           display: "flex",
//           gap: 4,
//           mt: 3,
//           pt: 2,
//           borderTop: "1px solid #e2e8f0",
//         }}
//       >
//         <Box>
//           <Typography variant="caption" color="#64748b">
//             Started
//           </Typography>
//           <Typography variant="body2" fontWeight={600} color="#0f172a">
//             {formatDate(transaction.startTime)}
//           </Typography>
//         </Box>
//         <Box>
//           <Typography variant="caption" color="#64748b">
//             Ended
//           </Typography>
//           <Typography variant="body2" fontWeight={600} color="#0f172a">
//             {transaction.endTime ? formatDate(transaction.endTime) : "In Progress"}
//           </Typography>
//         </Box>
//         {transaction.stopReason && (
//           <Box>
//             <Typography variant="caption" color="#64748b">
//               Stop Reason
//             </Typography>
//             <Typography variant="body2" fontWeight={600} color="#0f172a">
//               {transaction.stopReason}
//             </Typography>
//           </Box>
//         )}
//       </Box>
//     </Box>
//   );
// }
