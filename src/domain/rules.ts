import type { Loan } from '../entities/Loan';
export const MAX_BORROW_LIMIT = 5;
export const BORROW_DAYS = 30;
export const RENEW_DAYS = 15;
export const MAX_RENEW_COUNT = 1;
export function addDays(d: Date, n: number) { return new Date(d.getTime() + n * 86400000); }
export function isOverdue(l: Pick<Loan, 'status' | 'dueAt'>, now: Date) {
  return l.status === 'BORROWED' && new Date(l.dueAt).getTime() < now.getTime();
}
