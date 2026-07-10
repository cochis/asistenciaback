import { Router } from 'express';
import { 
  createGroup, 
  getGroups, 
  getGroupById, 
  updateGroup, 
  deleteGroup 
} from '../controllers/group.controller';

// 🔐 IMPORTACIÓN DE TUS ESCUDOS DE SEGURIDAD (Ajusta la ruta si tus middlewares varían de carpeta)
import { authenticate } from '../infrastructure/http/middlewares/auth.middleware';
import { authorize } from '../infrastructure/http/middlewares/rbac.middleware';

const router = Router();

/**
 * 🔐 RUTAS DEL MÓDULO DE GRUPOS (PROTEGIDAS MULTI-TENANT)
 * Pasamos todas las peticiones por 'authenticate' para validar la sesión activa 
 * e inyectar el req.tenantId de la escuela en el flujo de Mongoose.
 */

// 🚀 [POST] /api/v1/groups -> Crear grupo (Asigna el Tenant automáticamente)
router.post(
  '/', 
  authenticate, 
  authorize(['groups:write-all']), 
  createGroup
);

// 🔍 [GET] /api/v1/groups -> Listar grupos aislados de la escuela activa
router.get(
  '/', 
  authenticate, 
  authorize(['groups:read-all']), 
  getGroups
);

// 👁️ [GET] /api/v1/groups/:id -> Ver expediente y alumnos de un salón
router.get(
  '/:id', 
  authenticate, 
  authorize(['groups:read-all']), 
  getGroupById
);

// 🔄 [PUT] /api/v1/groups/:id -> Actualizar estructura o matrícula del grupo
router.put(
  '/:id', 
  authenticate, 
  authorize(['groups:write-all']), 
  updateGroup
);

// ❌ [DELETE] /api/v1/groups/:id -> Eliminar grupo del cluster
router.delete(
  '/:id', 
  authenticate, 
  authorize(['groups:write-all']), 
  deleteGroup
);

export default router;