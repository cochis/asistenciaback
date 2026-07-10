import http from 'http';
import app from './app';
import { env } from './config/environment';
import { MongoConnection } from './infrastructure/database/mongo-connection';
import { SocketService } from './infrastructure/realtime/socket.service'; // <-- Nuevo Servicio

const startServer = async () => {
  // 1. Conectar Base de Datos
  const dbConnection = MongoConnection.getInstance();
  await dbConnection.connect();

  // 2. Crear Servidor HTTP nativo integrando Express
  const server = http.createServer(app);

  // 3. Inicializar el motor de WebSockets en el mismo puerto
  const socketService = SocketService.getInstance();
  socketService.init(server);

  // 4. Encender el servidor unificado
  server.listen(env.PORT, () => {
    console.log(`==================================================`);
    console.log(`🚀 Servidor unificado (HTTP + WebSockets) encendido`);
    console.log(`🚀 Modo: [${env.NODE_ENV}] | Puerto activo: ${env.PORT}`);
    console.log(`==================================================`);
  });

  const handleExit = (signal: string) => {
    console.log(`\n[${signal}] Cerrando de forma limpia...`);
    server.close(() => {
      console.log('🛑 Servidor cerrado.');
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => handleExit('SIGTERM'));
  process.on('SIGINT', () => handleExit('SIGINT'));
};

startServer();