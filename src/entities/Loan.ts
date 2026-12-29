import { Entity, PrimaryColumn, Column } from 'typeorm';
export type LoanStatus = 'BORROWED' | 'RETURNED';
@Entity('loans')
export class Loan {
  @PrimaryColumn({ type: 'text' }) id!: string;
  @Column({ type: 'text' }) readerId!: string;
  @Column({ type: 'text' }) bookId!: string;
  @Column({ type: 'datetime' }) borrowedAt!: Date;
  @Column({ type: 'datetime' }) dueAt!: Date;
  @Column({ type: 'datetime', nullable: true }) returnedAt!: Date | null;
  @Column({ type: 'integer', default: 0 }) renewCount!: number;
  @Column({ type: 'text', default: 'BORROWED' }) status!: LoanStatus;
}
