/**
 * Application Constants
 * Defines global constants for navigation, roles, styling and app config.
 * @module constants
 */

import EvStationIcon from "@mui/icons-material/EvStation";
import BusinessIcon from "@mui/icons-material/Business";
import PeopleIcon from "@mui/icons-material/People";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import PeopleOutlineIcon from "@mui/icons-material/PeopleOutline";
import MonetizationOnIcon from "@mui/icons-material/MonetizationOn";
import TerminalIcon from "@mui/icons-material/Terminal";
import LocationIcon from "@mui/icons-material/LocationOn";
import AssessmentIcon from "@mui/icons-material/Assessment";

import PriceChangeIcon from "@mui/icons-material/PriceChange";

/**
 * Navigation menu hierarchy mapped to roles
 * @type {Array<Object>}
 */
export const NAVIGATION = [
  { segment: "sites", title: "Site Overview", icon: LocationIcon },
  {
    segment: "analytics",
    title: "Sites Health Analytics",
    icon: AssessmentIcon,
  },
  { segment: "chargers", title: "Charger Management", icon: EvStationIcon },
  { segment: "ocpp-stream", title: "OCPP Log Stream", icon: TerminalIcon },
  { segment: "billing", title: "Transactions", icon: ReceiptLongIcon },
  {
    segment: "revenue",
    title: "Revenue & Billing",
    icon: MonetizationOnIcon,
    children: [
      {
        segment: "revenue",
        title: "Revenue & Billing",
      },
      {
        segment: "billing-intelligence",
        title: "Billing Intelligence",
      },
    ],
  },
  {
    segment: "dynamic-pricing",
    title: "Dynamic Pricing",
    icon: PriceChangeIcon,
    children: [
      {
        segment: "dynamic-pricing/dashboard",
        title: "Dashboard",
      },
      {
        segment: "dynamic-pricing/plans",
        title: "Plans",
      },
      {
        segment: "dynamic-pricing/assignments",
        title: "Assignments",
      },
      {
        segment: "dynamic-pricing/time-slots",
        title: "Time Slots",
      },
      {
        segment: "dynamic-pricing/surge-rules",
        title: "Surge Rules",
      },
      {
        segment: "dynamic-pricing/campaigns",
        title: "Campaigns",
      },
      {
        segment: "dynamic-pricing/analytics",
        title: "Analytics",
      },
      {
        segment: "dynamic-pricing/simulator",
        title: "Pricing Simulator",
      },
      {
        segment: "dynamic-pricing/audit-logs",
        title: "Audit Logs",
      },
    ],
  },
  { segment: "alerts", title: "Alerts", icon: NotificationsActiveIcon },
  { segment: "customers", title: "Customers", icon: PeopleOutlineIcon },
  { segment: "users", title: "User Management", icon: PeopleIcon },
  { segment: "companies", title: "Company Management", icon: BusinessIcon },
];

// User roles
export const ROLES = {
  SUPER_ADMIN: "SUPER_ADMIN",
  COMPANY_ADMIN: "COMPANY_ADMIN",
  MANAGER: "MANAGER",
  SUPPORT: "SUPPORT",
  ENGINEER: "ENGINEER",
  CUSTOMER: "CUSTOMER",
};

// Status types
export const STATUS = {
  ONLINE: "online",
  OFFLINE: "offline",
};

// App name and branding
export const APP_CONFIG = {
  name: "CSTECH AI",
  tagline: "Charger Management System",
};

// Common card styling shared across feature components
export const CARD_STYLE = {
  borderRadius: 3,
  boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
  transition: "all 0.3s ease",
  border: "1px solid #e2e8f0",
};
