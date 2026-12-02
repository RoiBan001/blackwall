import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { AppModule } from './app.module';

async function bootstrap() {
  // createApplicationContext crea la app normal (HTTP + WebSockets)
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api/v1');
  app.enableCors();

  // connectMicroservice() le agrega al mismo proceso la capacidad
  // de escuchar mensajes de RabbitMQ — ambos corren en paralelo
  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.RMQ,
    options: {
      urls: [process.env.RABBITMQ_URL ?? 'amqp://blackwall:blackwall@localhost:5672'],
      queue: 'blackwall_events',      // debe ser la misma cola que publica el alert-service
      queueOptions: { durable: true },
    },
  });

  // startAllMicroservices() arranca el consumer de RabbitMQ
  await app.startAllMicroservices();
  // listen() arranca el servidor HTTP + WebSockets
  await app.listen(3004);

  console.log('🛡️ Logs Service running on port 3004 (HTTP + WS + RabbitMQ consumer)');
}
bootstrap();
