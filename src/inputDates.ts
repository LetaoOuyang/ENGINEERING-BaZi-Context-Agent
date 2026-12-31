export function isCalendarDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

// Keep numeric form values, but never turn an empty answer or boolean into a dated event.
export function eventYear(value: unknown): number {
  const year = typeof value === "string" && /^\d+$/.test(value.trim()) ? Number(value) : value;
  return typeof year === "number" && Number.isSafeInteger(year) && year > 0 ? year : NaN;
}
