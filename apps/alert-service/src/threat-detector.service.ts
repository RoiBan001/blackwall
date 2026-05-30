import { Injectable, Logger } from '@nestjs/common';
import { randomUUID } from 'crypto';

// Estas son las "firmas" de ataque — patrones regex que buscamos en el payload
// En un sistema real habría miles de estas reglas (como OWASP ModSecurity CRS)
const THREAT_SIGNATURES = [
  {
    type: 'SQL_INJECTION',
    severity: 'CRITICAL',
    // Busca palabras clave típicas de SQL Injection
    pattern: /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|UNION|OR|AND)\b.*(-{2}|;|'|"))|('.*')|(\d=\d)/i,
    description: 'SQL Injection attempt detected',
  },
  {
    type: 'XSS',
    severity: 'HIGH',
    // Busca tags script, event handlers de JS, o javascript: en URLs
    pattern: /<script[\s\S]*?>|javascript:|on\w+\s*=|<iframe|<img[^>]+onerror/i,
    description: 'Cross-Site Scripting (XSS) attempt detected',
  },
  {
    type: 'PATH_TRAVERSAL',
    severity: 'HIGH',
    // Busca intentos de salir del directorio raíz (../../etc/passwd)
    pattern: /\.\.[\/\\]|%2e%2e[\/\\]|\.\.%2f/i,
    description: 'Path traversal attempt detected',
  },
  {
    type: 'ENDPOINT_SCAN',
    severity: 'MEDIUM',
    // Busca intentos de acceder a rutas de admin/configuración
    pattern: /(\/admin|\/config|\/\.env|\/wp-admin|\/phpmyadmin|\/etc\/passwd)/i,
    description: 'Endpoint scanning detected',
  },
];

@Injectable()
export class ThreatDetectorService {
  private readonly logger = new Logger(ThreatDetectorService.name);

  analyze(dto: { sourceIp: string; targetEndpoint: string; payload: string; method: string }) {
    // Combinamos todo en un string para analizar de una sola vez
    const target = `${dto.targetEndpoint} ${dto.payload}`;

    // Iteramos las firmas hasta encontrar una coincidencia
    for (const sig of THREAT_SIGNATURES) {
      if (sig.pattern.test(target)) {
        const threat = {
          id: randomUUID(),
          threatDetected: true,
          type: sig.type,
          severity: sig.severity,
          description: sig.description,
          sourceIp: dto.sourceIp,
          targetEndpoint: dto.targetEndpoint,
          payload: dto.payload,
          method: dto.method,
          timestamp: new Date().toISOString(),
        };

        this.logger.warn(
          `🚨 THREAT DETECTED: ${sig.type} from ${dto.sourceIp} → ${dto.targetEndpoint}`,
        );

        return threat;
      }
    }

    // Si no coincidió ninguna firma, la request es limpia
    this.logger.log(`✅ Clean request from ${dto.sourceIp}`);
    return {
      threatDetected: false,
      sourceIp: dto.sourceIp,
      targetEndpoint: dto.targetEndpoint,
      timestamp: new Date().toISOString(),
    };
  }
}
