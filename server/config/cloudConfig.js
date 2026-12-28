const cloudConfig = Object.freeze({
  configVersion: '1.0',
  currency: 'INR',
  iaas: {
    small: Object.freeze({ label: 'IaaS VM Small', vCpu: 2, ramGB: 4, hourlyPrice: 4, capacityRps: 100 }),
    medium: Object.freeze({ label: 'IaaS VM Medium', vCpu: 4, ramGB: 8, hourlyPrice: 8, capacityRps: 200 }),
    large: Object.freeze({ label: 'IaaS VM Large', vCpu: 8, ramGB: 16, hourlyPrice: 16, capacityRps: 400 }),
  },
  reservedDiscount: 0.40,
  reservedHourlyMultiplier: 0.60,
  paas: Object.freeze({ hourlyPrice: 6, capacityRps: 150, scaleStep: 1 }),
  saas: Object.freeze({ monthlyPricePerUser: 150 }),
  onPremise: Object.freeze({ serverCapacityRps: 400, purchaseCost: 240000, amortizationMonths: 36, monthlyPowerAndUpkeep: 3000 }),
  storageMonthlyPerGB: 2,
  transferPerGB: 5,
  targetUtilization: 0.70,
  minimumInstances: 1,
  scaleUpDelayHours: 1,
  hoursPerDay: 24,
  daysPerMonth: 30,
  hoursPerMonth: 720,
});

module.exports = cloudConfig;
