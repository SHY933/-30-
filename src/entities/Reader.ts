import { Entity, PrimaryColumn, Column } from 'typeorm';
@Entity('readers')
export class Reader {
  @PrimaryColumn({ type: 'text' }) id!: string;
  @Column({ type: 'text' }) name!: string;
  @Column({ type: 'text' }) contact!: string;
}
