const config = require('../config/cloudConfig');

function requiredInstances(rps, capacity) {
  return Math.max(config.minimumInstances, Math.ceil(rps / (capacity * config.targetUtilization)));
}

function round(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function calculateCost(workload) {
  const traffic = workload.traffic;
  const storageCost = workload.storageGB * config.storageMonthlyPerGB;
  const transferCost = workload.dataOutGB * config.transferPerGB;

  const iaas = {};
  for (const [size, vm] of Object.entries(config.iaas)) {
    const hourlyRequired = traffic.map((rps) => requiredInstances(rps, vm.capacityRps));
    const idealInstanceHours = hourlyRequired.reduce((sum, count) => sum + count, 0);
    const compute = idealInstanceHours * vm.hourlyPrice * config.daysPerMonth;
    iaas[size] = {
      vmSize: vm.label,
      monthlyComputeCost: compute,
      monthlyStorageCost: storageCost,
      monthlyTransferCost: transferCost,
      totalMonthlyCost: compute + storageCost + transferCost,
      annualizedCost: (compute + storageCost + transferCost) * 12,
      requiredInstances: hourlyRequired,
      peakInstances: Math.max(...hourlyRequired),
    };
  }
  const ondemandOptions = Object.values(iaas);
  const cheapestIaas = ondemandOptions.reduce((a, b) => a.totalMonthlyCost <= b.totalMonthlyCost ? a : b);

  const reserved = {};
  for (const [size, vm] of Object.entries(config.iaas)) {
    const peakInstances = Math.max(...traffic.map((rps) => requiredInstances(rps, vm.capacityRps)));
    const compute = peakInstances * vm.hourlyPrice * config.reservedHourlyMultiplier * config.hoursPerMonth;
    reserved[size] = {
      vmSize: vm.label,
      monthlyComputeCost: compute,
      monthlyStorageCost: storageCost,
      monthlyTransferCost: transferCost,
      totalMonthlyCost: compute + storageCost + transferCost,
      annualizedCost: (compute + storageCost + transferCost) * 12,
      requiredInstances: peakInstances,
      peakInstances,
    };
  }
  const cheapestReserved = Object.values(reserved).reduce((a, b) => a.totalMonthlyCost <= b.totalMonthlyCost ? a : b);

  let paasRequired = traffic.map((rps) => requiredInstances(rps, config.paas.capacityRps));
  const paasIdealCompute = paasRequired.reduce((sum, count) => sum + count, 0) * config.paas.hourlyPrice * config.daysPerMonth;
  let paasAvailable = 1;
  let paasPending = 0;
  let paasActualInstanceHoursPerDay = 0;
  traffic.forEach((rps, hour) => {
    paasAvailable += paasPending;
    paasPending = 0;
    const required = requiredInstances(rps, config.paas.capacityRps);
    if (required > paasAvailable) {
      paasPending = 1;
    } else if (required < paasAvailable) {
      paasAvailable = Math.max(config.minimumInstances, required);
    }
    paasActualInstanceHoursPerDay += paasAvailable;
  });
  const paasActualCompute = paasActualInstanceHoursPerDay * config.paas.hourlyPrice * config.daysPerMonth;
  const paas = {
    monthlyComputeCost: paasIdealCompute,
    actualDelayedMonthlyComputeCost: paasActualCompute,
    actualDelayedDailyComputeCost: paasActualInstanceHoursPerDay * config.paas.hourlyPrice,
    monthlyStorageCost: storageCost,
    monthlyTransferCost: transferCost,
    totalMonthlyCost: paasIdealCompute + storageCost + transferCost,
    annualizedCost: (paasIdealCompute + storageCost + transferCost) * 12,
    requiredInstances: paasRequired,
    peakInstances: Math.max(...paasRequired),
  };

  const saasSubscription = workload.users * config.saas.monthlyPricePerUser;
  const saas = {
    monthlyComputeCost: saasSubscription,
    monthlyStorageCost: storageCost,
    monthlyTransferCost: transferCost,
    totalMonthlyCost: saasSubscription + storageCost + transferCost,
    annualizedCost: (saasSubscription + storageCost + transferCost) * 12,
    requiredInstances: null,
    peakInstances: null,
  };

  const onPremisePeakServers = requiredInstances(Math.max(...traffic), config.onPremise.serverCapacityRps);
  const onPremiseAmortization = onPremisePeakServers * config.onPremise.purchaseCost / config.onPremise.amortizationMonths;
  const onPremiseUpkeep = onPremisePeakServers * config.onPremise.monthlyPowerAndUpkeep;
  const onPremiseCompute = onPremiseAmortization + onPremiseUpkeep;
  const onPremise = {
    monthlyComputeCost: onPremiseCompute,
    monthlyStorageCost: 0,
    monthlyTransferCost: 0,
    totalMonthlyCost: onPremiseCompute,
    annualizedCost: onPremiseCompute * 12,
    requiredInstances: onPremisePeakServers,
    peakInstances: onPremisePeakServers,
  };

  const options = [
    { key: 'onDemandIaaS', label: 'On-demand IaaS', ...cheapestIaas, ideal: true },
    { key: 'reservedIaaS', label: 'Reserved IaaS', ...cheapestReserved, ideal: true },
    { key: 'paas', label: 'PaaS', ...paas, ideal: true },
    { key: 'saas', label: 'SaaS', ...saas, ideal: true },
    { key: 'onPremise', label: 'On-premise', ...onPremise, ideal: true },
  ];
  const cheapest = options.reduce((a, b) => a.totalMonthlyCost <= b.totalMonthlyCost ? a : b);
  const costRange = Math.max(...options.map((option) => option.totalMonthlyCost)) - Math.min(...options.map((option) => option.totalMonthlyCost));
  const result = { iaas, reserved, paas, saas, onPremise, options, cheapest, costDifference: costRange };
  return result;
}

module.exports = { calculateCost, requiredInstances };
