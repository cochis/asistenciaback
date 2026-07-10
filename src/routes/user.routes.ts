import { Router } from 'express';
import { createUser, getUsers, getUserById, updateUser, deleteUser } from '../controllers/user.controller';
import { authGuard } from '../infrastructure/http/middlewares/auth.middleware';

const router = Router();

/**
 * 🔒 ESCUDO DE SEGURIDAD GLOBAL
 * Protege todos los endpoints de usuarios. Valida el JWT e inyecta
 * automáticamente el 'req.tenantId' de la escuela correspondiente.
 */
router.use(authGuard);

// Endpoints del recurso de usuarios
router.post('/', createUser);      // POST /api/v1/users     -> Registrar profesor/personal
router.get('/', getUsers);         // GET  /api/v1/users     -> Listar personal del plantel
router.get('/:id', getUserById);   // GET  /api/v1/users/:id -> Ver detalle de un usuario
router.put('/:id', updateUser);     // PUT  /api/v1/users/:id -> Editar datos o bloquear (isActive)
router.delete('/:id', deleteUser);  // DELETE /api/v1/users/:id -> Eliminar usuario del plantel

export default router;