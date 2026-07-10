import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';

// ==========================================================
// IMPORTACIÓN DE RUTAS DE NEGOCIO (RUTAS FIJADAS)
// ==========================================================
import authRoutes from './infrastructure/http/routes/auth.routes'; // 🔐 Capa de infraestructura perimetral
import groupRoutes from './routes/group.routes';                     // 🏫 Capa de dominio core de grupos
import userRoutes from './routes/user.routes';                       // 👥 Capa de dominio core de usuarios
import attendanceRoutes from './routes/attendance.routes';           // 📋 Capa de dominio core de asistencia (🔄 ¡AGREGADO!)

// ==========================================================
// IMPORTACIÓN DE INFRAESTRUCTURA GLOBAL
// ==========================================================
import { errorHandler } from './infrastructure/http/middlewares/error.middleware';

const app = express();

// ==========================================================
// CAPA INTERMEDIA (MIDDLEWARES PERIMETRALES)
// ==========================================================

/**
 * REGLA DE ORO CORS: Permite la comunicación cruzada con el Frontend de Angular.
 * El parámetro 'credentials: true' es mandatorio para que el navegador de la Mac
 * permita la inyección y lectura transparente de la cookie HttpOnly del Refresh Token.
 */
app.use(cors({
  origin: 'http://localhost:4200',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

// Parseadores de Carga Útil (Payloads) en peticiones HTTP
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Lector y extractor de firmas criptográficas en Cookies (Seguridad Anti-CSRF)
app.use(cookieParser());

// Monitor de Tráfico en Tiempo Real para la consola de desarrollo de Docker
app.use(morgan('dev'));


// ==========================================================
// AUTOPISTAS DE ENRUTAMIENTO (REGLAS DE NEGOCIO)
// ==========================================================

// Módulo Core de Sesiones, Registro y Autenticación Híbrida
app.use('/api/v1/auth', authRoutes);

// Módulo de Configuración y Alta de Grupos Escolares Multi-Tenant
app.use('/api/v1/groups', groupRoutes);

// Módulo de Gestión de Personal Escolar y Usuarios Multi-Tenant
app.use('/api/v1/users', userRoutes);

// Módulo de Control de Asistencias y Alertas WebSockets (🔄 ¡AGREGADO!)
app.use('/api/v1/attendance', attendanceRoutes);


// ==========================================================
// CAPA MANEJADORA DE ENDPOINTS COMPROMETIDOS (FALLBACK 404)
// ==========================================================
/**
 * Si una petición HTTP sobrevive a las autopistas de arriba sin ser atrapada,
 * significa que el recurso solicitado no existe en nuestro cluster.
 */
app.use((req: Request, res: Response, next: NextFunction) => {
  res.status(404).json({
    success: false,
    message: `Ruta inválida o inexistente: [${req.method}] ${req.originalUrl}`
  });
});


// ==========================================================
// CAPA PERIMETRAL DE CAPTURA DE ERRORES INTERNOS (FALLBACK 500)
// ==========================================================
/**
 * Interceptor centralizado de excepciones. Es el último eslabón de la cadena.
 * Si un controlador de grupos o auth lanza un error, esta capa lo atrapa,
 * limpia la pila de llamadas y responde en JSON para que el servidor nunca se caiga.
 */
app.use(errorHandler);

export default app;