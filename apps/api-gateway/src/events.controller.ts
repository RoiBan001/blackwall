import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { EventsService } from './events.service';
import { IsString, IsOptional } from 'class-validator';

export class CreateEventDto {
  @IsString()
  sourceIp!: string;

  @IsString()
  targetEndpoint!: string;

  @IsString()
  @IsOptional()
  payload!: string;

  @IsString()
  method!: string;
}

@Controller('events')
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  // POST /api/v1/events
  // 202 Accepted = "lo recibí, lo proceso en background"
  @Post()
  @HttpCode(HttpStatus.ACCEPTED)
  async analyzeEvent(@Body() dto: CreateEventDto) {
    return this.eventsService.forwardToAlertService(dto);
  }
}
