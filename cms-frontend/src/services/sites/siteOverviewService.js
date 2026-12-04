import api from "../axiosConfig";
import { logError } from "../../utils/errorHandler";
import authService, { decodeJwt } from "../authService";

/**
 * Site Overview Service
 * Provides methods for all site-overview telemetry & site-scoped APIs.
 */
class SiteOverviewService {
  /**
   * Extract companyId from the current JWT token.
   * The backend JWT contains a `cid` claim for company ID.
   * @returns {number|null}
   */
  getCompanyId() {
    try {
      const token = authService.getToken();
      if (!token) return null;
      const decoded = decodeJwt(token);
      return decoded?.cid || null;
    } catch {
      return null;
    }
  }

  // ─── Site Overview Telemetry ──────────────────────────────────────────────

  /** GET /api/v1/sites/telemetry/overview — KPI summary */
  async getOverview(params = {}) {
    try {
      const res = await api.get("/api/v1/sites/telemetry/overview", { params });
      return res.data?.data || res.data || {};
    } catch (error) {
      logError("SiteOverviewService.getOverview", error);
      throw error;
    }
  }

  /**
   * POST /api/v1/sites/telemetry/infrastructure — per-site breakdown
   * Supports query parameters for pagination/sorting and request body for filtering.
   *
   * @param {Object|number} queryParamsOrDays - Query params { page, size, sortBy, sortDirection } OR legacy days number
   * @param {Object} filterPayload - Filter criteria { siteName, siteCode, siteType, operatorType, city, state, country, status, days }
   */
  async getInfrastructure(queryParamsOrDays = {}, filterPayload = {}) {
    try {
      let params = {};
      let body = {};

      if (typeof queryParamsOrDays === "number") {
        body.days = queryParamsOrDays;
      } else {
        params = { ...queryParamsOrDays };
        body = { ...filterPayload };
        if (body.status && body.status !== "all") {
          params.status = body.status;
          delete body.status;
        }
      }

      const res = await api.post(
        "/api/v1/sites/telemetry/infrastructure",
        body,
        { params },
      );
      const responseData = res.data;
      return responseData?.data ?? responseData ?? {};
    } catch (error) {
      logError("SiteOverviewService.getInfrastructure", error);
      throw error;
    }
  }

  /** GET /api/v1/sites/telemetry/health-ranking — site health scores */
  async getHealthRanking(params = {}) {
    try {
      const res = await api.get("/api/v1/sites/telemetry/health-ranking", {
        params,
      });
      const data = res.data;
      return Array.isArray(data) ? data : data?.data || [];
    } catch (error) {
      logError("SiteOverviewService.getHealthRanking", error);
      throw error;
    }
  }

  /** GET /api/v1/sites/telemetry/distribution — charger locations per site */
  async getDistribution(params = {}) {
    try {
      const res = await api.get("/api/v1/sites/telemetry/distribution", {
        params,
      });
      const data = res.data;
      return Array.isArray(data) ? data : data?.data || [];
    } catch (error) {
      logError("SiteOverviewService.getDistribution", error);
      throw error;
    }
  }
   /**
   * Get energy trend data for a specific site
   *
   * GET /api/v1/sites/telemetry/{siteId}/energy-trend
   *
   * Today:
   * ?days=0
   *
   * Historical:
   * ?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
   */
  async getEnergyTrend(siteId, options = {}) {
    try {
      const params = {};

      if (typeof options === "number") {
        params.days = options;
      } else if (typeof options === "object" && options !== null) {
        if (options.days !== undefined && options.days !== null) {
          params.days = options.days;
        }

        if (options.startDate) {
          params.startDate = options.startDate;
        }

        if (options.endDate) {
          params.endDate = options.endDate;
        }
      }

      const response = await api.get(
        `/api/v1/sites/telemetry/${siteId}/energy-trend`,
        {
          params,
        },
      );

      return response.data;
    } catch (error) {
      logError("HealthAnalytics.getEnergyTrend", error);
      throw error;
    }
  }

  /**
   * GET /api/kpi/energy-consumption
   *
   * Global energy consumption KPI.
   *
   * @param {number|Object|string} startDateOrParams
   * - number: days
   * - object: { startDate, endDate }
   * - string: startDate
   * @param {string} endDate
   */
  async getEnergyConsumption(startDateOrParams, endDate) {
    try {
      let params = {};

      if (typeof startDateOrParams === "object" && startDateOrParams !== null) {
        params = { ...startDateOrParams };
      } else if (typeof startDateOrParams === "string") {
        params = {
          startDate: startDateOrParams,
        };

        if (endDate) {
          params.endDate = endDate;
        }
      } else if (typeof startDateOrParams === "number") {
        params = {
          days: startDateOrParams,
        };
      }

      const res = await api.get("/api/kpi/energy-consumption", { params });

      const data = res.data;

      return Array.isArray(data) ? data : data?.data || [];
    } catch (error) {
      logError("SiteOverviewService.getEnergyConsumption", error);
      throw error;
    }
  }

