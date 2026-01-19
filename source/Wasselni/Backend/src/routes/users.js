import express from 'express';
import { createUser, searchUsersByName } from '../controllers/user_controller.js';

const router = express.Router();

router.post('/users', createUser);

router.get('/users/search', searchUsersByName);

export default router;
