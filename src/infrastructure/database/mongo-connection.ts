import mongoose from 'mongoose';
import { env } from '../../config/environment';

export class MongoConnection {
  private static instance: MongoConnection;
  private isConnected = false;

  private constructor() {
    this.setupEventListeners();
  }

  public static getInstance(): MongoConnection {
    if (!MongoConnection.instance) {
      MongoConnection.instance = new MongoConnection();
    }
    return MongoConnection.instance;
  }

  public async connect(): Promise<void> {
    if (this.isConnected) {
      console.log('⚠️ [Database]: Mongoose ya está conectado.');
      return;
    }

    try {
      // Configuraciones de optimización para producción
      mongoose.set('strictQuery', true);

      await mongoose.connect(env.DB_CNNLocal, {
        autoIndex: true, // Construye índices automáticamente (ideal para desarrollo/staging)
        maxPoolSize: 10, // Máximo de 10 conexiones simultáneas por contenedor
      });

      this.isConnected = true;
    } catch (error) {
      console.error('❌ [Database]: Error crítico al conectar a MongoDB:', error);
      process.exit(1); // Si la base de datos se cae al inicio, matamos el proceso
    }
  }

  private setupEventListeners(): void {
    mongoose.connection.on('connected', () => {
      console.log('🍃 [Database]: Conexión exitosa a MongoDB (Ecosistema Multi-Tenant)');
    });

    mongoose.connection.on('error', (err) => {
      console.error(`❌ [Database]: Error en la conexión activa: ${err}`);
    });

    mongoose.connection.on('disconnected', () => {
      console.log('🛑 [Database]: MongoDB desconectado.');
      this.isConnected = false;
    });
  }
}