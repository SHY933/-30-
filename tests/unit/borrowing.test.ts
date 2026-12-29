import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import type { DataSource } from 'typeorm';
import { createDataSource } from '../../src/infra/db';
import { CatalogService } from '../../src/usecases/CatalogService';
import { BorrowingService } from '../../src/usecases/BorrowingService';
import { Loan } from '../../src/entities/Loan';
let ds: DataSource, catalog: CatalogService, borrow: BorrowingService;
const now = new Date('2026-12-29T10:00:00Z');
beforeEach(async () => { ds = createDataSource(':memory:'); await ds.initialize(); catalog = new CatalogService(ds); borrow = new BorrowingService(ds); });
afterEach(async () => { if (ds.isInitialized) await ds.destroy(); });
async function seed(id = 'B1', copies = 1, reader = 'R1') {
  await catalog.addReader({ id: reader, name: '测试读者', contact: '13800000000' });
  await catalog.addBook({ id, title: '测试图书' + id, author: '作者', isbn: 'ISBN-' + id, totalCopies: Math.max(1, copies), availableCopies: copies });
}
describe('迭代 1 借书', () => {
  it('AC-1.1 正常借书', async () => {
    await seed('B1', 1);
    const loan = await borrow.borrow('R1', 'B1', now);
    expect(loan.status).toBe('BORROWED');
    expect(loan.dueAt.getTime() - now.getTime()).toBe(30 * 86400000);
    expect((await catalog.findBook('B1'))!.availableCopies).toBe(0);
  });
  it('AC-1.2 达到借阅上限', async () => {
    await catalog.addReader({ id: 'R1', name: '读者', contact: '1' });
    for (let i = 1; i <= 5; i++) await catalog.addBook({ id: 'B' + i, title: '书' + i, author: 'a', isbn: 'i' + i, totalCopies: 1 });
    for (let i = 1; i <= 5; i++) await borrow.borrow('R1', 'B' + i, now);
    await expect(borrow.borrow('R1', 'B1', now)).rejects.toMatchObject({ code: 'READER_BORROW_LIMIT_REACHED' });
  });
  it('AC-1.3 逾期读者禁止借书', async () => {
    await seed('B1', 1);
    await ds.getRepository(Loan).save({ id: 'old', readerId: 'R1', bookId: 'B1', borrowedAt: new Date('2026-10-01'), dueAt: new Date('2026-11-01'), returnedAt: null, renewCount: 0, status: 'BORROWED' });
    await expect(borrow.borrow('R1', 'B1', now)).rejects.toMatchObject({ code: 'READER_HAS_OVERDUE_LOAN' });
  });
  it('AC-1.4 无可用副本', async () => {
    await seed('B1', 0);
    await expect(borrow.borrow('R1', 'B1', now)).rejects.toMatchObject({ code: 'BOOK_NO_AVAILABLE_COPIES' });
  });
});
describe('迭代 2 还书', () => {
  it('AC-2.1 正常还书', async () => {
    await seed('B1', 1);
    const loan = await borrow.borrow('R1', 'B1', now);
    const ret = await borrow.returnBook(loan.id, now);
    expect(ret.status).toBe('RETURNED');
    expect(ret.returnedAt).toBeTruthy();
    expect((await catalog.findBook('B1'))!.availableCopies).toBe(1);
  });
  it('AC-2.2 重复还书', async () => {
    await seed('B1', 1);
    const loan = await borrow.borrow('R1', 'B1', now);
    await borrow.returnBook(loan.id, now);
    await expect(borrow.returnBook(loan.id, now)).rejects.toMatchObject({ code: 'LOAN_ALREADY_RETURNED' });
  });
});
describe('迭代 3 续借', () => {
  it('AC-3.1 正常续借', async () => {
    await seed('B1', 1);
    const loan = await borrow.borrow('R1', 'B1', now);
    const before = loan.dueAt.getTime();
    const r = await borrow.renewBook(loan.id, now);
    expect(r.renewCount).toBe(1);
    expect(r.dueAt.getTime() - before).toBe(15 * 86400000);
  });
  it('AC-3.2 重复续借', async () => {
    await seed('B1', 1);
    const loan = await borrow.borrow('R1', 'B1', now);
    await borrow.renewBook(loan.id, now);
    const due = (await ds.getRepository(Loan).findOneByOrFail({ id: loan.id })).dueAt.getTime();
    await expect(borrow.renewBook(loan.id, now)).rejects.toMatchObject({ code: 'LOAN_ALREADY_RENEWED' });
    expect((await ds.getRepository(Loan).findOneByOrFail({ id: loan.id })).dueAt.getTime()).toBe(due);
  });
});
describe('迭代 4 查询', () => {
  it('AC-4.1 查询读者借阅记录', async () => {
    await seed('B1', 1);
    await borrow.borrow('R1', 'B1', now);
    const list = await borrow.listLoansByReader('R1', now);
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({ bookTitle: '测试图书B1', status: 'BORROWED', renewCount: 0, overdue: false });
  });
  it('AC-4.2 逾期状态识别', async () => {
    await seed('B1', 1);
    await ds.getRepository(Loan).save({ id: 'old', readerId: 'R1', bookId: 'B1', borrowedAt: new Date('2026-10-01'), dueAt: new Date('2026-11-01'), returnedAt: null, renewCount: 0, status: 'BORROWED' });
    const list = await borrow.listLoansByReader('R1', now);
    expect(list[0].overdue).toBe(true);
  });
});
