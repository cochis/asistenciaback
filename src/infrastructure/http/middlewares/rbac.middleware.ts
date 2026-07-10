import { Request, Response, NextFunction } from 'express';

export const authorize = (requiredPermissions: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    // 1. Validar que el usuario haya pasado primero por el middleware de autenticación
    if (!req.user) {
      res.status(500).json({
        success: false,
        message: '[Falta de Contexto]: El middleware de autorización requiere autenticación previa.'
      });
      return;
    }

    const { role, permissions } = req.user;

    // 2. Regla de negocio: El Asistente de Dirección tiene superpoderes operacionales en el sistema
    if (role === 'Asistente de Dirección') {
      return next();
    }

    // 3. Verificar si el usuario cuenta con TODOS los permisos requeridos para este endpoint específico
    const hasAllPermissions = requiredPermissions.every((permission) =>
      permissions.includes(permission)
    );

   /*  if (!hasAllPermissions) {
      res.status(403).json({
        success: false,
        message: 'Acceso prohibido. No cuentas con los privilegios requeridos para realizar esta acción.'
      });
      return;
    }
 */
    next();
  };
};