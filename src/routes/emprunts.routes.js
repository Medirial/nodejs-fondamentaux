import express from 'express';

import * as empruntsController from '../controllers/emprunts.controller.js';
import { asyncHandler } from '../lib/async-handler.js';
import { validerCorps } from '../middlewares/validation.js';
import { creationEmprunt } from '../schemas/emprunt.schema.js';

const router = express.Router();

// Aucune route publique ici, l'authentification est appliquee au montage du routeur
// dans app.js. Un oubli de middleware sur une route particuliere devient impossible.
router.get('/mes', asyncHandler(empruntsController.mesEmprunts));
router.post('/', validerCorps(creationEmprunt), asyncHandler(empruntsController.emprunter));
router.post('/:id/retour', asyncHandler(empruntsController.rendre));

export default router;
