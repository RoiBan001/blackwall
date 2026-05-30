import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { IsString, IsOptional } from 'class-validator';
import { ThreatDetectorService } from './threat-detector.service';
import { RabbitPublisherService } from './rabbit-publisher.service';

export class AnalyzeDto {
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

@Controller('analyze')
export class AnalyzeController {
  constructor(
    private readonly detector: ThreatDetectorService,
    private readonly publisher: RabbitPublisherService,
  ) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  async analyze(@Body() dto: AnalyzeDto) {
    // 1. Analizamos el payload buscando patrones de ataque
    const result = this.detector.analyze(dto);

    // 2. Si se detectó una amenaza, la publicamos en RabbitMQ
    //    para que el logs-service la procese
    if (result.threatDetected) {
      await this.publisher.publishThreat(result);
    }

    return result;
  }
}
