import { WebSocketGateway, WebSocketServer, OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';
import { ThreatLog } from './threat-log.entity';

// @WebSocketGateway abre un servidor Socket.IO
// cors: true permite conexiones desde el frontend en localhost:5173
@WebSocketGateway({ cors: { origin: '*' } })
export class EventsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  private readonly logger = new Logger(EventsGateway.name);

  // @WebSocketServer da acceso al servidor Socket.IO
  // Con él podemos emitir eventos a TODOS los clientes conectados
  @WebSocketServer()
  server!: Server;

  handleConnection(client: Socket) {
    this.logger.log(`🔌 Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`🔌 Client disconnected: ${client.id}`);
  }

  // Este método lo llama el ThreatConsumer cuando llega un mensaje de RabbitMQ
  // server.emit() manda el evento a TODOS los clientes conectados (broadcast)
  emitThreat(threat: ThreatLog) {
    this.server.emit('threat.new', threat);
    this.logger.log(`📡 Emitted threat.new to all clients`);
  }
}
