import express from 'express';
import { getAlerts, createAlert, resolveAlert, clearResolvedAlerts } from '../controllers/alertController.js';

const router = express.Router();

router.get('/', getAlerts);
router.post('/', createAlert);
router.patch('/:id/resolve', resolveAlert);
router.delete('/resolved', clearResolvedAlerts);

export default router;
