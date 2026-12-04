/**
 * Dynamic Pricing Service (Mock Data & State Engine)
 * Powers all 9 sub-views of the Dynamic Pricing Module.
 */

// Initial Plans Mock Data
let initialPlans = [
  {
    id: "plan-1",
    name: "Peak Saver",
    description: "Tiered pricing for peak demand hours across urban charging locations",
    version: "v2",
    status: "ACTIVE",
    baseRate: 10,
    currency: "INR",
    scope: "LOCATION",
    siteCount: 22,
    sessionCount: 2458,
    revenue: 485000,
    profit: 172000,
    margin: 35.5,
    effectiveFrom: "2026-06-01",
    effectiveTo: "2026-12-31",
    createdBy: "Rahul Mehta",
    createdDate: "2026-05-20",
    lastUpdated: "2026-07-15",
  },
  {
    id: "plan-2",
    name: "Night Owl",
    description: "Discounted off-peak rates for overnight charging sessions",
    version: "v3",
    status: "ACTIVE",
    baseRate: 7,
    currency: "INR",
    scope: "GLOBAL",
    siteCount: 48,
    sessionCount: 5820,
    revenue: 920000,
    profit: 310000,
    margin: 33.7,
    effectiveFrom: "2026-01-01",
    effectiveTo: "2026-12-31",
    createdBy: "Priya Singh",
    createdDate: "2025-12-15",
    lastUpdated: "2026-06-01",
  },
  {
    id: "plan-3",
    name: "Weekend Special",
    description: "Special rate adjustments for highway and recreational sites on weekends",
    version: "v1",
    status: "ACTIVE",
    baseRate: 8,
    currency: "INR",
    scope: "SITE",
    siteCount: 12,
    sessionCount: 1245,
    revenue: 218000,
    profit: 74000,
    margin: 33.9,
    effectiveFrom: "2026-04-01",
    effectiveTo: "2026-09-30",
    createdBy: "Amit Kumar",
    createdDate: "2026-03-25",
    lastUpdated: "2026-04-01",
  },
  {
    id: "plan-4",
    name: "Corporate Fleet",
    description: "Dedicated pricing matrix for registered commercial fleet operators",
    version: "v2",
    status: "ACTIVE",
    baseRate: 9,
    currency: "INR",
    scope: "LOCATION",
    siteCount: 18,
    sessionCount: 3820,
    revenue: 650000,
    profit: 214000,
    margin: 32.9,
    effectiveFrom: "2026-03-01",
    effectiveTo: "2026-12-31",
    createdBy: "Sneha Patil",
    createdDate: "2026-02-10",
    lastUpdated: "2026-05-18",
  },
  {
    id: "plan-5",
    name: "Highway Express",
    description: "Premium fast-charging tariff for high-speed DC highway corridors",
    version: "v1",
    status: "SCHEDULED",
    baseRate: 12,
    currency: "INR",
    scope: "SITE",
    siteCount: 8,
    sessionCount: 0,
    revenue: 0,
    profit: 0,
    margin: 0,
    effectiveFrom: "2026-09-01",
    effectiveTo: "2026-12-31",
    createdBy: "Rahul Mehta",
    createdDate: "2026-08-01",
    lastUpdated: "2026-08-01",
  },
  {
    id: "plan-6",
    name: "Student Saver",
    description: "Discounted rates for educational institute parking hubs",
    version: "v1",
    status: "INACTIVE",
    baseRate: 6,
    currency: "INR",
    scope: "LOCATION",
    siteCount: 6,
    sessionCount: 420,
    revenue: 52000,
    profit: 14000,
    margin: 26.9,
    effectiveFrom: "2025-09-01",
    effectiveTo: "2026-05-31",
    createdBy: "Divya Rao",
    createdDate: "2025-08-15",
    lastUpdated: "2026-05-31",
  },
  {
    id: "plan-7",
    name: "Monsoon Boost",
    description: "Seasonal promotional rate scheme during wet monsoon months",
    version: "v1",
    status: "DRAFT",
    baseRate: 8.5,
    currency: "INR",
    scope: "LOCATION",
    siteCount: 0,
    sessionCount: 0,
    revenue: 0,
    profit: 0,
    margin: 0,
    effectiveFrom: "2026-08-15",
    effectiveTo: "2026-10-31",
    createdBy: "Rahul Mehta",
    createdDate: "2026-08-10",
    lastUpdated: "2026-08-10",
  },
];

