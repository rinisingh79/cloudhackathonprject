export const CONFIG = {
  targetUtilisation: 0.70,
  minimumInstances: 1,
  scaleUpDelayHours: 1,
  monthHours: 720,
  daysPerMonth: 30,
  rates: {
    small: { name: "IaaS VM Small", hourly: 4, capacity: 100 },
    medium: { name: "IaaS VM Medium", hourly: 8, capacity: 200 },
    large: { name: "IaaS VM Large", hourly: 16, capacity: 400 },
    paas: { name: "PaaS app instance", hourly: 6, capacity: 150 },
    saasPerUser: 150,
    storagePerGB: 2,
    transferPerGB: 5,
    onPremiseMonthly: 3000 + (240000 / 36),
    reservedDiscount: 0.40
  }
};

export const TRAFFIC_TEMPLATES = {
  "College ERP": [10,8,6,5,5,8,20,45,75,90,100,110,105,95,85,80,95,110,100,70,45,30,20,12],
  "Food delivery": [15,10,8,6,8,15,30,45,50,45,55,80,120,100,75,70,85,130,160,150,110,75,40,25],
  "E-commerce": [20,15,10,8,10,15,25,40,55,65,75,80,90,95,100,110,125,145,160,150,120,85,55,30],
  "Custom": Array(24).fill(50)
};
