import { useState } from "react";
import {
  Box,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  IconButton,
  AppBar,
  Toolbar,
  Button,
  Avatar,
  Typography,
  Tooltip,
  Divider,
  Chip,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import Collapse from "@mui/material/Collapse";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { useNavigate, useLocation } from "react-router-dom";
import authService from "../../../services/authService";
import { NAVIGATION, APP_CONFIG } from "../../../config";
import {
  getCurrentRole,
  getCurrentUserName,
  getNavigationForRole,
} from "../../../utils/roleAccess";

import MenuIcon from "@mui/icons-material/Menu";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import LogoutIcon from "@mui/icons-material/Logout";
import BoltIcon from "@mui/icons-material/Bolt";
import NotificationBell from "../NotificationBell";
import SiteSelector from "./SiteSelector";
import ChatBot from "../../chat/ChatBot";
import logo from "../../../assets/logo.png";
// import SiteSelector from "./SiteSelector";

/**
 * AppLayout component
 * Provides the main shell for the application including the responsive
 * navigation drawer, top app bar (with user profile and notifications),
 * and the main content area.
 *
 * @module AppLayout
 */

const DRAWER_WIDTH = 260;
const COLLAPSED_WIDTH = 72;
const TOPBAR_HEIGHT = 64;

/**
 * Main application layout wrapper
 * @param {Object} props
 * @param {React.ReactNode} props.children - Route component to render in the main content area
 * @returns {JSX.Element}
 */
const AppLayout = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenus, setOpenMenus] = useState({
    revenue:
      location.pathname.startsWith("/revenue") ||
      location.pathname.startsWith("/billing-intelligence"),
  });
  const activeRoute = location.pathname.split("/")[1];

  // Get current user info
  const currentRole = getCurrentRole();
  const currentUserName = getCurrentUserName();
  const filteredNavigation = getNavigationForRole(NAVIGATION);

  const ROLE_LABELS = {
    SUPER_ADMIN: "Super Admin",
    COMPANY_ADMIN: "Company Admin",
    MANAGER: "Manager",
    SUPPORT: "Support",
    ENGINEER: "Engineer",
    CUSTOMER: "Customer",
  };

  const ROLE_COLORS = {
    SUPER_ADMIN: { bg: "#ede9fe", color: "#6d28d9" },
    COMPANY_ADMIN: { bg: "#ede9fe", color: "#6d28d9" },
    MANAGER: { bg: "#dbeafe", color: "#1e40af" },
    SUPPORT: { bg: "#fef9c3", color: "#854d0e" },
    ENGINEER: { bg: "#dcfce7", color: "#166534" },
    CUSTOMER: { bg: "#f1f5f9", color: "#475569" },
  };

  const drawerWidth = isMobile
    ? DRAWER_WIDTH
    : collapsed
      ? COLLAPSED_WIDTH
      : DRAWER_WIDTH;
  const roleColor = ROLE_COLORS[currentRole] || ROLE_COLORS.ENGINEER;

  const handleLogout = () => {
    authService
      .logout()
      .then(() => navigate("/"))
      .catch(() => navigate("/", { replace: true }));
  };

  const handleNavClick = (segment) => {
    navigate(`/${segment}`);

    if (isMobile) {
      setMobileOpen(false);
    }
  };
  const handleMenuToggle = (segment) => {
    setOpenMenus((prev) => ({
      ...prev,
      [segment]: !prev[segment],
    }));
  };

  // ═══════════════ SIDEBAR CONTENT ═══════════════
  const sidebarContent = (
    <>
      {/* Logo Section */}
      <Box
        sx={{
          height: TOPBAR_HEIGHT,
          display: "flex",
          alignItems: "center",
          px: !isMobile && collapsed ? 1.5 : 2.5,
          gap: 1.5,
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          flexShrink: 0,
        }}
      >
        <Box
          sx={{
            height: 55,
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
            backgroundColor: "#ffffff",
            borderRadius: "9px", // Gives it a modern, soft card look
            transition: "all 0.3s ease",
            boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)", // Subtle shadow
          }}
        >
          <Box
            component="img"
            src={logo}
            alt="CSTech Logo"
            fetchPriority="high"
            sx={{
              height: "100%",
              width: "100%",
              objectFit: "contain",
              p: 0.5, // Internal padding for breathing room
              objectPosition: "center",
            }}
          />
        </Box>
      </Box>

      {/* Nav Items */}
      <Box sx={{ flex: 1, overflowY: "auto", overflowX: "hidden", py: 1.5 }}>
        <List sx={{ px: 1.5 }}>
          {filteredNavigation.map((item, index) => {
            const isActive = activeRoute === item.segment;
            const IconComponent = item.icon;
            if (item.children) {
              return (
                <Box key={item.segment}>
                  <ListItemButton
                    onClick={() => handleMenuToggle(item.segment)}
                    sx={{
                      mb: 0.5,
                      borderRadius: "10px",
                      minHeight: 44,
                      px: !isMobile && collapsed ? 1.5 : 2,
                      justifyContent:
                        !isMobile && collapsed ? "center" : "flex-start",
                      color: "rgba(148,163,184,0.9)",

                      "&:hover": {
                        backgroundColor: "rgba(255,255,255,0.05)",
                        color: "#e2e8f0",
                      },
                    }}
                  >
                    <ListItemIcon
                      sx={{
                        minWidth: !isMobile && collapsed ? 0 : 36,
                        color: "inherit",
                        justifyContent: "center",
                      }}
                    >
                      <IconComponent sx={{ fontSize: 20 }} />
                    </ListItemIcon>

                    {(isMobile || !collapsed) && (
                      <>
                        <ListItemText
                          primary={item.title}
                          primaryTypographyProps={{
                            fontSize: "0.85rem",
                            fontWeight: 500,
                          }}
                        />

                        {openMenus[item.segment] ? (
                          <ExpandLessIcon fontSize="small" />
                        ) : (
                          <ExpandMoreIcon fontSize="small" />
                        )}
                      </>
                    )}
                  </ListItemButton>

                  <Collapse
                    in={openMenus[item.segment]}
                    timeout="auto"
                    unmountOnExit
                  >
                    <List disablePadding>
                      {item.children.map((child) => {
                        const isChildActive = activeRoute === child.segment;

                        return (
                          <ListItemButton
                            key={child.segment}
                            selected={isChildActive}
                            onClick={() => handleNavClick(child.segment)}
                            sx={{
                              pl: 6,
                              py: 0.7,
                              color: isChildActive
                                ? "#60a5fa"
                                : "rgba(148,163,184,0.9)",

                              bgcolor: isChildActive
                                ? "rgba(37,99,235,0.15)"
                                : "transparent",

                              "&:hover": {
                                bgcolor: "rgba(255,255,255,0.05)",
                              },
                            }}
                          >
                            <ListItemText
                              primary={child.title}
                              primaryTypographyProps={{
                                fontSize: "0.8rem",
                                fontWeight: isChildActive ? 600 : 500,
                              }}
                            />
                          </ListItemButton>
                        );
                    })}
                  </List>
                </Collapse>
              </Box>
            );
          }
            return (
              <Tooltip
                key={item.segment}
                title={!isMobile && collapsed ? item.title : ""}
                placement="right"
                arrow
              >
                <ListItemButton
                  onClick={() => handleNavClick(item.segment)}
                  className={`animate-fade-in-left stagger-${index + 1}`}
                  sx={{
                    mb: 0.5,
                    borderRadius: "10px",
                    minHeight: 44,
                    px: !isMobile && collapsed ? 1.5 : 2,
                    justifyContent:
                      !isMobile && collapsed ? "center" : "flex-start",
                    backgroundColor: isActive
                      ? "rgba(37, 99, 235, 0.15)"
                      : "transparent",
                    color: isActive ? "#60a5fa" : "rgba(148, 163, 184, 0.9)",
                    position: "relative",
                    overflow: "hidden",
                    transition: "all 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
                    "&::before": isActive
                      ? {
                          content: '""',
                          position: "absolute",
                          left: 0,
                          top: "20%",
                          bottom: "20%",
                          width: 3,
                          borderRadius: "0 4px 4px 0",
                          background: "#2563eb",
                        }
                      : {},
                    "&:hover": {
                      backgroundColor: isActive
                        ? "rgba(37, 99, 235, 0.2)"
                        : "rgba(255, 255, 255, 0.05)",
                      color: isActive ? "#60a5fa" : "#e2e8f0",
                      transform: "translateX(2px)",
                    },
                  }}
                >
                  <ListItemIcon
                    sx={{
                      minWidth: !isMobile && collapsed ? 0 : 36,
                      color: "inherit",
                      justifyContent: "center",
                    }}
                  >
                    <IconComponent sx={{ fontSize: 20 }} />
                  </ListItemIcon>
                  {(isMobile || !collapsed) && (
                    <ListItemText
                      primary={item.title}
                      primaryTypographyProps={{
                        fontSize: "0.85rem",
                        fontWeight: isActive ? 600 : 500,
                      }}
                    />
                  )}
                </ListItemButton>
              </Tooltip>
            );
          })}
        </List>
      </Box>

      {/* Collapse Toggle (desktop only) + User Section */}
      <Box
        sx={{ borderTop: "1px solid rgba(255,255,255,0.06)", flexShrink: 0 }}
      >
        {/* Collapse Button — desktop only */}
        {!isMobile && (
          <Box
            sx={{
              display: "flex",
              justifyContent: collapsed ? "center" : "flex-end",
              px: 1.5,
              py: 1,
            }}
          >
            <IconButton
              size="small"
              onClick={() => setCollapsed((p) => !p)}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              sx={{
                color: "rgba(148, 163, 184, 0.6)",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: "8px",
                width: 28,
                height: 28,
                transition: "all 0.2s ease",
                "&:hover": {
                  color: "#e2e8f0",
                  backgroundColor: "rgba(255,255,255,0.05)",
                },
              }}
            >
              {collapsed ? (
                <ChevronRightIcon sx={{ fontSize: 16 }} />
              ) : (
                <ChevronLeftIcon sx={{ fontSize: 16 }} />
              )}
            </IconButton>
          </Box>
        )}

        {/* User Info */}
        {(isMobile || !collapsed) && (
          <Box
            sx={{
              px: 2,
              pb: 2,
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              animation: "fadeIn 0.3s ease",
            }}
          >
            <Avatar
              sx={{
                width: 34,
                height: 34,
                bgcolor: "#2563eb",
                fontSize: "0.85rem",
                fontWeight: 700,
              }}
            >
              {currentUserName.charAt(0).toUpperCase()}
            </Avatar>
            <Box sx={{ overflow: "hidden" }}>
              <Typography
                sx={{
                  color: "#e2e8f0",
                  fontSize: "0.8rem",
                  fontWeight: 600,
                  lineHeight: 1.3,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {currentUserName}
              </Typography>
              <Typography
                sx={{
                  color: "rgba(148, 163, 184, 0.7)",
                  fontSize: "0.65rem",
                  fontWeight: 500,
                }}
              >
                {ROLE_LABELS[currentRole] || currentRole}
              </Typography>
            </Box>
          </Box>
        )}
      </Box>
    </>
  );

  return (
    <Box
      sx={{
        display: "flex",
        width: "100vw",
        height: "100vh",
        overflow: "hidden",
      }}
    >
      {/* ═══════════════ SIDEBAR ═══════════════ */}
      {isMobile ? (
        /* Mobile: temporary overlay drawer */
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{
            "& .MuiDrawer-paper": {
              width: DRAWER_WIDTH,
              boxSizing: "border-box",
              backgroundColor: "#0f172a",
              borderRight: "none",
            },
          }}
        >
          {sidebarContent}
        </Drawer>
      ) : (
        /* Desktop: permanent collapsible drawer */
        <Drawer
          variant="permanent"
          sx={{
            width: drawerWidth,
            flexShrink: 0,
            "& .MuiDrawer-paper": {
              width: drawerWidth,
              boxSizing: "border-box",
              backgroundColor: "#0f172a",
              borderRight: "none",
              overflow: "hidden",
              transition: "width 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
            },
          }}
        >
          {sidebarContent}
        </Drawer>
      )}

      {/* ═══════════════ MAIN AREA ═══════════════ */}
      <Box
        sx={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          width: "100%",
          minWidth: 0,
        }}
      >
        {/* ═══════════════ TOPBAR ═══════════════ */}
        <AppBar
          position="static"
          elevation={0}
          sx={{
            backgroundColor: "#ffffff",
            borderBottom: "1px solid #e2e8f0",
            zIndex: 10,
            height: TOPBAR_HEIGHT,
            minHeight: TOPBAR_HEIGHT,
          }}
        >
          <Toolbar
            sx={{
              justifyContent: "space-between",
              px: { xs: 1.5, sm: 3 },
              height: TOPBAR_HEIGHT,
              minHeight: `${TOPBAR_HEIGHT}px !important`,
            }}
          >
            {/* LEFT */}
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              {/* Hamburger — mobile only */}
              {isMobile && (
                <IconButton
                  onClick={() => setMobileOpen(true)}
                  aria-label="Open navigation menu"
                  sx={{ color: "#64748b" }}
                >
                  <MenuIcon />
                </IconButton>
              )}

              {!location.pathname.startsWith("/analytics") &&
                !location.pathname.startsWith("/billing-intelligence") &&
                !location.pathname.startsWith("/sites/") &&
                ![
                  "/sites",
                  "/sites/",
                  "/alerts",
                  "/alerts/",
                  "/chargers",
                  "/chargers/",
                ].includes(location.pathname) && <SiteSelector />}
            </Box>

            {/* RIGHT */}
            <Box display="flex" alignItems="center" gap={{ xs: 0.5, sm: 1.5 }}>
              <NotificationBell />

              <Divider
                orientation="vertical"
                flexItem
                sx={{
                  mx: 0.5,
                  borderColor: "#e2e8f0",
                  display: { xs: "none", sm: "block" },
                }}
              />

              {/* User info — hide name on very small screens */}
              <Box display="flex" alignItems="center" gap={1}>
                <Avatar
                  sx={{
                    width: 34,
                    height: 34,
                    bgcolor: "#2563eb",
                    fontSize: "0.85rem",
                    fontWeight: 700,
                    transition: "transform 0.2s ease",
                    "&:hover": { transform: "scale(1.05)" },
                  }}
                >
                  {currentUserName.charAt(0).toUpperCase()}
                </Avatar>
                <Box
                  sx={{
                    display: { xs: "none", sm: "flex" },
                    flexDirection: "column",
                    alignItems: "flex-start",
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: "0.8rem",
                      fontWeight: 600,
                      color: "#0f172a",
                      lineHeight: 1.3,
                    }}
                  >
                    {currentUserName}
                  </Typography>
                  <Chip
                    label={ROLE_LABELS[currentRole] || currentRole}
                    size="small"
                    sx={{
                      height: 18,
                      fontSize: "0.6rem",
                      fontWeight: 700,
                      bgcolor: roleColor.bg,
                      color: roleColor.color,
                      letterSpacing: "0.02em",
                    }}
                  />
                </Box>
              </Box>

              <Button
                variant="outlined"
                size="small"
                onClick={handleLogout}
                startIcon={<LogoutIcon sx={{ fontSize: "16px !important" }} />}
                aria-label="Logout"
                sx={{
                  ml: 0.5,
                  borderColor: "#e2e8f0",
                  color: "#64748b",
                  fontSize: "0.8rem",
                  px: { xs: 1, sm: 1.5 },
                  py: 0.5,
                  borderRadius: "8px",
                  transition: "all 0.2s ease",
                  // Hide text on very small screens, keep icon
                  "& .MuiButton-startIcon": { mr: { xs: 0, sm: 1 } },
                  "&:hover": {
                    borderColor: "#dc2626",
                    color: "#dc2626",
                    backgroundColor: "#fef2f2",
                    transform: "translateY(-1px)",
                  },
                }}
              >
                <Box
                  component="span"
                  sx={{ display: { xs: "none", sm: "inline" } }}
                >
                  Logout
                </Box>
              </Button>
            </Box>
          </Toolbar>
        </AppBar>

                {/* ═══════════════ MAIN CONTENT ═══════════════ */}
                <Box
                    component="main"
                    className="page-enter"
                    sx={{
                        flex: 1,
                        backgroundColor: "#f8fafc",
                        display: 'flex',
                        flexDirection: 'column',
                        overflow: 'auto',
                        minWidth: 0,
                        minHeight: 0,
                    }}
                >
                    {children}
                </Box>
                <ChatBot />
            </Box>
        </Box>
    );
};

export default AppLayout;
