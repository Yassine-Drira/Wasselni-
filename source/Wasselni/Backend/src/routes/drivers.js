import express from 'express';
import { createDriver } from '../controllers/driver_controller.js';

const router = express.Router();

// POST /driver → create a driver account
router.post('/driver', createDriver);

export default router;