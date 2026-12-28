const config = require('../config/cloudConfig');
const { requiredInstances } = require('./costService');

function optimizeMixedPlan(workload) {
  const traffic = workload.traffic;
  const storageCost = workload.storageGB * config.storageMonthlyPerGB;
  const transferCost = workload.dataOutGB * config.transferPerGB;
  let candidates = [];
  for (const [size, vm] of Object.entries(config.iaas)) {
    const required = traffic.map((rps) => requiredInstances(rps, vm.capacityRps));
    const peak = Math.max(...required);
    for (let reservedCount = 0; reservedCount <= peak; reservedCount += 1) {
      const reservedCost = reservedCount * vm.hourlyPrice * config.reservedHourlyMultiplier * config.hoursPerMonth;
      const onDemandCost = required.reduce((sum, count) => sum + Math.max(0, count - reservedCount), 0) * vm.hourlyPrice * config.daysPerMonth;
      const totalMonthlyCost = reservedCost + onDemandCost + storageCost + transferCost;
      candidates.push({ vmSize: vm.label, size, reservedCount, peakOnDemandInstances: Math.max(...required.map((count) => Math.max(0, count - reservedCount))), reservedCost, onDemandCost, totalMonthlyCost, storageCost, transferCost });
    }
  }
  const best = candidates.reduce((a, b) => a.totalMonthlyCost <= b.totalMonthlyCost ? a : b);
  const pureOnDemandCandidate = best; // replacement values calculated below
  const pureOnDemandCost = traffic.reduce((sum, rps) => {
    const vm = Object.values(config.iaas).find((item) => item.label === best.vmSize);
    return sum + requiredInstances(rps, vm.capacityRps) * vm.hourlyPrice;
  }, 0) * config.daysPerMonth + storageCost + transferCost;
  const pureReservedCost = best.reservedCount
    ? 0
    : 0;
  const pureReservedCandidate = Object.entries(config.iaas).map(([size, vm]) => {
    const peak = Math.max(...traffic.map((rps) => requiredInstances(rps, vm.capacityRps)));
    return peak * vm.hourlyPrice * config.reservedHourlyMultiplier * config.hoursPerMonth + storageCost + transferCost;
  });
  return {
    ...best,
    pureOnDemandCost,
    pureReservedCost: Math.min(...pureReservedCandidate),
    savingsVsOnDemand: pureOnDemandCost - best.totalMonthlyCost,
    savingsVsReserved: Math.min(...pureReservedCandidate) - best.totalMonthlyCost,
  };
}

module.exports = { optimizeMixedPlan };
