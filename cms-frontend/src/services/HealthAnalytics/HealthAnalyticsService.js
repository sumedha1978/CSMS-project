import api from "../axiosConfig";
import { logError } from "../../utils/errorHandler";

const BASE_URL = "api/analytics";

class HealthAnalyticsService {
  /**
   * Get Health analytics cards summary.
   * GET /api/analytics/health-cards
   */
  async getHealthAnalyticsCards(siteId, startDate, endDate) {
    try {
      let params = {};
      if (typeof siteId === "object" && siteId !== null) {
        params = { ...siteId };
      } else {
        if (siteId !== undefined && siteId !== null) params.siteId = siteId;
        if (startDate !== undefined && startDate !== null)
          params.startDate = startDate;
        if (endDate !== undefined && endDate !== null) params.endDate = endDate;
      }
      const response = await api.get(`${BASE_URL}/health-cards`, { params });
      return response.data;
    } catch (error) {
      logError("HealthAnalytics.getHealthAnalyticsCards", error);
      throw error;
    }
  }

  /**
   * Get health trends for a specific date range
   * GET /api/analytics/health-trend
   */
  async getHealthTrend(siteId, startDate, endDate, days = null) {
    try {
      let params = {};
      if (typeof siteId === "object" && siteId !== null) {
        params = { ...siteId };
      } else {
        if (siteId !== undefined && siteId !== null) params.siteId = siteId;
        if (startDate !== undefined && startDate !== null) params.startDate = startDate;
        if (endDate !== undefined && endDate !== null) params.endDate = endDate;
        if (days !== undefined && days !== null) params.days = days;
      }
      const response = await api.get(`${BASE_URL}/health-trend`, { params });
      return response.data;
    } catch (error) {
      logError("HealthAnalytics.getHealthTrend", error);
      throw error;
    }
  }

  /**
   * Get health vs revenue graph data
   * GET /api/analytics/health-vs-revenue
   */
  async getHealthvsRevenue(siteId, startDate, endDate, days = null) {
    try {
      let params = {};

      if (typeof siteId === "object" && siteId !== null) {
        params = { ...siteId };
      } else {
        if (siteId !== undefined && siteId !== null) {
          params.siteId = siteId;
        }
        if (startDate !== undefined && startDate !== null) {
          params.startDate = startDate;
        }
        if (endDate !== undefined && endDate !== null) {
          params.endDate = endDate;
        }
        if (days !== undefined && days !== null) {
          params.days = days;
        }
      }

      console.log("Health vs Revenue API params:", params);

      const response = await api.get(`${BASE_URL}/health-vs-revenue`, {
        params,
      });

      return response.data;
    } catch (error) {
      logError("HealthAnalytics.getHealthvsRevenue", error);
      throw error;
    }
  }

  /**
   * Get Data for top issues affecting sites
   * GET /api/analytics/top-issues
   */
  async getTopIssues(
    siteId,
    startDateOrOptions,
    endDateOrPage,
    pageOrSize,
    size,
  ) {
    try {
      let params = {};
      if (
        typeof startDateOrOptions === "object" &&
        startDateOrOptions !== null
      ) {
        params = {
          ...startDateOrOptions,
          page: endDateOrPage ?? 0,
          size: pageOrSize ?? 6,
        };
      } else {
        params = { page: 0, size: 6 };
        if (startDateOrOptions !== undefined && startDateOrOptions !== null)
          params.startDate = startDateOrOptions;
        if (endDateOrPage !== undefined && endDateOrPage !== null)
          params.endDate = endDateOrPage;
        params.page = pageOrSize ?? 0;
        params.size = size ?? 6;
      }
      if (siteId !== undefined && siteId !== null && params.siteId === undefined) {
        params.siteId = siteId;
      }
      const response = await api.get(`${BASE_URL}/top-issues`, { params });
      return response.data;
    } catch (error) {
      logError("HealthAnalytics.getTopIssues", error);
      throw error;
    }
  }

