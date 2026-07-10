import { Server as SocketServer } from 'socket.io';
import { Server as HttpServer } from 'http';
import { env } from '../../config/environment';

export class SocketService {
  private static instance: SocketService;
  private io: SocketServer | null = null;

  private constructor() {}

  public static getInstance(): SocketService {
    if (!SocketService.instance) {
      SocketService.instance = new SocketService();
    }
    return SocketService.instance;
  }

  // Acoplamos Socket.io al servidor HTTP de Node.js
  public init(httpServer: HttpServer): SocketServer {
    this.io = new SocketServer(httpServer, {
      cors: {
        origin: env.CORS_ORIGIN,
        methods: ['GET', 'POST'],
        credentials: true
      }
    });

    this.setupEventListeners();
    return this.io;
  }

  private setupEventListeners(): void {
    if (!this.io) return;

    this.io.on('connection', (socket) => {
      console.log(`🔌 [WebSocket]: Nuevo cliente conectado. ID: ${socket.id}`);

      // Mecanismo Multi-Tenant: El cliente (Angular) se une a una "sala" exclusiva de su escuela
      socket.on('join-tenant-room', (tenantId: string) => {
        if (tenantId) {
          socket.join(tenantId);
          console.log(`🏫 [WebSocket]: Cliente ${socket.id} se unió a la sala del Tenant: ${tenantId}`);
        }
      });

      socket.on('disconnect', () => {
        console.log(`❌ [WebSocket]: Cliente desconectado. ID: ${socket.id}`);
      });
    });
  }

  // Método de transmisión exclusivo por Escuela para evitar fugas de datos
  public emitToTenant(tenantId: string, event: string, data: any): void {
    if (this.io) {
      this.io.to(tenantId).emit(event, data);
      console.log(`📡 [WebSocket]: Evento [${event}] emitido de forma segura al Tenant: ${tenantId}`);
    } else {
      console.warn('⚠️ [WebSocket]: Intentando emitir evento pero el servidor de Sockets no está inicializado.');
    }
  }
}