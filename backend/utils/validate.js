// Small, reusable validation helpers shared across routes.
// Keeping these in one place avoids each route re-inventing slightly
// different (and slightly buggy) checks.

function isNonEmptyString(value, maxLength = 255) {
  return typeof value === 'string' && value.trim().length > 0 && value.trim().length <= maxLength;
}

function isPositiveNumber(value, max = 100000) {
  const num = parseFloat(value);
  return !isNaN(num) && isFinite(num) && num > 0 && num <= max;
}

function isPositiveInteger(value, max = 100000) {
  const num = Number(value);
  return Number.isInteger(num) && num > 0 && num <= max;
}

// Expects "YYYY-MM-DD" (what an HTML <input type="date"> sends)
function isValidDateString(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00');
  return !isNaN(date.getTime());
}

// Expects "HH:MM" or "HH:MM:SS" (what an HTML <input type="time"> sends)
function isValidTimeString(value) {
  return typeof value === 'string' && /^([01]\d|2[0-3]):([0-5]\d)(:[0-5]\d)?$/.test(value);
}

function isValidPhone(value) {
  return typeof value === 'string' && /^[0-9+\-\s()]{6,20}$/.test(value.trim());
}

// Date-only comparison — a reservation for "today" is still allowed
function isTodayOrFuture(dateStr) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const date = new Date(dateStr + 'T00:00:00');
  return date.getTime() >= today.getTime();
}

// Combined date+time check — catches "today, but at a time that's already passed"
function isFutureDateTime(dateStr, timeStr) {
  if (!isValidDateString(dateStr) || !isValidTimeString(timeStr)) return false;
  const target = new Date(`${dateStr}T${timeStr}`);
  return !isNaN(target.getTime()) && target.getTime() >= Date.now();
}

// Restaurant is open 10:00 AM to midnight. Any valid "HH:MM" time string
// already tops out at 23:59, so this just needs to check the opening end.
function isWithinOperatingHours(timeStr) {
  if (!isValidTimeString(timeStr)) return false;
  const [h, m] = timeStr.split(':').map(Number);
  const minutes = h * 60 + m;
  const OPEN_MINUTES = 10 * 60; // 10:00 AM
  return minutes >= OPEN_MINUTES;
}

module.exports = {
  isNonEmptyString,
  isPositiveNumber,
  isPositiveInteger,
  isValidDateString,
  isValidTimeString,
  isValidPhone,
  isTodayOrFuture,
  isFutureDateTime,
  isWithinOperatingHours
};
