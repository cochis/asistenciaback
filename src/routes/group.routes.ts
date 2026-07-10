 

import { Router } from 'express';
import { 
  createGroup, 
  getGroups, 
  getGroupById, 
  updateGroup, // 🔄 Asegúrate de importar el método que escribimos antes
  deleteGroup 
} from '../controllers/group.controller';

const router = Router();

/**
 * 🔐 RUTAS DEL MÓDULO DE GRUPOS (PROTEGIDAS)
 * Nota: Si el authGuard está mapeado de forma global en tu app.ts, 
 * no es necesario inyectarlo aquí individualmente.
 */

// 🚀 [POST] /api/v1/groups -> Crear grupo
router.post('/', createGroup);

// 🔍 [GET] /api/v1/groups -> Listar grupos del Tenant
router.get('/', getGroups);

// 👁️ [GET] /api/v1/groups/:id -> Ver expediente de un grupo
router.get('/:id', getGroupById);

// =========================================================================
// 🔄 [PUT] /api/v1/groups/:id -> ¡ESTA ES LA LÍNEA QUE FALTABA ACENTUAR!
// =========================================================================
router.put('/:id', updateGroup);

// ❌ [DELETE] /api/v1/groups/:id -> Eliminar grupo
router.delete('/:id', deleteGroup);

export default router;