import { Controller, Get } from '@nestjs/common';
import { ThreatLogService } from './threat-log.service';

// Este controller expone endpoints REST para que el frontend
// pueda cargar el historial de amenazas cuando abre el dashboard
@Controller('logs')
export class ThreatLogController {
  constructor(private readonly service: ThreatLogService) {}

  // GET /api/v1/logs → historial de las últimas 100 amenazas
  @Get()
  findAll() {
    return this.service.findAll();
  }

  // GET /api/v1/logs/stats → métricas agrupadas por tipo
  @Get('stats')
  getStats() {
    return this.service.getStats();
  }
}
