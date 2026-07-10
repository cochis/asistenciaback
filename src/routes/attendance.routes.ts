import { Router } from 'express';
import { authenticate } from '../infrastructure/http/middlewares/auth.middleware';
import { authorize } from '../infrastructure/http/middlewares/rbac.middleware';
// 🔄 Importamos los métodos reales y corregidos de tu controlador
import { saveAttendance, getAttendanceByDate } from '../interfaces/controllers/attendance.controller';

const router = Router();

/**
 * 🚀 [POST] /api/v1/attendance
 * Sincroniza y resguarda el pase de lista masivo del grupo.
 * Requiere token válido y el permiso atómico 'attendance:write-all'.
 */
router.post(
  '/', 
  authenticate, 
  authorize(['attendance:write-all']), 
  saveAttendance
);

/**
 * 🔍 [GET] /api/v1/attendance/:groupId/:date
 * Recupera el historial o estado de una lista en un día específico.
 * Requiere token válido y el permiso atómico 'attendance:read-all'.
 */
router.get(
  '/:groupId/:date', 
  authenticate, 
  authorize(['attendance:read-all']), 
  getAttendanceByDate
);

export default router;