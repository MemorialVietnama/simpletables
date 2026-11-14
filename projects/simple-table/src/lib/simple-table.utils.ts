export function getPath(row: any, path: string): any {
  return path.split('.').reduce((acc, key) => (acc == null ? acc : acc[key]), row);
}

/** Понимает Date, 'dd-mm-yyyy', 'yyyy-mm-dd' (как локальную дату) и любой ISO */
export function toDate(value: unknown): Date | null {
  if (value instanceof Date) return value;
  if (typeof value !== 'string' || !value) return null;
  let m = /^(\d{2})-(\d{2})-(\d{4})$/.exec(value);
  if (m) return new Date(+m[3], +m[2] - 1, +m[1]);
  m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
  const d = new Date(value);
  return isNaN(d.getTime()) ? null : d;
}

export function sameDay(a: Date, b: Date): boolean {
  return a.toDateString() === b.toDateString();
}

export function compare(a: any, b: any, locale: string): number {
  if (a == null || b == null) return a == null ? (b == null ? 0 : -1) : 1;
  if (typeof a === 'string' && typeof b === 'string') return a.localeCompare(b, locale, { numeric: true });
  return a < b ? -1 : a > b ? 1 : 0;
}

export function isEmpty(v: unknown): boolean {
  return v === null || v === undefined || (typeof v === 'string' && v.trim() === '');
}
