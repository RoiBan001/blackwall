import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { api } from '../services/api';

// Tipado del objeto que llega desde el backend
interface ThreatLog {
  id: string;
  type: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  sourceIp: string;
  targetEndpoint: string;
  payload: string;
  description: string;
  createdAt: string;
}

// Colores por severidad — clases de Tailwind con la paleta BlackWall
const SEVERITY_COLORS = {
  CRITICAL: 'text-red-400 border-red-500',
  HIGH:     'text-orange-400 border-orange-500',
  MEDIUM:   'text-yellow-400 border-yellow-500',
  LOW:      'text-green-400 border-green-500',
};

const THREAT_ICONS = {
  SQL_INJECTION:  '💉',
  XSS:            '🔀',
  PATH_TRAVERSAL: '📂',
  ENDPOINT_SCAN:  '🔍',
};

let socket: Socket;

export default function Dashboard() {
  const [threats, setThreats] = useState<ThreatLog[]>([]);
  const [connected, setConnected] = useState(false);
  const [stats, setStats] = useState<Record<string, number>>({});

  useEffect(() => {
    // 1. Cargar historial al abrir el dashboard
    api.get('/logs').then(res => setThreats(res.data));
    api.get('/logs/stats').then(res => {
      // Convertimos el array [{type, count}] en un objeto {SQL_INJECTION: 5, ...}
      const s: Record<string, number> = {};
      res.data.forEach((row: any) => { s[row.type] = parseInt(row.count); });
      setStats(s);
    });

    // 2. Conectar al WebSocket del logs-service
    // El proxy de Vite redirige /socket.io → localhost:3004
    socket = io({ path: '/socket.io', transports: ['websocket'] });

    socket.on('connect', () => {
      console.log('🔌 WebSocket connected');
      setConnected(true);
    });

    socket.on('disconnect', () => setConnected(false));

    // 3. Escuchar el evento 'threat.new' que emite el EventsGateway
    //    Cada vez que llega, lo añadimos al INICIO de la lista (más reciente primero)
    socket.on('threat.new', (threat: ThreatLog) => {
      console.log('🚨 New threat received via WebSocket:', threat);
      setThreats(prev => [threat, ...prev.slice(0, 99)]);
      setStats(prev => ({ ...prev, [threat.type]: (prev[threat.type] || 0) + 1 }));
    });

    // Cleanup: desconectar cuando el componente se desmonta
    return () => { socket?.disconnect(); };
  }, []);

  return (
    <div className="min-h-screen bg-[#0a0e17] text-[#e2e8f0] font-mono p-6">

      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-[#00d4ff] tracking-widest">
            🛡️ BLACKWALL
          </h1>
          <p className="text-[#4b5563] text-xs mt-1">Cyber Defense & Threat Monitoring</p>
        </div>
        {/* Indicador de conexión WebSocket */}
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${connected ? 'bg-green-400 animate-pulse' : 'bg-red-500'}`} />
          <span className="text-xs text-[#4b5563]">
            {connected ? 'LIVE' : 'DISCONNECTED'}
          </span>
        </div>
      </div>

      {/* Stats cards — una por tipo de amenaza */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {['SQL_INJECTION', 'XSS', 'PATH_TRAVERSAL', 'ENDPOINT_SCAN'].map(type => (
          <div key={type} className="bg-[#111827] border border-[#1f2937] rounded p-4">
            <p className="text-[#4b5563] text-xs uppercase tracking-widest mb-1">
              {THREAT_ICONS[type as keyof typeof THREAT_ICONS]} {type.replace('_', ' ')}
            </p>
            <p className="text-3xl font-bold text-[#ff3d57]">
              {stats[type] || 0}
            </p>
          </div>
        ))}
      </div>

      {/* Tabla de amenazas en tiempo real */}
      <div className="bg-[#111827] border border-[#1f2937] rounded">
        <div className="px-4 py-3 border-b border-[#1f2937] flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#00d4ff] tracking-widest">
            THREAT LOG
          </h2>
          <span className="text-xs text-[#4b5563]">{threats.length} events</span>
        </div>

        <div className="divide-y divide-[#1f2937] max-h-[500px] overflow-y-auto">
          {threats.length === 0 ? (
            <div className="px-4 py-8 text-center text-[#4b5563] text-sm">
              No threats detected. System monitoring...
            </div>
          ) : (
            threats.map(threat => (
              <div key={threat.id} className="px-4 py-3 hover:bg-[#0a0e17] transition-colors">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-lg">
                        {THREAT_ICONS[threat.type as keyof typeof THREAT_ICONS] || '⚠️'}
                      </span>
                      {/* Badge de severidad con color dinámico */}
                      <span className={`text-xs font-bold border px-2 py-0.5 rounded ${SEVERITY_COLORS[threat.severity]}`}>
                        {threat.severity}
                      </span>
                      <span className="text-white text-sm font-bold">{threat.type}</span>
                    </div>
                    <p className="text-[#4b5563] text-xs">{threat.description}</p>
                    <div className="flex gap-4 mt-1">
                      <span className="text-[#00d4ff] text-xs">IP: {threat.sourceIp}</span>
                      <span className="text-[#4b5563] text-xs truncate">→ {threat.targetEndpoint}</span>
                    </div>
                    {threat.payload && (
                      <code className="text-red-400 text-xs block mt-1 truncate">
                        {threat.payload.substring(0, 80)}
                      </code>
                    )}
                  </div>
                  <span className="text-[#4b5563] text-xs whitespace-nowrap">
                    {new Date(threat.createdAt).toLocaleTimeString()}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Panel de prueba — para enviar ataques de prueba desde el propio dashboard */}
      <TestPanel />
    </div>
  );
}

// Componente de prueba — útil para ver el flujo sin necesitar Postman
function TestPanel() {
  const [sending, setSending] = useState(false);

  const attacks = [
    {
      label: '💉 SQL Injection',
      payload: "' OR 1=1 --",
      endpoint: '/api/users',
    },
    {
      label: '🔀 XSS Attack',
      payload: '<script>alert("xss")</script>',
      endpoint: '/api/search',
    },
    {
      label: '📂 Path Traversal',
      payload: '../../etc/passwd',
      endpoint: '/api/files',
    },
    {
      label: '🔍 Endpoint Scan',
      payload: '',
      endpoint: '/admin/config',
    },
  ];

  const sendAttack = async (attack: typeof attacks[0]) => {
    setSending(true);
    try {
      await api.post('/events', {
        sourceIp: `${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}`,
        targetEndpoint: attack.endpoint,
        payload: attack.payload,
        method: 'POST',
      });
    } catch (e) {
      console.error(e);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mt-6 bg-[#111827] border border-[#1f2937] rounded p-4">
      <h3 className="text-xs font-bold text-[#ffb800] tracking-widest mb-3">
        ⚡ TEST PANEL — Simulate Attacks
      </h3>
      <div className="flex flex-wrap gap-2">
        {attacks.map(attack => (
          <button
            key={attack.label}
            onClick={() => sendAttack(attack)}
            disabled={sending}
            className="text-xs px-3 py-2 bg-[#0a0e17] border border-[#1f2937] rounded hover:border-[#ff3d57] hover:text-[#ff3d57] transition-colors disabled:opacity-50"
          >
            {attack.label}
          </button>
        ))}
      </div>
      <p className="text-[#4b5563] text-xs mt-2">
        Cada botón envía un POST a /api/v1/events → gateway → alert-service → RabbitMQ → logs-service → WebSocket → aquí
      </p>
    </div>
  );
}
