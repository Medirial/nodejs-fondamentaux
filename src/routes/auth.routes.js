import express from 'express';

import * as authController from '../controllers/auth.controller.js';
import { asyncHandler } from '../lib/async-handler.js';
import { validerCorps } from '../middlewares/validation.js';
import { inscription } from '../schemas/utilisateur.schema.js';

const router = express.Router();

router.post('/inscription', validerCorps(inscription), asyncHandler(authController.inscription));

export default router;