  /**
   * Get Diagnostic health overview summary
   * GET /api/analytics/health-overview
   */
  async getHealthOverview(siteId, startDateOrOptions, endDate) {
    try {
      let params = {};
      if (
        typeof startDateOrOptions === "object" &&
        startDateOrOptions !== null
      ) {
        params = { ...startDateOrOptions };
      } else {
        if (startDateOrOptions !== undefined && startDateOrOptions !== null)
          params.startDate = startDateOrOptions;
        if (endDate !== undefined && endDate !== null) params.endDate = endDate;
      }
      if (siteId !== undefined && siteId !== null && params.siteId === undefined) {
        params.siteId = siteId;
      }
      const response = await api.get(`${BASE_URL}/health-overview`, { params });
      return response.data;
    } catch (error) {
      logError("HealthAnalytics.getHealthOverview", error);
      throw error;
    }
  }

  /**
   * Get Utilization Heatmap hourly density data
   * GET /api/analytics/utilization-heatmap
   */
  async getUtilizationHeatmap(siteId, startDateOrOptions, endDate) {
    try {
      let params = {};
      if (
        typeof startDateOrOptions === "object" &&
        startDateOrOptions !== null
      ) {
        params = { ...startDateOrOptions };
      } else {
        if (startDateOrOptions !== undefined && startDateOrOptions !== null)
          params.startDate = startDateOrOptions;
        if (endDate !== undefined && endDate !== null) params.endDate = endDate;
      }
      if (siteId !== undefined && siteId !== null && params.siteId === undefined) {
        params.siteId = siteId;
      }
      const response = await api.get(`${BASE_URL}/utilization-heatmap`, {
        params,
      });
      return response.data;
    } catch (error) {
      logError("HealthAnalytics.getUtilizationHeatmap", error);
      throw error;
    }
  }

  /**
   * Get Alerts Data for all sites
   * GET /api/analytics/sites-alerts-summary
   */
  async getAlertsbySitesSummary(options = {}) {
    try {
      const params =
        typeof options === "object" ? { ...options } : { days: options };
      const response = await api.get(`${BASE_URL}/sites-alerts-summary`, {
        params,
      });
      return response.data;
    } catch (error) {
      logError("HealthAnalytics.getAlertsbySitesSummary", error);
      throw error;
    }
  }

  /**
   * Get site infrastructure telemetry
   * POST /api/v1/sites/telemetry/infrastructure
   */
  async getInfrastructureTelemetry(options = {}) {
    try {
      const queryParams = {
        page: options.page !== undefined ? options.page : 0,
        size: options.size !== undefined ? options.size : 100,
        sortBy: options.sortBy || "createdAt",
        sortDirection: options.sortDirection || "DESC",
      };

      if (options.startDate) queryParams.startDate = options.startDate;
      if (options.endDate) queryParams.endDate = options.endDate;
      if (options.days !== undefined && options.days !== null) {
        queryParams.days = options.days;
      }
      if (options.keyword) queryParams.keyword = options.keyword;
      if (options.search) queryParams.keyword = options.search;

      const response = await api.post(
        "/api/v1/sites/telemetry/infrastructure",
        {},
        { params: queryParams },
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching infrastructure telemetry:", error);
      throw error;
    }
  }
  /**
   * GET /api/analytics/sites-alerts-summary
   *
   * Today:
   * ?days=0
   *
   * Custom date:
   * ?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
   */
  async getSitesAlertsSummary(params = {}) {
    try {
      const res = await api.get("/api/analytics/sites-alerts-summary", {
        params,
      });

      const data = res.data;

      return Array.isArray(data) ? data : data?.data || [];
    } catch (error) {
      logError("SiteOverviewService.getSitesAlertsSummary", error);
      throw error;
    }
  }
 
}

const healthAnalyticsService = new HealthAnalyticsService();
export default healthAnalyticsService;
