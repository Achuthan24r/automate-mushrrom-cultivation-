import express from 'express';
import { getDeviceStatus, connectDevice, disconnectDevice } from '../controllers/deviceController.js';

const router = express.Router();

router.get('/status', getDeviceStatus);
router.post('/connect', connectDevice);
router.post('/disconnect', disconnectDevice);

export default router;
