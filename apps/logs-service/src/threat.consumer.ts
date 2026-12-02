import { Controller, Logger } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { ThreatLogService } from './threat-log.service';
import { EventsGateway } from './events.gateway';

// Aunque usa @Controller, este no expone endpoints HTTP
// Es un "consumer" de mensajes de RabbitMQ
@Controller()
export class ThreatConsumer {
  private readonly logger = new Logger(ThreatConsumer.name);

  constructor(
    private readonly logService: ThreatLogService,
    private readonly gateway: EventsGateway,
  ) {}

  // @EventPattern('threat.detected') le dice a NestJS:
  // "cuando llegue un mensaje con este pattern en RabbitMQ, ejecuta este método"
  // Es el equivalente de @Post() pero para mensajería asíncrona
  @EventPattern('threat.detected')
  async handleThreat(@Payload() threat: any) {
    this.logger.warn(`📥 Received threat from RabbitMQ: ${threat.type}`);

    // 1. Guardar en Postgres para persistencia histórica
    const saved = await this.logService.save({
      type: threat.type,
      severity: threat.severity,
      sourceIp: threat.sourceIp,
      targetEndpoint: threat.targetEndpoint,
      payload: threat.payload,
      description: threat.description,
    });

    // 2. Emitir por WebSocket para que el dashboard lo muestre
    //    EN TIEMPO REAL sin que el usuario recargue la página
    this.gateway.emitThreat(saved);

    this.logger.log(`✅ Threat saved (id: ${saved.id}) and emitted to dashboard`);
  }
}