// Initial Assignments Mock Data
let initialAssignments = [
  {
    id: "a1",
    scope: "GLOBAL",
    target: "All Sites",
    city: "—",
    planName: "Night Owl",
    planVersion: "v3",
    priority: 1,
    effectiveFrom: "2026-01-01",
    effectiveTo: "2026-12-31",
    status: "ACTIVE",
    createdBy: "Priya Singh",
  },
  {
    id: "a2",
    scope: "LOCATION",
    target: "Baner",
    city: "Pune",
    planName: "Peak Saver",
    planVersion: "v2",
    priority: 2,
    effectiveFrom: "2026-06-01",
    effectiveTo: "2026-12-31",
    status: "ACTIVE",
    createdBy: "Rahul Mehta",
  },
  {
    id: "a3",
    scope: "LOCATION",
    target: "Hinjewadi",
    city: "Pune",
    planName: "Corporate Fleet",
    planVersion: "v2",
    priority: 2,
    effectiveFrom: "2026-03-01",
    effectiveTo: "2026-12-31",
    status: "ACTIVE",
    createdBy: "Sneha Patil",
  },
  {
    id: "a4",
    scope: "SITE",
    target: "Andheri Station 02",
    city: "Mumbai",
    planName: "Weekend Special",
    planVersion: "v1",
    priority: 3,
    effectiveFrom: "2026-04-01",
    effectiveTo: "2026-09-30",
    status: "ACTIVE",
    createdBy: "Amit Kumar",
  },
  {
    id: "a5",
    scope: "LOCATION",
    target: "Koramangala",
    city: "Bengaluru",
    planName: "Peak Saver",
    planVersion: "v2",
    priority: 2,
    effectiveFrom: "2026-06-01",
    effectiveTo: "2026-12-31",
    status: "ACTIVE",
    createdBy: "Rahul Mehta",
  },
  {
    id: "a6",
    scope: "LOCATION",
    target: "Viman Nagar",
    city: "Pune",
    planName: "Student Saver",
    planVersion: "v1",
    priority: 2,
    effectiveFrom: "2025-09-01",
    effectiveTo: "2026-05-31",
    status: "INACTIVE",
    createdBy: "Divya Rao",
  },
];

// Initial Time Slots Mock Data
let initialTimeSlots = [
  {
    id: "ts1",
    planName: "Peak Saver",
    version: "v2",
    dayType: "Weekday",
    startTime: "08:00",
    endTime: "12:00",
    rateType: "Override Rate",
    rateValue: 12,
    priority: 1,
    status: "ACTIVE",
  },
  {
    id: "ts2",
    planName: "Peak Saver",
    version: "v2",
    dayType: "Weekday",
    startTime: "12:00",
    endTime: "18:00",
    rateType: "Override Rate",
    rateValue: 15,
    priority: 1,
    status: "ACTIVE",
  },
  {
    id: "ts3",
    planName: "Peak Saver",
    version: "v2",
    dayType: "Weekday",
    startTime: "18:00",
    endTime: "22:00",
    rateType: "Override Rate",
    rateValue: 13,
    priority: 1,
    status: "ACTIVE",
  },
  {
    id: "ts4",
    planName: "Peak Saver",
    version: "v2",
    dayType: "Weekend",
    startTime: "09:00",
    endTime: "21:00",
    rateType: "Override Rate",
    rateValue: 11,
    priority: 1,
    status: "ACTIVE",
  },
  {
    id: "ts5",
    planName: "Night Owl",
    version: "v3",
    dayType: "All Days",
    startTime: "22:00",
    endTime: "06:00",
    rateType: "Override Rate",
    rateValue: 5,
    priority: 1,
    status: "ACTIVE",
  },
  {
    id: "ts6",
    planName: "Night Owl",
    version: "v3",
    dayType: "All Days",
    startTime: "06:00",
    endTime: "10:00",
    rateType: "Override Rate",
    rateValue: 8,
    priority: 2,
    status: "ACTIVE",
  },
  {
    id: "ts7",
    planName: "Corporate Fleet",
    version: "v2",
    dayType: "Weekday",
    startTime: "07:00",
    endTime: "20:00",
    rateType: "Override Rate",
    rateValue: 9,
    priority: 1,
    status: "ACTIVE",
  },
];

