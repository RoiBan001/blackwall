import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

// @Entity() le dice a TypeORM que esta clase = una tabla en Postgres
// La tabla se llamará "threat_log" automáticamente
@Entity()
export class ThreatLog {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  type!: string;

  @Column()
  severity!: string;

  @Column()
  sourceIp!: string;

  @Column()
  targetEndpoint!: string;

  @Column({ nullable: true })
  payload!: string;

  @Column()
  description!: string;

  @CreateDateColumn()
  createdAt!: Date;
}
