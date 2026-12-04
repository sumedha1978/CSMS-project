import api from "../axiosConfig";

const siteService = {
  /**
   * Get all sites for a specific company (inferred or explicit).
   * If companyId is known, pass it. Otherwise, backend might use JWT.
   */
  async getAllSites(
    params = { page: 0, size: 10, sortBy: "createdAt", sortDirection: "DESC" },
  ) {
    const url = "/api/v1/sites";
    const response = await api.get(url, { params });
    const data = response.data;
    return Array.isArray(data) ? data : data?.data?.content;
  },

  async getSiteById(companyId, siteId) {
    const url = `/api/v1/sites/${siteId}`;
    const response = await api.get(url);
    return response.data?.data || response.data;
  },

  async createSite(companyId, data) {
    const url = `/api/v1/sites`;
    const response = await api.post(url, data);
    return response.data;
  },

  async updateSite(siteId, data) {
    const url = `/api/v1/sites/${siteId}`;
    const response = await api.put(url, data);
    return response.data;
  },

  async deleteSite(companyId, siteId) {
    const url = `/api/v1/sites/${siteId}`;
    const response = await api.delete(url);
    return response.data;
  },

  async getSiteInfrastructure(params = { days: 0 }) {
    const url = "/api/v1/sites/telemetry/infrastructure";
    const response = await api.post(url, params);
    const responseData = response.data;
    const dataObject = responseData?.data ?? responseData;

    if (dataObject && Array.isArray(dataObject.content)) {
      return dataObject.content;
    }
    if (Array.isArray(dataObject)) {
      return dataObject;
    }
    return [];
  },

  /**
   * Get historical utilization data for a site or global.
   * @param {object} params - { siteId, days }
   */
  async getHistoricalUtilization({ siteId, days, startDate, endDate }) {
    const url = "/api/v1/sites/telemetry/utilization";

    const params = {};

    if (siteId) params.siteId = siteId;

    // if date range is selected use it
    if (startDate && endDate) {
      params.startDate = startDate;
      params.endDate = endDate;
    } else {
      // otherwise today's data
      params.days = days ?? 0;
    }

    const response = await api.get(url, { params });

    return response.data?.data || response.data;
  },
};

export default siteService;