// Initial Surge Rules Mock Data
let initialSurgeRules = [
  {
    id: "sr1",
    planName: "Peak Saver",
    version: "v2",
    utilizationThreshold: 80,
    minSessions: 5,
    multiplier: 1.5,
    triggeredSessions: 312,
    status: "ACTIVE",
  },
  {
    id: "sr2",
    planName: "Night Owl",
    version: "v3",
    utilizationThreshold: 90,
    minSessions: 8,
    multiplier: 1.3,
    triggeredSessions: 98,
    status: "ACTIVE",
  },
  {
    id: "sr3",
    planName: "Corporate Fleet",
    version: "v2",
    utilizationThreshold: 75,
    minSessions: 4,
    multiplier: 1.4,
    triggeredSessions: 245,
    status: "ACTIVE",
  },
  {
    id: "sr4",
    planName: "Weekend Special",
    version: "v1",
    utilizationThreshold: 85,
    minSessions: 6,
    multiplier: 1.2,
    triggeredSessions: 42,
    status: "INACTIVE",
  },
];

// Initial Campaigns Mock Data
let initialCampaigns = [
  {
    id: "cmp1",
    name: "Weekend Offer",
    target: "Site: Andheri Station 02",
    planName: "Weekend Special",
    discountType: "Percentage",
    discountValue: 20,
    priority: 10,
    effectiveFrom: "2026-06-01",
    effectiveTo: "2026-12-31",
    sessionsCount: 842,
    discountGiven: 28400,
    revenue: 190000,
    status: "ACTIVE",
  },
  {
    id: "cmp2",
    name: "EV First — New User",
    target: "Membership: New Member",
    planName: "Night Owl",
    discountType: "Flat",
    discountValue: 2,
    priority: 5,
    effectiveFrom: "2026-01-01",
    effectiveTo: "2026-12-31",
    sessionsCount: 1240,
    discountGiven: 38200,
    revenue: 320000,
    status: "ACTIVE",
  },
  {
    id: "cmp3",
    name: "Corporate Gold",
    target: "Customer: TCS Fleet Account",
    planName: "Corporate Fleet",
    discountType: "Percentage",
    discountValue: 15,
    priority: 8,
    effectiveFrom: "2026-03-01",
    effectiveTo: "2026-12-31",
    sessionsCount: 620,
    discountGiven: 22800,
    revenue: 148000,
    status: "ACTIVE",
  },
  {
    id: "cmp4",
    name: "Monsoon Special",
    target: "Location: Koramangala",
    planName: "Peak Saver",
    discountType: "Percentage",
    discountValue: 10,
    priority: 6,
    effectiveFrom: "2026-08-15",
    effectiveTo: "2026-10-31",
    sessionsCount: 0,
    discountGiven: 0,
    revenue: 0,
    status: "SCHEDULED",
  },
  {
    id: "cmp5",
    name: "Summer Drive",
    target: "Site: Baner Station 01",
    planName: "Peak Saver",
    discountType: "Percentage",
    discountValue: 12,
    priority: 7,
    effectiveFrom: "2026-04-01",
    effectiveTo: "2026-06-30",
    sessionsCount: 215,
    discountGiven: 8200,
    revenue: 52000,
    status: "EXPIRED",
  },
];