  /**
   * GET /api/kpi/energy-forecast or /api/kpi/site/{siteId}/energy-forecast
   *
   * Energy forecast KPI.
   */
  async getEnergyForecast(siteId, daysOrParams) {
    try {
      let params = {};
      if (typeof daysOrParams === "object" && daysOrParams !== null) {
        params = { ...daysOrParams };
      } else if (typeof daysOrParams === "number") {
        params = { days: daysOrParams };
      }
      const url =
        siteId && siteId !== "ALL"
          ? `/api/kpi/site/${siteId}/energy-forecast`
          : "/api/kpi/energy-forecast";
      const res = await api.get(url, { params });
      const data = res.data;
      return Array.isArray(data) ? data : data?.data || [];
    } catch (error) {
      logError("SiteOverviewService.getEnergyForecast", error);
      throw error;
    }
  }

  /**
   * GET /api/kpi/energy-forecast
   *
   * Global energy forecast KPI.
   */
  async getGlobalEnergyForecast(startDateOrParams, endDate) {
    try {
      let params = {};

      if (typeof startDateOrParams === "object" && startDateOrParams !== null) {
        params = { ...startDateOrParams };
      } else if (typeof startDateOrParams === "string") {
        params = {
          startDate: startDateOrParams,
        };

        if (endDate) {
          params.endDate = endDate;
        }
      } else if (typeof startDateOrParams === "number") {
        params = {
          days: startDateOrParams,
        };
      }

      const res = await api.get("/api/kpi/energy-forecast", { params });

      const data = res.data;

      return Array.isArray(data) ? data : data?.data || [];
    } catch (error) {
      logError("SiteOverviewService.getGlobalEnergyForecast", error);
      throw error;
    }
  }

  /** GET /api/v1/sites/telemetry/health-degradation — sites with health drops */
  async getHealthDegradation(params = {}) {
    try {
      const res = await api.get("/api/v1/sites/telemetry/health-degradation", {
        params,
      });
      const data = res.data;
      return Array.isArray(data) ? data : data?.data || [];
    } catch (error) {
      logError("SiteOverviewService.getHealthDegradation", error);
      throw error;
    }
  }

  /**
   * GET /api/v1/sites/telemetry/{siteId}/health-trend
   * @param {number} siteId
   * @param {string|Object|number} [startDateOrParams] - Start date string, query params object { startDate, endDate }, or legacy days number
   * @param {string} [endDate] - End date string (when startDate is passed as 2nd param)
   */
  async getHealthTrend(siteId, startDateOrParams, endDate) {
    try {
      let params = {};
      if (typeof startDateOrParams === "object" && startDateOrParams !== null) {
        params = { ...startDateOrParams };
      } else if (typeof startDateOrParams === "string") {
        params = { startDate: startDateOrParams };
        if (endDate) params.endDate = endDate;
      } else if (typeof startDateOrParams === "number") {
        params = { days: startDateOrParams };
      }
      const res = await api.get(
        `/api/v1/sites/telemetry/${siteId}/health-trend`,
        {
          params,
        },
      );
      const data = res.data;
      return Array.isArray(data) ? data : data?.data || [];
    } catch (error) {
      logError("SiteOverviewService.getHealthTrend", error);
      throw error;
    }
  }

  // ─── Site-Scoped APIs ────────────────────────────────────────────────────

  /** GET /api/alerts/site/{siteId}/active */
  async getActiveAlertsBySite(siteId) {
    try {
      const res = await api.get(`/api/alerts/site/${siteId}/active`);
      const data = res.data;
      return Array.isArray(data) ? data : data?.data || [];
    } catch (error) {
      logError("SiteOverviewService.getActiveAlertsBySite", error);
      throw error;
    }
  }

  /** GET /api/alerts/active */
  async getActiveAlerts(params = {}) {
    try {
      const res = await api.get("/api/alerts/active", { params });
      const data = res.data;
      return Array.isArray(data) ? data : data?.data || [];
    } catch (error) {
      logError("SiteOverviewService.getActiveAlerts", error);
      throw error;
    }
  }

  // ─── Site CRUD ───────────────────────────────────────────────────────────

  /** GET /api/v1/sites — paginated list */
  async getAllSites(params = {}) {
    try {
      const companyId = this.getCompanyId();
      if (!companyId) throw new Error("Company ID not found in token");
      const res = await api.get("/api/v1/sites", { params });
      return res.data?.data || res.data || {};
    } catch (error) {
      logError("SiteOverviewService.getAllSites", error);
      throw error;
    }
  }

  /** POST /api/v1/companies/{companyId}/sites — create a site */
  async createSite(siteData) {
    try {
      const companyId = this.getCompanyId();
      if (!companyId) throw new Error("Company ID not found in token");
      const res = await api.post(`/api/v1/sites`, siteData);
      return res.data?.data || res.data || {};
    } catch (error) {
      logError("SiteOverviewService.createSite", error);
      throw error;
    }
  }
  /**
   * GET /api/alerts/summary/site/{siteId}
   *
   * Today:
   *   ?days=0
   *
   * Custom date:
   *   ?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
   */
  async getAlertSummary(siteId, params = {}) {
    try {
      const res = await api.get(`/api/alerts/summary/site/${siteId}`, {
        params,
      });

      return res.data?.data || res.data || {};
    } catch (error) {
      logError("SiteOverviewService.getAlertSummary", error);
      throw error;
    }
  }
  
}

const siteOverviewService = new SiteOverviewService();
export default siteOverviewService;
