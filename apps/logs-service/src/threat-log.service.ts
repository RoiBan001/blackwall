import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ThreatLog } from './threat-log.entity';

@Injectable()
export class ThreatLogService {
  // @InjectRepository inyecta el "repositorio" de TypeORM
  // El repositorio es la capa que habla con la base de datos
  constructor(
    @InjectRepository(ThreatLog)
    private readonly repo: Repository<ThreatLog>,
  ) {}

  async save(data: Partial<ThreatLog>): Promise<ThreatLog> {
    const log = this.repo.create(data);
    return this.repo.save(log);
  }

  async findAll(): Promise<ThreatLog[]> {
    // Devuelve los últimos 100 logs ordenados por fecha descendente
    return this.repo.find({
      order: { createdAt: 'DESC' },
      take: 100,
    });
  }

  async getStats() {
    // Agrupa por tipo de amenaza y cuenta cuántas hay de cada una
    // Esto es lo que alimenta las métricas del dashboard
    return this.repo
      .createQueryBuilder('log')
      .select('log.type', 'type')
      .addSelect('log.severity', 'severity')
      .addSelect('COUNT(*)', 'count')
      .groupBy('log.type')
      .addGroupBy('log.severity')
      .getRawMany();
  }
}