// Initial Audit Logs Mock Data
let initialAuditLogs = [
  {
    id: "log001",
    module: "Plan",
    entityName: "Peak Saver",
    action: "VERSIONED",
    changedBy: "Rahul Mehta",
    timestamp: "15 Jul 2026, 02:32 pm",
    summary: "New version v2 created. Base Rate ₹9 → ₹10/kWh",
    ipAddress: "192.168.1.14",
    requestId: "req-984021",
    reason: "Adjusted base tariff for Q3 peak demand",
    beforeJson: { name: "Peak Saver", version: "v1", baseRate: 9, currency: "INR", status: "ACTIVE" },
    afterJson: { name: "Peak Saver", version: "v2", baseRate: 10, currency: "INR", status: "ACTIVE" },
  },
  {
    id: "log002",
    module: "Assignment",
    entityName: "Baner → Peak Saver",
    action: "CREATED",
    changedBy: "Rahul Mehta",
    timestamp: "15 Jul 2026, 02:35 pm",
    summary: "Location Baner assigned to Peak Saver v2",
    ipAddress: "192.168.1.14",
    requestId: "req-984022",
    reason: "Assigned new Peak Saver v2 plan to Baner cluster",
    beforeJson: null,
    afterJson: { scope: "LOCATION", target: "Baner", plan: "Peak Saver v2", priority: 2 },
  },
  {
    id: "log003",
    module: "Time Slot",
    entityName: "ts2",
    action: "UPDATED",
    changedBy: "Priya Singh",
    timestamp: "10 Jul 2026, 09:15 am",
    summary: "Afternoon rate updated ₹11 → ₹15/kWh",
    ipAddress: "192.168.1.28",
    requestId: "req-983110",
    reason: "High afternoon solar/grid charge adjustment",
    beforeJson: { id: "ts2", startTime: "12:00", endTime: "18:00", rateValue: 11 },
    afterJson: { id: "ts2", startTime: "12:00", endTime: "18:00", rateValue: 15 },
  },
  {
    id: "log004",
    module: "Campaign",
    entityName: "Weekend Offer",
    action: "CREATED",
    changedBy: "Amit Kumar",
    timestamp: "28 May 2026, 11:00 am",
    summary: "20% Weekend Discount campaign created",
    ipAddress: "192.168.1.42",
    requestId: "req-978411",
    reason: "Promotional campaign for highway sites",
    beforeJson: null,
    afterJson: { name: "Weekend Offer", discountType: "Percentage", discountValue: 20, priority: 10 },
  },
  {
    id: "log005",
    module: "Surge Rule",
    entityName: "sr1",
    action: "UPDATED",
    changedBy: "Sneha Patil",
    timestamp: "05 Jun 2026, 04:42 pm",
    summary: "Surge multiplier 1.4x → 1.5x",
    ipAddress: "192.168.1.19",
    requestId: "req-980145",
    reason: "Increased surge multiplier due to high occupancy rate",
    beforeJson: { id: "sr1", utilizationThreshold: 80, multiplier: 1.4 },
    afterJson: { id: "sr1", utilizationThreshold: 80, multiplier: 1.5 },
  },
  {
    id: "log006",
    module: "Plan",
    entityName: "Student Saver",
    action: "DEACTIVATED",
    changedBy: "Divya Rao",
    timestamp: "31 May 2026, 11:59 pm",
    summary: "Plan deactivated at end of effective period",
    ipAddress: "192.168.1.55",
    requestId: "req-979901",
    reason: "Academic session ended",
    beforeJson: { name: "Student Saver", status: "ACTIVE" },
    afterJson: { name: "Student Saver", status: "INACTIVE" },
  },
  {
    id: "log007",
    module: "Plan",
    entityName: "Night Owl",
    action: "VERSIONED",
    changedBy: "Priya Singh",
    timestamp: "01 Jun 2026, 08:00 am",
    summary: "New version v3 created. Base Rate ₹6.5 → ₹7/kWh",
    ipAddress: "192.168.1.28",
    requestId: "req-980002",
    reason: "Annual base rate revision for overnight plan",
    beforeJson: { name: "Night Owl", version: "v2", baseRate: 6.5 },
    afterJson: { name: "Night Owl", version: "v3", baseRate: 7 },
  },
];

