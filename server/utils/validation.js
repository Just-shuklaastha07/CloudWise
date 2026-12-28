const MAX_USERS = 10000000;
const MAX_STORAGE_GB = 100000000;
const MAX_DATA_GB = 100000000;
const MAX_TRAFFIC_RPS = 100000000;

function validateWorkload(body) {
  const errors = [];
  const requiredStrings = ['scenarioName'];
  requiredStrings.forEach((key) => {
    if (typeof body[key] !== 'string' || !body[key].trim()) errors.push(`${key} is required`);
  });
  const requiredNumbers = [
    ['users', MAX_USERS],
    ['storageGB', MAX_STORAGE_GB],
    ['dataOutGB', MAX_DATA_GB],
  ];
  requiredNumbers.forEach(([key, max]) => {
    if (typeof body[key] !== 'number' || !Number.isFinite(body[key]) || body[key] < 0 || body[key] > max) {
      errors.push(`${key} must be a finite number from 0 to ${max}`);
    }
  });
  if (!Number.isInteger(body.users) || body.users < 1) errors.push('users must be a positive integer');
  ['needsOSControl', 'dataMustStayOnCampus', 'readyMadeSoftwareSuitable', 'sharedInstitutionalWorkload'].forEach((key) => {
    if (typeof body[key] !== 'boolean') errors.push(`${key} must be Boolean`);
  });
  if (!Array.isArray(body.traffic) || body.traffic.length !== 24) {
    errors.push('traffic must contain exactly 24 hourly values');
  } else if (body.traffic.some((value) => typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > MAX_TRAFFIC_RPS)) {
    errors.push('traffic values must be finite numbers between 0 and 100000000');
  }
  return errors;
}

module.exports = { validateWorkload };
