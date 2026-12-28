const config = require('../config/cloudConfig');
const { requiredInstances } = require('./costService');

function simulate(workload, vmKey = 'small', steadyState = false) {
  const isPaas = vmKey === 'paas';
  const vm = isPaas ? config.paas : config.iaas[vmKey];
  if (!vm) throw new Error('Invalid elasticity VM selection');
  let available = 1;
  let pending = 0;
  const fixedPeak = Math.max(...workload.traffic.map((rps) => requiredInstances(rps, vm.capacityRps)));
  const hours = workload.traffic.map((trafficRps, hour) => {
    available += pending;
    pending = 0;
    const required = requiredInstances(trafficRps, vm.capacityRps);
    let requested = 0;
    if (required > available) {
      requested = required - available;
      if (isPaas) requested = 1;
      pending = requested;
    } else if (required < available) {
      available = Math.max(config.minimumInstances, required);
    }
    const physicalCapacity = available * vm.capacityRps;
    const targetCapacity = available * vm.capacityRps * config.targetUtilization;
    const slaBreached = trafficRps > physicalCapacity;
    const targetViolation = trafficRps > targetCapacity;
    const unusedCapacity = Math.max(0, physicalCapacity - trafficRps);
    return {
      hour,
      trafficRps,
      requiredInstances: required,
      actualAvailableInstances: available,
      pendingInstances: pending,
      fixedPeakInstances: fixedPeak,
      effectiveTargetCapacity: targetCapacity,
      maximumPhysicalCapacity: physicalCapacity,
      unusedCapacity,
      slaBreached,
      targetViolation,
      hourlyCost: available * vm.hourlyPrice,
    };
  });
  const fixedInstanceHours = fixedPeak * config.hoursPerDay;
  const idealElasticInstanceHours = workload.traffic.reduce((sum, rps) => sum + requiredInstances(rps, vm.capacityRps), 0);
  const actualElasticInstanceHours = hours.reduce((sum, row) => sum + row.actualAvailableInstances, 0);
  const fixedDailyCost = fixedInstanceHours * vm.hourlyPrice;
  const actualDailyCost = actualElasticInstanceHours * vm.hourlyPrice;
  const dailySavings = fixedDailyCost - actualDailyCost;
  const slaBreachHours = hours.filter((row) => row.slaBreached).length;
  const wastePercentage = fixedInstanceHours ? ((fixedInstanceHours - idealElasticInstanceHours) / fixedInstanceHours) * 100 : 0;
  return {
    vmKey,
    vmLabel: isPaas ? 'PaaS' : config.iaas[vmKey].label,
    steadyState,
    assumptions: {
      initialAvailableInstances: 1,
      scaleUpDelayHours: 1,
      immediateScaleDown: true,
      pendingDoesNotServeTraffic: true,
    },
    hours,
    fixedInstanceHours,
    idealElasticInstanceHours,
    actualElasticInstanceHours,
    fixedDailyComputeCost: fixedDailyCost,
    actualElasticDailyComputeCost: actualDailyCost,
    overProvisioningWastePercentage: wastePercentage,
    moneySaved: dailySavings,
    monthlySavings: dailySavings * config.daysPerMonth,
    savingsPercentage: fixedDailyCost ? (dailySavings / fixedDailyCost) * 100 : 0,
    slaBreachHours,
  };
}

module.exports = { simulate };
