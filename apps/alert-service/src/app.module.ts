import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { AnalyzeController } from './analyze.controller';
import { ThreatDetectorService } from './threat-detector.service';
import { RabbitPublisherService } from './rabbit-publisher.service';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),

    // ClientsModule registra un cliente de RabbitMQ que podemos
    // inyectar en cualquier servicio con @Inject('BLACKWALL_QUEUE')
    // Es como tener un "canal" siempre listo para publicar mensajes
    ClientsModule.registerAsync([
      {
        name: 'BLACKWALL_QUEUE',
        inject: [ConfigService],
        useFactory: (config: ConfigService) => ({
          transport: Transport.RMQ,
          options: {
           urls: [config.get<string>('RABBITMQ_URL') ?? 'amqp://blackwall:blackwall@localhost:5672'],
            queue: 'blackwall_events',
            queueOptions: { durable: true }, // survives RabbitMQ restarts
          },
        }),
      },
    ]),
  ],
  controllers: [AnalyzeController],
  providers: [ThreatDetectorService, RabbitPublisherService],
})
export class AppModule {}
