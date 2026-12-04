import api from "../axiosConfig";

const billingIntelligenceService = {
  async getRevenueSummary(payload) {
    const response = await api.post(
      "/api/revenue-intelligence/summary",
      payload,
    );
    return response.data;
  },

  // Site Revenue Share
  async getSiteRevenueShare(payload) {
    const response = await api.post(
      "/api/revenue-intelligence/site-revenue-share",
      payload
    );
    return response.data;
  },

  //Hierarchy Tree
  async getHierarchyTree(payload){
    const response = await api.post(
      "/api/revenue-intelligence/hierarchy/tree",
      payload
    );
    return response.data;
  },

  //Hierarchy Details
  async getHierarchyDetails(payload){
    const response = await api.post(
     "/api/revenue-intelligence/hierarchy/details",
     payload
    );
    return response.data;
  },
};

export default billingIntelligenceService;
