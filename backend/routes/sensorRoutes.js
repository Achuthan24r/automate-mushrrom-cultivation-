import express from 'express';
import { postSensorData, getLatestSensorData, getSensorHistory } from '../controllers/sensorController.js';

const router = express.Router();

router.post('/', postSensorData);
router.get('/latest', getLatestSensorData);
router.get('/history', getSensorHistory);

export default router;
