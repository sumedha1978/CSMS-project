import api from "./axiosConfig";
import { logError } from "../utils/errorHandler";
import { getUserTimezone } from "../utils/dateUtils";

const kpiService = {
  async getEnergyConsumption(param1, param2, param3) {
    try {
      const timezone = getUserTimezone();

      let days = null;
      let siteId = null;
      let startDate = null;
      let endDate = null;

      if (typeof param1 === "number" || (typeof param1 === "string" && !isNaN(Number(param1)) && !param1.includes("-"))) {
        days = Number(param1);
        siteId = param2;
      } else if (typeof param1 === "object" && param1 !== null) {
        siteId = param1.siteId;
        startDate = param1.startDate;
        endDate = param1.endDate;
        days = param1.days;
      } else {
        siteId = param1;
        startDate = param2;
        endDate = param3;
      }

      const url =
        siteId && siteId !== "ALL"
          ? `api/kpi/site/${siteId}/energy-consumption`
          : "api/kpi/energy-consumption";

      const params = { timezone };
      if (days !== null && days !== undefined) {
        params.days = days;
      }
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const response = await api.get(url, { params });
      const data = response.data;

      const raw = response.data;
      if (Array.isArray(raw)) return raw;
      if (Array.isArray(raw?.data)) return raw.data;

      const list =
        days === 0 || days === 1 || !days
          ? raw?.todayHourlyConsumption ||
            raw?.data?.todayHourlyConsumption ||
            raw?.dailyConsumption ||
            raw?.data?.dailyConsumption
          : raw?.dailyConsumption || raw?.data?.dailyConsumption;

      if (Array.isArray(list)) return list;
      return list ? [list] : [];
    } catch (error) {
      logError("KpiService.getEnergyConsumption", error);
      throw error;
    }
  },
};

export default kpiService;