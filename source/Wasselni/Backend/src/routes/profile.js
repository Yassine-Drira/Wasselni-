import express from 'express';
import { requireAuth } from '../middleware/auth.middleware.js';
import { getMe, updateMe, updatePreferences } from '../controllers/profile_controller.js';

const router = express.Router();

router.use(requireAuth);

router.get('/me', getMe);
router.put('/me', updateMe);
router.put('/preferences', updatePreferences);

export default router;
