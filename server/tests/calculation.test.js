import { describe, it, expect } from 'vitest';
const { requiredInstances, calculateCost } = require('../services/costService');
const { simulate } = require('../services/elasticityService');
const { optimizeMixedPlan } = require('../services/optimizationService');
const { calculateBreakEven } = require('../services/breakEvenService');

const constantTraffic = (value) => Array(24).fill(value);

describe('mandatory calculation rules', () => {
  it('keeps zero traffic at one instance', () => expect(requiredInstances(0, 100)).toBe(1));
  it('calculates exact 70 percent boundaries', () => {
    expect(requiredInstances(70, 100)).toBe(1);
    expect(requiredInstances(71, 100)).toBe(2);
    expect(requiredInstances(140, 200)).toBe(1);
    expect(requiredInstances(280, 400)).toBe(1);
    expect(requiredInstances(105, 150)).toBe(1);
  });
  it('applies reserved discount and fixed Small reserved cost', () => {
    const workload = { users: 800, storageGB: 0, dataOutGB: 0, traffic: constantTraffic(0) };
    const cost = calculateCost(workload);
    expect(cost.reserved.small.monthlyComputeCost).toBe(1728);
  });
  it('calculates constant one-instance on-demand Small cost', () => {
    const workload = { users: 1, storageGB: 0, dataOutGB: 0, traffic: constantTraffic(1) };
    expect(calculateCost(workload).iaas.small.monthlyComputeCost).toBe(2880);
  });
  it('calculates SaaS, storage and transfer', () => {
    const workload = { users: 800, storageGB: 100, dataOutGB: 50, traffic: constantTraffic(0) };
    const cost = calculateCost(workload);
    expect(cost.saas.monthlyComputeCost).toBe(120000);
    expect(cost.saas.monthlyStorageCost).toBe(200);
    expect(cost.saas.monthlyTransferCost).toBe(250);
  });
  it('calculates one on-premise server cost', () => {
    const workload = { users: 1, storageGB: 0, dataOutGB: 0, traffic: constantTraffic(0) };
    const cost = calculateCost(workload);
    expect(cost.onPremise.monthlyComputeCost).toBeCloseTo(9666.6667, 2);
  });
  it('creates a delayed-scaling breach and PaaS only scales one', () => {
    const traffic = constantTraffic(0);
    traffic[1] = 1000;
    const workload = { traffic, users: 1, storageGB: 0, dataOutGB: 0 };
    const iaas = simulate(workload, 'small');
    expect(iaas.hours[1].pendingInstances).toBeGreaterThan(0);
    expect(iaas.hours[1].actualAvailableInstances).toBe(1);
    const paas = simulate(workload, 'paas');
    expect(paas.hours[1].pendingInstances).toBe(1);
  });
  it('optimizes mixed plan and break-even without double-counting', () => {
    const workload = { users: 1, storageGB: 0, dataOutGB: 0, traffic: constantTraffic(100) };
    expect(optimizeMixedPlan(workload).totalMonthlyCost).toBeGreaterThan(0);
    const breakEven = calculateBreakEven({ monthlyCloudCost: 100000, months: 36 });
    expect(breakEven.initialOnPremiseInvestment).toBe(240000);
  });
});
