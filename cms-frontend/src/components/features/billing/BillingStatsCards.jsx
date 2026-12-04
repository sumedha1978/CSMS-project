import { Box, Card, CardContent, Typography, Skeleton } from "@mui/material";
import MoneyIcon from '@mui/icons-material/AttachMoney';
import ReceiptIcon from '@mui/icons-material/Receipt';
import TrendingIcon from '@mui/icons-material/TrendingUp';
import EnergyIcon from '@mui/icons-material/Bolt';
import { CARD_STYLE } from "../../../config/constants";
import { formatCurrency } from "./billingUtils";

const cards = [
  {
    key: "totalRevenue",
    label: "Total Revenue",
    color: "#16a34a",
    gradient: "linear-gradient(135deg, #16a34a, #22c55e)",
    iconGrad: "linear-gradient(135deg, #dcfce7, #bbf7d0)",
    Icon: MoneyIcon,
  },
  {
    key: "totalEnergy",
    label: "Total Energy",
    color: "#2563eb",
    gradient: "linear-gradient(135deg, #2563eb, #3b82f6)",
    iconGrad: "linear-gradient(135deg, #dbeafe, #bfdbfe)",
    Icon: EnergyIcon,
    unit: " kWh",
    dp: 1,
  },
  {
    key: "avgPerSession",
    label: "Avg / Session",
    color: "#7c3aed",
    gradient: "linear-gradient(135deg, #7c3aed, #8b5cf6)",
    iconGrad: "linear-gradient(135deg, #ede9fe, #ddd6fe)",
    Icon: TrendingIcon,
  },
  {
    key: "invoiceCount",
    label: "Total Invoices",
    color: "#d97706",
    gradient: "linear-gradient(135deg, #d97706, #eab308)",
    iconGrad: "linear-gradient(135deg, #fef3c7, #fde68a)",
    Icon: ReceiptIcon,
  },
];

/**
 * Billing KPI stat cards.
 *
 * @param {object}  props
 * @param {object}  props.stats   - { totalRevenue, totalEnergy, avgPerSession, invoiceCount }
 * @param {boolean} props.loading
 */
export default function BillingStatsCards({ stats = {}, loading }) {
  const format = (card) => {
    const val = stats?.[card.key] ?? 0;
    if (card.unit) return `${val.toFixed(card.dp || 1)}${card.unit}`;
    if (card.key === "invoiceCount") return val;
    return formatCurrency(val);
  };

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "repeat(2, 1fr)", md: "repeat(4, 1fr)" },
        gap: 2,
        borderRadius: 3,
      }}
    >
      {cards.map(({ key, label, color, gradient, iconGrad, Icon }, i) => (
        <Card
          key={key}
          className={`animate-fade-in-up stagger-${i + 1}`}
          sx={{
            ...CARD_STYLE,
            position: "relative",
            overflow: "hidden",
            transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
            "&:hover": {
              transform: "translateY(-3px)",
              boxShadow: "0 8px 30px rgba(0,0,0,0.1)",
            },
            "&::before": {
              content: '""',
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: 3,
              background: gradient,
            },
          }}
        >
          <CardContent sx={{ p: 2.5, pb: "20px !important" }}>
            <Box
              display="flex"
              justifyContent="space-between"
              alignItems="flex-start"
            >
              <Box>
                <Typography
                  sx={{
                    fontSize: "0.72rem",
                    fontWeight: 600,
                    color: "#64748b",
                    textTransform: "uppercase",
                    letterSpacing: "0.05em",
                    mb: 0.5,
                  }}
                >
                  {label}
                </Typography>
                <Typography
                  sx={{
                    fontWeight: 800,
                    color,
                    fontSize: "1.8rem",
                    lineHeight: 1.1,
                    letterSpacing: "-0.02em",
                  }}
                >
                  {loading ? (
                    <Skeleton width={80} height={40} />
                  ) : (
                    format({
                      key,
                      unit: cards.find((c) => c.key === key)?.unit,
                      dp: cards.find((c) => c.key === key)?.dp,
                    })
                  )}
                </Typography>
              </Box>
              <Box
                sx={{
                  width: 48,
                  height: 48,
                  borderRadius: "12px",
                  background: iconGrad || `${color}10`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "transform 0.3s ease",
                  "&:hover": { transform: "rotate(8deg) scale(1.1)" },
                }}
              >
                <Icon sx={{ fontSize: 24, color }} />
              </Box>
            </Box>
          </CardContent>
        </Card>
      ))}
    </Box>
  );
}
