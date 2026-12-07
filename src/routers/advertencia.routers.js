import { Router } from 'express';
import { getAdvertencias, postAdvertencia, deleteAdvertencia } from '../controllers/advertencia.controllers.js';
import { requireAuth, requireRol } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

router.get('/', getAdvertencias);
router.post('/', requireRol('administrador', 'supervisor'), postAdvertencia);
router.delete('/:id', requireRol('administrador', 'supervisor'), deleteAdvertencia);

export default router;
