import { Router } from 'express';
import { getMensajes, postMensaje, patchMensaje, deleteMensaje } from '../controllers/mensaje.controllers.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

router.get('/', getMensajes);
router.post('/', postMensaje);
router.patch('/:id', patchMensaje);
router.put('/:id', patchMensaje);
router.delete('/:id', deleteMensaje);

export default router;
