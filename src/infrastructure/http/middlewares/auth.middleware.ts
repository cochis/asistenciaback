import { Request, Response, NextFunction } from 'express';
import { TokenService, TokenPayload } from '../../security/token.service';
 
// =========================================================================
// EXTENSIÓN DE INTERFAZ GLOBAL (EXPRESS)
// =========================================================================
declare global {
  namespace Express {
    interface Request {
      user?: TokenPayload;
      tenantId?: string; // 🏫 Acceso directo al pool de Mongoose para aislamiento automático
    }
  }
}

// =========================================================================
// GUARDIA PERIMETRAL DE AUTENTICACIÓN (AUTH GUARD)
// =========================================================================
export const authGuard = (req: Request, res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization;

  // 1. Filtro perimetral: Validar presencia y formato del token Bearer
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ 
      success: false, 
      message: 'Acceso denegado. Credenciales de seguridad no proporcionadas.' 
    });
    return;
  }

  // Extraemos el string criptográfico puro del JWT
  const token = authHeader.split(' ')[1];

  try {
    // 2. Verificación criptográfica de la firma del token
    const decoded = TokenService.verifyAccessToken(token);
    
    /**
     * 3. INYECCIÓN DE CONTEXTO MULTI-TENANT
     * Seteamos el payload decodificado en req.user e inyectamos el tenantId
     * en la raíz para que el plugin de base de datos se encargue del aislamiento.
     */
    req.user = decoded;
    req.tenantId = decoded.tenantId; 
    
    // Todo en orden. Damos luz verde hacia el controlador (ej: createGroup)
    next();
  } catch (error) {
    // 4. Captura de firmas corruptas, alteradas o tokens expirados
    res.status(401).json({ 
      success: false, 
      message: 'Sesión inválida o expirada. Por favor, vuelva a iniciar sesión.' 
    });
  }
};

// =========================================================================
// ALIAS DE RETROCOMPATIBILIDAD
// =========================================================================
// Exportamos también como 'authenticate' para no romper módulos previos del backend
export const authenticate = authGuard;