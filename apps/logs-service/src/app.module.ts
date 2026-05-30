import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThreatLog } from './threat-log.entity';
import { ThreatLogController } from './threat-log.controller';
import { ThreatLogService } from './threat-log.service';
import { ThreatConsumer } from './threat.consumer';
import { EventsGateway } from './events.gateway';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get('POSTGRES_HOST'),
        port: config.get<number>('POSTGRES_PORT'),
        username: config.get('POSTGRES_USER'),
        password: config.get('POSTGRES_PASSWORD'),
        database: config.get('POSTGRES_DB'),
        entities: [ThreatLog],
        synchronize: true,
      }),
    }),
    TypeOrmModule.forFeature([ThreatLog]),
  ],
  // ThreatConsumer va aquí en controllers, NO en providers
  // NestJS registra los @EventPattern solo en controllers
  controllers: [ThreatLogController, ThreatConsumer],
  providers: [ThreatLogService, EventsGateway],
})
export class AppModule {}