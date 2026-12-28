const config = require('../config/cloudConfig');
const { requiredInstances } = require('./costService');

function simulate(workload, vmKey = 'small', steadyState = false) {
  const isPaas = vmKey === 'paas';
  const vm = isPaas ? config.paas : config.iaas[vmKey];
  if (!vm) throw new Error('Invalid elasticity VM selection');

  const fixedPeak = Math.max(
    ...workload.traffic.map((rps) => requiredInstances(rps, vm.capacityRps)),
  );

  function runDay(initialAvailable, initialPending) {
    let available = initialAvailable;
    let pending = initialPending;
    return workload.traffic.map((trafficRps, hour) => {
      available += pending;
      pending = 0;
      const required = requiredInstances(trafficRps, vm.capacityRps);

      if (required > available) {
        let requested = required - available;
        if (isPaas) requested = 1;
        pending = requested;
      } else if (required < available) {
        available = Math.max(config.minimumInstances, required);
      }

      const physicalCapacity = available * vm.capacityRps;
      const targetCapacity = physicalCapacity * config.targetUtilization;
      return {
        hour,
        trafficRps,
        requiredInstances: required,
        actualAvailableInstances: available,
        pendingInstances: pending,
        fixedPeakInstances: fixedPeak,
        effectiveTargetCapacity: targetCapacity,
        maximumPhysicalCapacity: physicalCapacity,
        unusedCapacity: Math.max(0, physicalCapacity - trafficRps),
        slaBreached: trafficRps > physicalCapacity,
        targetViolation: trafficRps > targetCapacity,
        hourlyCost: available * vm.hourlyPrice,
      };
    });
  }

  let hours;
  if (steadyState) {
    const warmup = runDay(1, 0);
    hours = runDay(
      warmup[warmup.length - 1].actualAvailableInstances,
      warmup[warmup.length - 1].pendingInstances,
    );
  } else {
    hours = runDay(1, 0);
  }

  const fixedInstanceHours = fixedPeak * config.hoursPerDay;
  const idealElasticInstanceHours = workload.traffic.reduce(
    (sum, rps) => sum + requiredInstances(rps, vm.capacityRps),
    0,
  );
  const actualElasticInstanceHours = hours.reduce(
    (sum, row) => sum + row.actualAvailableInstances,
    0,
  );
  const fixedDailyCost = fixedInstanceHours * vm.hourlyPrice;
  const actualDailyCost = actualElasticInstanceHours * vm.hourlyPrice;
  const dailySavings = fixedDailyCost - actualDailyCost;
  const slaBreachHours = hours.filter((row) => row.slaBreached).length;
  const wastePercentage = fixedInstanceHours
    ? ((fixedInstanceHours - idealElasticInstanceHours) / fixedInstanceHours) * 100
    : 0;

  return {
    vmKey,
    vmLabel: isPaas ? 'PaaS' : config.iaas[vmKey].label,
    steadyState,
    assumptions: {
      initialAvailableInstances: 1,
      steadyStateStartsFromPreviousDayFinalState: steadyState,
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
