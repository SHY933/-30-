import { Entity, PrimaryColumn, Column } from 'typeorm';
@Entity('books')
export class Book {
  @PrimaryColumn({ type: 'text' }) id!: string;
  @Column({ type: 'text' }) title!: string;
  @Column({ type: 'text' }) author!: string;
  @Column({ type: 'text' }) isbn!: string;
  @Column({ type: 'integer' }) totalCopies!: number;
  @Column({ type: 'integer' }) availableCopies!: number;
}
