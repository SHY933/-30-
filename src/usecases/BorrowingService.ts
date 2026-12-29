import type { DataSource } from 'typeorm';
import { randomUUID } from 'node:crypto';
import { Book } from '../entities/Book';
import { Reader } from '../entities/Reader';
import { Loan } from '../entities/Loan';
import { BusinessError } from '../domain/errors';
import { MAX_BORROW_LIMIT, BORROW_DAYS, RENEW_DAYS, MAX_RENEW_COUNT, addDays, isOverdue } from '../domain/rules';
export class BorrowingService {
  constructor(private readonly ds: DataSource) {}
  async borrow(readerId: string, bookId: string, now = new Date()) {
    if (!readerId || !bookId) throw new BusinessError('INVALID_INPUT');
    return this.ds.transaction(async (m) => {
      const reader = await m.findOneBy(Reader, { id: readerId });
      if (!reader) throw new BusinessError('READER_NOT_FOUND');
      const book = await m.findOneBy(Book, { id: bookId });
      if (!book) throw new BusinessError('BOOK_NOT_FOUND');
      const active = await m.find(Loan, { where: { readerId, status: 'BORROWED' } });
      if (active.some((l) => isOverdue(l, now))) throw new BusinessError('READER_HAS_OVERDUE_LOAN');
      if (active.length >= MAX_BORROW_LIMIT) throw new BusinessError('READER_BORROW_LIMIT_REACHED');
      if (book.availableCopies <= 0) throw new BusinessError('BOOK_NO_AVAILABLE_COPIES');
      const loan = m.create(Loan, { id: 'loan-' + randomUUID(), readerId, bookId, borrowedAt: now, dueAt: addDays(now, BORROW_DAYS), returnedAt: null, renewCount: 0, status: 'BORROWED' });
      book.availableCopies -= 1;
      await m.save(book); await m.save(loan);
      return loan;
    });
  }
  async returnBook(loanId: string, now = new Date()) {
    return this.ds.transaction(async (m) => {
      const loan = await m.findOneBy(Loan, { id: loanId });
      if (!loan) throw new BusinessError('LOAN_NOT_FOUND');
      if (loan.status === 'RETURNED' || loan.returnedAt) throw new BusinessError('LOAN_ALREADY_RETURNED');
      const book = await m.findOneBy(Book, { id: loan.bookId });
      if (!book) throw new BusinessError('BOOK_NOT_FOUND');
      loan.status = 'RETURNED'; loan.returnedAt = now;
      book.availableCopies = Math.min(book.totalCopies, book.availableCopies + 1);
      await m.save(loan); await m.save(book);
      return loan;
    });
  }
  async renewBook(loanId: string, now = new Date()) {
    return this.ds.transaction(async (m) => {
      const loan = await m.findOneBy(Loan, { id: loanId });
      if (!loan) throw new BusinessError('LOAN_NOT_FOUND');
      if (loan.status === 'RETURNED') throw new BusinessError('LOAN_ALREADY_RETURNED');
      if (loan.renewCount >= MAX_RENEW_COUNT) throw new BusinessError('LOAN_ALREADY_RENEWED');
      if (isOverdue(loan, now)) throw new BusinessError('LOAN_OVERDUE_CANNOT_RENEW');
      loan.renewCount += 1;
      loan.dueAt = addDays(new Date(loan.dueAt), RENEW_DAYS);
      await m.save(loan);
      return loan;
    });
  }
  async listLoansByReader(readerId: string, now = new Date()) {
    if (!(await this.ds.getRepository(Reader).findOneBy({ id: readerId }))) throw new BusinessError('READER_NOT_FOUND');
    const loans = await this.ds.getRepository(Loan).find({ where: { readerId }, order: { borrowedAt: 'ASC' } });
    const books = await this.ds.getRepository(Book).find();
    const bm = new Map(books.map((b) => [b.id, b]));
    return loans.map((l) => ({
      loanId: l.id, readerId: l.readerId, bookId: l.bookId, bookTitle: bm.get(l.bookId)?.title ?? '',
      borrowedAt: l.borrowedAt, dueAt: l.dueAt, returnedAt: l.returnedAt,
      status: l.status, renewCount: l.renewCount, overdue: isOverdue(l, now),
    }));
  }
}
