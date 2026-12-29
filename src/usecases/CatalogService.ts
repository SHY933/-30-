import type { DataSource } from 'typeorm';
import { Book } from '../entities/Book';
import { Reader } from '../entities/Reader';
import { BusinessError } from '../domain/errors';
import { bookInputSchema, readerInputSchema, parseOrThrow } from '../domain/validation';
export class CatalogService {
  constructor(private readonly ds: DataSource) {}
  async addBook(input: { id: string; title: string; author: string; isbn: string; totalCopies: number; availableCopies?: number }) {
    const d = parseOrThrow(bookInputSchema, input);
    const repo = this.ds.getRepository(Book);
    if (await repo.findOneBy({ id: d.id })) throw new BusinessError('BOOK_ALREADY_EXISTS');
    return repo.save(repo.create({ ...d, availableCopies: d.availableCopies ?? d.totalCopies }));
  }
  async findBook(id: string) { return this.ds.getRepository(Book).findOneBy({ id }); }
  async listBooks() { return this.ds.getRepository(Book).find(); }
  async searchBooks(k: string) {
    const all = await this.listBooks(); const s = k.toLowerCase();
    return all.filter((b) => b.title.toLowerCase().includes(s) || b.isbn.toLowerCase().includes(s));
  }
  async addReader(input: { id: string; name: string; contact: string }) {
    const d = parseOrThrow(readerInputSchema, input);
    const repo = this.ds.getRepository(Reader);
    if (await repo.findOneBy({ id: d.id })) throw new BusinessError('READER_ALREADY_EXISTS');
    return repo.save(repo.create(d));
  }
  async findReader(id: string) { return this.ds.getRepository(Reader).findOneBy({ id }); }
  async listReaders() { return this.ds.getRepository(Reader).find(); }
}
