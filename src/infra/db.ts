import 'reflect-metadata';
import path from 'node:path';
import fs from 'node:fs';
import { DataSource } from 'typeorm';
import { Book } from '../entities/Book';
import { Reader } from '../entities/Reader';
import { Loan } from '../entities/Loan';
export function createDataSource(database = ':memory:'): DataSource {
  if (database !== ':memory:') fs.mkdirSync(path.dirname(database), { recursive: true });
  return new DataSource({ type: 'better-sqlite3', database, entities: [Book, Reader, Loan], synchronize: true, logging: false });
}