// Service API
const dynamicPricingService = {
  // Plans API
  getPlans: () => [...initialPlans],
  getPlanById: (id) => initialPlans.find((p) => p.id === id),
  addPlan: (newPlan) => {
    const plan = {
      ...newPlan,
      id: `plan-${Date.now()}`,
      version: "v1",
      status: newPlan.status || "ACTIVE",
      siteCount: 0,
      sessionCount: 0,
      revenue: 0,
      profit: 0,
      margin: 0,
      createdBy: "Rahul Mehta",
      createdDate: new Date().toISOString().split("T")[0],
      lastUpdated: new Date().toISOString().split("T")[0],
    };
    initialPlans.unshift(plan);
    return plan;
  },
  updatePlanVersion: (planId, updatedFields, reason) => {
    const planIndex = initialPlans.findIndex((p) => p.id === planId);
    if (planIndex !== -1) {
      const oldPlan = initialPlans[planIndex];
      const versionNum = parseInt(oldPlan.version.replace("v", "")) || 1;
      const newVersion = `v${versionNum + 1}`;
      const newPlan = {
        ...oldPlan,
        ...updatedFields,
        version: newVersion,
        lastUpdated: new Date().toISOString().split("T")[0],
      };
      initialPlans[planIndex] = newPlan;

      // Add audit log
      initialAuditLogs.unshift({
        id: `log${Date.now()}`,
        module: "Plan",
        entityName: newPlan.name,
        action: "VERSIONED",
        changedBy: "Rahul Mehta",
        timestamp: new Date().toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }),
        summary: `New version ${newVersion} created. Base Rate ₹${oldPlan.baseRate} → ₹${newPlan.baseRate}/kWh`,
        ipAddress: "192.168.1.14",
        requestId: `req-${Math.floor(Math.random() * 900000 + 100000)}`,
        reason: reason || "Plan version update",
        beforeJson: oldPlan,
        afterJson: newPlan,
      });

      return newPlan;
    }
    return null;
  },

  // Assignments API
  getAssignments: () => [...initialAssignments],
  addAssignment: (newAssignment) => {
    const assignment = {
      ...newAssignment,
      id: `a${Date.now()}`,
      status: "ACTIVE",
      createdBy: "Rahul Mehta",
    };
    initialAssignments.unshift(assignment);
    return assignment;
  },

  // Time Slots API
  getTimeSlots: () => [...initialTimeSlots],
  addTimeSlot: (newSlot) => {
    const slot = {
      ...newSlot,
      id: `ts${Date.now()}`,
      status: "ACTIVE",
    };
    initialTimeSlots.unshift(slot);
    return slot;
  },

  // Surge Rules API
  getSurgeRules: () => [...initialSurgeRules],
  addSurgeRule: (newRule) => {
    const rule = {
      ...newRule,
      id: `sr${Date.now()}`,
      triggeredSessions: 0,
      status: "ACTIVE",
    };
    initialSurgeRules.unshift(rule);
    return rule;
  },

  // Campaigns API
  getCampaigns: () => [...initialCampaigns],
  addCampaign: (newCampaign) => {
    const campaign = {
      ...newCampaign,
      id: `cmp${Date.now()}`,
      sessionsCount: 0,
      discountGiven: 0,
      revenue: 0,
      status: "ACTIVE",
    };
    initialCampaigns.unshift(campaign);
    return campaign;
  },

  // Audit Logs API
  getAuditLogs: () => [...initialAuditLogs],

  // Simulator Debugger Calculation API
  simulatePricing: ({ city, location, site, date, time, utilization, activeSessions, membership }) => {
    let baseRate = 10;
    let planName = "Peak Saver v2";
    let slotApplied = false;
    let slotRate = null;
    let slotName = null;
    let surgeApplied = false;
    let surgeMultiplier = 1.0;
    let campaignApplied = false;
    let campaignDiscount = 0;
    let campaignName = null;

    // Check Time Slot
    const hour = parseInt(time?.split(":")[0]) || 10;
    if (hour >= 8 && hour < 12) {
      slotApplied = true;
      slotRate = 12;
      slotName = "08:00–12:00 Morning Peak";
    } else if (hour >= 12 && hour < 18) {
      slotApplied = true;
      slotRate = 15;
      slotName = "12:00–18:00 Afternoon Peak";
    } else if (hour >= 18 && hour < 22) {
      slotApplied = true;
      slotRate = 13;
      slotName = "18:00–22:00 Evening Peak";
    }

    const effectiveBase = slotApplied ? slotRate : baseRate;

    // Check Surge
    if (utilization >= 80 && activeSessions >= 5) {
      surgeApplied = true;
      surgeMultiplier = 1.5;
    } else if (utilization >= 70) {
      surgeApplied = true;
      surgeMultiplier = 1.2;
    }

    let rateAfterSurge = effectiveBase * surgeMultiplier;

    // Check Campaign
    if (membership === "Gold") {
      campaignApplied = true;
      campaignDiscount = 2; // Flat ₹2 off
      campaignName = "Corporate Gold Member Discount (-₹2/kWh)";
    } else if (membership === "New Member") {
      campaignApplied = true;
      campaignDiscount = rateAfterSurge * 0.1; // 10% off
      campaignName = "EV First — New Member (-10%)";
    }

    const finalRate = Math.max(0, rateAfterSurge - campaignDiscount);

    return {
      baseRate,
      planName,
      slotApplied,
      slotRate,
      slotName,
      surgeApplied,
      surgeMultiplier,
      rateAfterSurge,
      campaignApplied,
      campaignDiscount,
      campaignName,
      finalRate,
      resolutionPath: `Location (${location || "Baner"} → ${planName})`,
      effectiveTimestamp: `${date || "2026-08-13"} ${time || "10:00"}`,
    };
  },
};

export default dynamicPricingService;
