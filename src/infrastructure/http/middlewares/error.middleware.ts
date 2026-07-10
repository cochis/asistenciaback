import { Request, Response, NextFunction } from 'express';

/**
 * MIDDLEWARE DE GESTIÓN CENTRALIZADA DE ERRORES (ERROR HANDLER)
 * Captura cualquier excepción lanzada con 'next(error)' en los controladores
 * e impide que el servidor de Node se caiga, respondiendo con un JSON estructurado.
 */
export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // Clonamos el error para poder manipular sus propiedades
  let error = { ...err };
  error.message = err.message;

  // Imprimimos el error en la consola de Docker para que puedas debuguear en vivo
  console.error('❌ [Backend Error]:', err);

  // 1. Error de ID inválido en MongoDB (Mongoose CastError)
  if (err.name === 'CastError') {
    const message = `Recurso no encontrado. ID inválido: ${err.value}`;
    res.status(400).json({ success: false, message });
    return;
  }

  // 2. Error de clave duplicada en MongoDB (Error 11000, ej: registrar un correo que ya existe)
  if (err.code === 11000) {
    const fields = Object.keys(err.keyValue).join(', ');
    const message = `Valor duplicado en el campo: [ ${fields} ]. Por favor use otro.`;
    res.status(400).json({ success: false, message });
    return;
  }

  // 3. Errores de validación de Mongoose (ValidationError, ej: faltó un campo obligatorio o falló un enum)
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors)
      .map((val: any) => val.message)
      .join(', ');
    res.status(400).json({ success: false, message: `Error de validación: ${message}` });
    return;
  }

  // 4. Errores de JsonWebToken (Firma corrupta o alterada)
  if (err.name === 'JsonWebTokenError') {
    res.status(401).json({ success: false, message: 'Token de seguridad inválido.' });
    return;
  }

  // 5. Token expirado de JWT
  if (err.name === 'TokenExpiredError') {
    res.status(401).json({ success: false, message: 'Su sesión ha expirado, por favor ingrese de nuevo.' });
    return;
  }

  // =========================================================================
  // RESPUESTA POR DEFECTO (500 Internal Server Error)
  // =========================================================================
  res.status(error.statusCode || 500).json({
    success: false,
    message: error.message || 'Error interno del servidor. Intente más tarde.',
    // Solo enviamos el stack trace en modo desarrollo para no exponer las tripas del servidor en producción
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
};