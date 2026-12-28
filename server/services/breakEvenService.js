const config = require('../config/cloudConfig');

function calculateBreakEven({ monthlyCloudCost, months = 36, replacementCost = 0 }) {
  if (!Number.isFinite(monthlyCloudCost) || monthlyCloudCost < 0) throw new Error('monthlyCloudCost must be non-negative');
  if (!Number.isInteger(months) || months < 1 || months > 120) throw new Error('months must be from 1 to 120');
  if (!Number.isFinite(replacementCost) || replacementCost < 0) throw new Error('replacementCost must be non-negative');
  const serverCount = 1;
  const initialInvestment = serverCount * config.onPremise.purchaseCost;
  const monthlyOnPremise = serverCount * config.onPremise.monthlyPowerAndUpkeep;
  let breakEvenMonth = null;
  const cloud = [];
  const onPremise = [];
  for (let month = 1; month <= months; month += 1) {
    const replacement = month > 36 && (month - 1) % 36 === 0
      ? replacementCost
      : 0;
    const cloudTotal = monthlyCloudCost * month;
    const onPremiseTotal = initialInvestment + monthlyOnPremise * month + replacement;
    cloud.push({ month, cumulativeCost: cloudTotal });
    onPremise.push({ month, cumulativeCost: onPremiseTotal });
    if (!breakEvenMonth && onPremiseTotal < cloudTotal) breakEvenMonth = month;
  }
  return {
    breakEvenMonth,
    initialOnPremiseInvestment: initialInvestment,
    selectedCloudMonthlyCost: monthlyCloudCost,
    cumulativeCloudCost: monthlyCloudCost * months,
    cumulativeOnPremiseCost: onPremise[onPremise.length - 1].cumulativeCost,
    longTermCostDifference: onPremise[onPremise.length - 1].cumulativeCost - monthlyCloudCost * months,
    replacementCost,
    cloud,
    onPremise,
  };
}

module.exports = { calculateBreakEven };
