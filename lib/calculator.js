import { CONFIG, TRAFFIC_TEMPLATES } from "./config";

const ceil = Math.ceil;
const money = n => Math.round(n * 100) / 100;

export function getTraffic(workload) {
  if (Array.isArray(workload.traffic) && workload.traffic.length === 24) {
    return workload.traffic.map(v => Math.max(0, Number(v) || 0));
  }
  return [...(TRAFFIC_TEMPLATES[workload.template] || TRAFFIC_TEMPLATES["College ERP"])];
}

function vmForPeak(peak) {
  const requiredCapacity = Math.max(1, peak);
  if (requiredCapacity <= CONFIG.rates.small.capacity * CONFIG.targetUtilisation) return CONFIG.rates.small;
  if (requiredCapacity <= CONFIG.rates.medium.capacity * CONFIG.targetUtilisation) return CONFIG.rates.medium;
  return CONFIG.rates.large;
}

export function calculateEstimate(workload) {
  const traffic = getTraffic(workload);
  const peak = Math.max(...traffic);
  const avg = traffic.reduce((a,b) => a+b, 0) / 24;
  const vm = vmForPeak(peak);
  const iaasPeakInstances = Math.max(1, ceil(peak / (vm.capacity * CONFIG.targetUtilisation)));
  const paasPeakInstances = Math.max(1, ceil(peak / (CONFIG.rates.paas.capacity * CONFIG.targetUtilisation)));
  const storage = Math.max(0, Number(workload.storageGB) || 0);
  const dataOut = Math.max(0, Number(workload.dataOutGB) || 0);
  const users = Math.max(1, Number(workload.users) || 1);
  const storageCost = storage * CONFIG.rates.storagePerGB;
  const transferCost = dataOut * CONFIG.rates.transferPerGB;

  const costs = [
    {
      option: "On-demand IaaS",
      compute: iaasPeakInstances * vm.hourly * CONFIG.monthHours,
      storage: storageCost, transfer: transferCost,
      note: `${iaasPeakInstances} ${vm.name} instance(s), billed for 720 hours`
    },
    {
      option: "Reserved IaaS",
      compute: iaasPeakInstances * vm.hourly * (1-CONFIG.rates.reservedDiscount) * CONFIG.monthHours,
      storage: storageCost, transfer: transferCost,
      note: "Same VM capacity, 40% compute discount, charged for all 720 hours"
    },
    {
      option: "PaaS",
      compute: paasPeakInstances * CONFIG.rates.paas.hourly * CONFIG.monthHours,
      storage: storageCost, transfer: transferCost,
      note: `${paasPeakInstances} PaaS instance(s) at ₹6/hour`
    },
    {
      option: "SaaS",
      compute: users * CONFIG.rates.saasPerUser,
      storage: storageCost, transfer: transferCost,
      note: `${users} users at ₹150/user/month`
    },
    {
      option: "On-premise",
      compute: CONFIG.rates.onPremiseMonthly,
      storage: 0, transfer: 0,
      note: "₹2,40,000 amortised over 36 months plus ₹3,000 monthly upkeep"
    }
  ].map(item => ({...item, total: money(item.compute + item.storage + item.transfer)}));

  const recommendation = recommend(workload, peak, users);
  const simulation = simulateElasticity(traffic);
  return {
    inputs: { users, traffic, peakRequestsPerSecond: peak, averageRequestsPerSecond: money(avg), storageGB: storage, dataOutGB: dataOut },
    recommendation,
    costs,
    simulation,
    config: CONFIG
  };
}

export function recommend(workload, peak, users) {
  let serviceModel = "PaaS";
  let serviceReason = "PaaS reduces server administration while allowing the application to scale.";
  if (workload.needsOSControl) {
    serviceModel = "IaaS";
    serviceReason = "OS-level control is required, so virtual machines provide the needed control.";
  } else if (users >= 500 && !workload.needsOSControl) {
    serviceModel = "SaaS";
    serviceReason = "A large user group with no OS-level control requirement may be served by a ready-to-use SaaS product.";
  }

  let deploymentModel = "Public";
  let deploymentReason = "No campus-only data restriction was selected, so a public cloud is a practical default.";
  if (workload.dataMustStayOnCampus && workload.needsOSControl) {
    deploymentModel = "Hybrid";
    deploymentReason = "Sensitive data stays on campus while scalable application workloads can use public cloud resources.";
  } else if (workload.dataMustStayOnCampus) {
    deploymentModel = "Private";
    deploymentReason = "The data must remain on campus, so a private deployment is recommended.";
  } else if (peak > 250) {
    deploymentModel = "Community";
    deploymentReason = "A shared community environment may suit a high-demand workload with common institutional needs.";
  }
  return { serviceModel, serviceReason, deploymentModel, deploymentReason };
}

export function simulateElasticity(traffic) {
  const capacity = CONFIG.rates.small.capacity * CONFIG.targetUtilisation;
  const required = traffic.map(r => Math.max(CONFIG.minimumInstances, ceil(r / capacity)));
  const peakInstances = Math.max(...required);
  let active = CONFIG.minimumInstances;
  const rows = [];
  let breaches = 0;
  let totalFixed = 0;
  let totalElastic = 0;
  for (let hour = 0; hour < 24; hour++) {
    const demand = traffic[hour];
    const needed = required[hour];
    const servedCapacity = active * capacity;
    const breached = demand > servedCapacity;
    if (breached) breaches++;
    rows.push({
      hour: `${String(hour).padStart(2,"0")}:00`,
      requests: demand,
      neededInstances: needed,
      activeInstances: active,
      fixedInstances: peakInstances,
      slaBreach: breached
    });
    totalFixed += peakInstances;
    totalElastic += active;
    // Scale-up has a one-hour delay: capacity requested now becomes active next hour.
    if (needed > active) active = needed;
    else if (needed < active) active = needed;
  }
  const wastePercent = totalFixed === 0 ? 0 : money(((totalFixed-totalElastic)/totalFixed)*100);
  const fixedCost = peakInstances * CONFIG.rates.small.hourly * 24;
  const elasticCost = totalElastic * CONFIG.rates.small.hourly;
  return {
    rows, peakInstances, breachHours: rows.filter(r=>r.slaBreach).map(r=>r.hour),
    breachCount: breaches, overProvisioningWastePercent: wastePercent,
    fixedDailyCost: money(fixedCost), elasticDailyCost: money(elasticCost),
    moneySavedPerDay: money(Math.max(0, fixedCost-elasticCost))
  };
}
