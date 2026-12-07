import { Router } from 'express';
import { obtenerConfig, actualizarConfig } from '../controllers/parqueadero.controllers.js';
import { requireAuth, requireRol } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

router.get('/config', obtenerConfig);
router.put('/config', requireRol('administrador', 'supervisor'), actualizarConfig);

export default router;
