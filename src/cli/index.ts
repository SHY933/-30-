import 'reflect-metadata';
import { createDataSource } from '../infra/db';
import { CatalogService } from '../usecases/CatalogService';
import { BorrowingService } from '../usecases/BorrowingService';
const args = process.argv.slice(2);
const cmd = args[0];
const f: Record<string, string> = {};
for (let i = 1; i < args.length; i += 2) if (args[i]?.startsWith('--')) f[args[i].slice(2)] = args[i + 1] ?? '';
const ds = createDataSource(process.env.LIBRARY_DB || 'data/library.sqlite');
await ds.initialize();
const c = new CatalogService(ds), b = new BorrowingService(ds);
try {
  if (cmd === 'book:add') console.log(await c.addBook({ id: f.id, title: f.title, author: f.author, isbn: f.isbn, totalCopies: Number(f.totalCopies), availableCopies: f.availableCopies ? Number(f.availableCopies) : undefined }));
  else if (cmd === 'book:list') console.log(await c.listBooks());
  else if (cmd === 'book:search') console.log(await c.searchBooks(f.q ?? ''));
  else if (cmd === 'reader:add') console.log(await c.addReader({ id: f.id, name: f.name, contact: f.contact }));
  else if (cmd === 'reader:find') console.log(await c.findReader(f.id));
  else if (cmd === 'borrow') console.log(await b.borrow(f.readerId, f.bookId));
  else if (cmd === 'return') console.log(await b.returnBook(f.loanId));
  else if (cmd === 'renew') console.log(await b.renewBook(f.loanId));
  else if (cmd === 'loans') console.log(await b.listLoansByReader(f.readerId));
  else console.log('用法: book:add | book:list | book:search | reader:add | reader:find | borrow | return | renew | loans');
} catch (e: any) { console.error(e.code ?? e.message); process.exitCode = 1; }
await ds.destroy();
