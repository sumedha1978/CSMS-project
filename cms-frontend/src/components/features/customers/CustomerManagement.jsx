import { useState, useEffect, useMemo } from "react";
import { Box, Typography } from "@mui/material";
import RefreshIcon from "@mui/icons-material/Refresh";
import toast from "react-hot-toast";
import customerService from "../../../services/customers/customerService";
import { handleApiError } from "../../../utils/errorHandler";
import CustomerStatsCards from "./CustomerStatsCards";
import CustomerSearch from "./CustomerSearch";
import CustomerTable from "./CustomerTable";
import CustomerDetailDrawer from "./CustomerDetailDrawer";
import { useSiteContext } from "../../../contexts/SiteContext";

const ITEMS_PER_PAGE = 10;

/** Customer Management page */
export default function CustomerManagement() {
  // State
  const [customers, setCustomers] = useState([]); // Stats data
  const [paginatedCustomers, setPaginatedCustomers] = useState([]); // Page data
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");

  // Site Context
  const { selectedSiteId } = useSiteContext();

  const [orderBy, setOrderBy] = useState("registrationDate");
  const [order, setOrder] = useState("desc");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [billingData, setBillingData] = useState(null);
  const [billingLoading, setBillingLoading] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);

  // Fetch
  const fetchAllForStats = async () => {
    try {
      const data = await customerService.getAllCustomers();
      const customerList = Array.isArray(data) ? data : data?.data || [];
      setCustomers(customerList);
    } catch (error) {
      console.error("Failed to fetch customers stats", error);
    }
  };

  const fetchPage = async (showToast = false) => {
    setLoading(true);
    try {
      const payload = {
        page: page - 1,
        size: ITEMS_PER_PAGE,
        keyword: search,
        sortBy: orderBy,
        sortDirection: order.toUpperCase(),
      };

      const response = await customerService.searchCustomers(payload);
      setPaginatedCustomers(response.content || []);
      setTotalPages(response.totalPages || 0);
      setTotalElements(response.totalElements || 0);

      if (showToast) toast.success("Customers refreshed");
    } catch (error) {
      handleApiError(error, "Failed to fetch customers page");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Debounce fetch changes
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchPage();
    }, 300);
    return () => clearTimeout(timer);
  }, [search, page, orderBy, order, selectedSiteId]);

  // Fetch on Mount
  useEffect(() => {
    fetchAllForStats();
  }, [selectedSiteId]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchAllForStats();
    fetchPage(true);
  };

  // Detail drawer
  const handleViewCustomer = async (customer) => {
    setSelectedCustomer(customer);
    setDetailOpen(true);
    setBillingLoading(true);
    setBillingData(null);
    try {
      const billing = await customerService.getCustomerBilling(customer.id);
      setBillingData(billing);
    } catch {
      setBillingData({ totalEnergyKwh: 0, totalAmount: 0, invoices: [] });
    } finally {
      setBillingLoading(false);
    }
  };

  const handleCloseDetail = () => {
    setDetailOpen(false);
    setSelectedCustomer(null);
    setBillingData(null);
  };

  // Sorting
  const handleSort = (property) => {
    setOrder(orderBy === property && order === "asc" ? "desc" : "asc");
    setOrderBy(property);
    setPage(1); // Reset page on sort change
  };

  // Computed stats
  const stats = useMemo(() => {
    const active = customers.filter((c) => c.status === "ACTIVE").length;
    const thisMonth = customers.filter((c) => {
      if (!c.registrationDate) return false;
      const d = new Date(c.registrationDate);
      const now = new Date();
      return (
        d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
      );
    }).length;
    return { total: customers.length, active, thisMonth };
  }, [customers]);

  // Render
  return (
    <Box sx={{ p: 2, display: "flex", flexDirection: "column", gap: 2 }}>
      {/* Header */}
      <Box
        className="animate-fade-in-down"
        display="flex"
        justifyContent="space-between"
        alignItems="center"
      >
        <Box>
          <Typography
            variant="h4"
            sx={{
              fontWeight: 800,
              color: "#0f172a",
              letterSpacing: "-0.02em",
              lineHeight: 1.2,
            }}
          >
            Customer Management
          </Typography>
          <Typography sx={{ color: "#64748b", fontSize: "0.875rem", mt: 0.3 }}>
            View customer profiles, billing history, and activity
          </Typography>
        </Box>
        <Box
          onClick={handleRefresh}
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            px: 2,
            py: 0.8,
            borderRadius: "10px",
            border: "1px solid #e2e8f0",
            backgroundColor: "#fff",
            color: "#64748b",
            cursor: "pointer",
            transition: "all 0.25s ease",
            "&:hover": {
              borderColor: "#cbd5e1",
              color: "#1e293b",
              backgroundColor: "#f1f5f9",
              transform: "translateY(-1px)",
            },
          }}
        >
          <RefreshIcon
            sx={{
              fontSize: 18,
              animation: refreshing ? "rotate 1s linear infinite" : "none",
            }}
          />
          <Typography sx={{ fontSize: "0.82rem", fontWeight: 600 }}>
            Refresh
          </Typography>
        </Box>
      </Box>

      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 1.5,
        }}
      >
        <CustomerStatsCards stats={stats} loading={loading} />

        {/* <CustomerSearch
                value={search}
                onChange={(searchValue) => { setSearch(searchValue); setPage(1); }}
            /> */}

        <CustomerTable
          customers={paginatedCustomers}
          loading={loading}
          orderBy={orderBy}
          order={order}
          onSort={handleSort}
          page={page}
          totalPages={totalPages}
          onPageChange={setPage}
          onView={handleViewCustomer}
          value={search}
          onSearchChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
        />
      </Box>

      <CustomerDetailDrawer
        open={detailOpen}
        customer={selectedCustomer}
        billingData={billingData}
        billingLoading={billingLoading}
        onClose={handleCloseDetail}
      />
    </Box>
  );
}
