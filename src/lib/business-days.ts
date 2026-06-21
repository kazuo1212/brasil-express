/**
 * Dias úteis no Brasil (seg–sex). Feriados nacionais podem ser adicionados depois.
 */
export function isBrazilBusinessDay(date: Date): boolean {
  const day = date.getDay();
  return day !== 0 && day !== 6;
}

export function startOfDayBR(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function addBrazilBusinessDays(from: Date, businessDays: number): Date {
  const result = new Date(from);
  let added = 0;

  while (added < businessDays) {
    result.setDate(result.getDate() + 1);
    if (isBrazilBusinessDay(result)) added++;
  }

  return startOfDayBR(result);
}

export function countBrazilBusinessDays(from: Date, to: Date): number {
  const start = startOfDayBR(from);
  const end = startOfDayBR(to);
  if (end <= start) return 0;

  let count = 0;
  const cursor = new Date(start);

  while (cursor < end) {
    cursor.setDate(cursor.getDate() + 1);
    if (isBrazilBusinessDay(cursor)) count++;
  }

  return count;
}

/** Data em que o pedido fica elegível para envio do código (2 dias úteis após criação) */
export function getCodeEligibleAt(createdAt: string | Date): Date {
  return addBrazilBusinessDays(new Date(createdAt), 2);
}

export function isEligibleForCodeSend(createdAt: string | Date, now = new Date()): boolean {
  return startOfDayBR(now) >= getCodeEligibleAt(createdAt);
}

export function addCalendarDays(from: Date, days: number): Date {
  const result = new Date(from);
  result.setDate(result.getDate() + days);
  return result;
}
