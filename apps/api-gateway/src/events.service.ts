import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { CreateEventDto } from './events.controller';

@Injectable()
export class EventsService {
  private readonly logger = new Logger(EventsService.name);

  constructor(
    private readonly http: HttpService,
    private readonly config: ConfigService,
  ) {}

  async forwardToAlertService(dto: CreateEventDto) {
    const alertUrl = this.config.get<string>('ALERT_SERVICE_URL');
    this.logger.log(`Forwarding event from ${dto.sourceIp}`);

    const { data } = await firstValueFrom(
      this.http.post(`${alertUrl}/api/v1/analyze`, dto),
    );

    return data;
  }
}
