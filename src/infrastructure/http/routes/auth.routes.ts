import { Router } from 'express';
import { AuthController } from '../../../interfaces/controllers/auth.controller';

const router = Router();

router.post('/login', AuthController.login);
router.post('/refresh', AuthController.refresh);
router.post('/logout', AuthController.logout);

export default router;