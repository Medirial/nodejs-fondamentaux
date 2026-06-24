import express from 'express';

import * as auteursController from '../controllers/auteurs.controller.js';
import { asyncHandler } from '../lib/async-handler.js';
import { authentifier } from '../middlewares/auth.js';
import { validerCorps } from '../middlewares/validation.js';
import { creationAuteur } from '../schemas/auteur.schema.js';

const router = express.Router();

// Attention a l'ordre : '/:id/livres' est plus specifique que '/:id' mais les deux motifs
// ne se recouvrent pas, Express compare le nombre de segments. Le risque existerait
// en revanche entre '/:id' et un chemin fixe comme '/recents', a declarer avant.
router.get('/', asyncHandler(auteursController.lister));
router.get('/:id', asyncHandler(auteursController.obtenir));
router.get('/:id/livres', asyncHandler(auteursController.listerLivres));
router.post('/', authentifier, validerCorps(creationAuteur), asyncHandler(auteursController.creer));

export default router;
