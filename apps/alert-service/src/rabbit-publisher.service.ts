import { Inject, Injectable, Logger } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';

@Injectable()
export class RabbitPublisherService {
  private readonly logger = new Logger(RabbitPublisherService.name);

  // Inyectamos el cliente de RabbitMQ que registramos en app.module.ts
  constructor(@Inject('BLACKWALL_QUEUE') private readonly client: ClientProxy) {}

  async publishThreat(threat: Record<string, unknown>) {
    // emit() publica un mensaje en la cola y NO espera respuesta (fire and forget)
    // El pattern 'threat.detected' es como el "asunto" del mensaje
    // El logs-service escuchará exactamente este pattern
    this.client.emit('threat.detected', threat);
    this.logger.log(`📨 Published threat to RabbitMQ: ${threat['type']}`);
  }
}
