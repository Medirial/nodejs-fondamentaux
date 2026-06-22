import express from 'express';

import * as livresController from '../controllers/livres.controller.js';
import { asyncHandler } from '../lib/async-handler.js';
import { validerCorps } from '../middlewares/validation.js';
import { creationLivre, miseAJourLivre } from '../schemas/livre.schema.js';

const router = express.Router();

// Le routeur se lit maintenant comme une table des matieres de l'API : un chemin, un verbe,
// une fonction. Toute la logique est partie ailleurs, il ne reste ici que des branchements.
router.get('/', asyncHandler(livresController.lister));
router.get('/:id', asyncHandler(livresController.obtenir));

// La validation s'intercale avant le controleur. Si le corps est invalide elle n'appelle
// jamais next() sans erreur, donc le controleur n'est meme pas execute et peut faire
// confiance a req.body. Pas d'asyncHandler ici, ce middleware est synchrone.
router.post('/', validerCorps(creationLivre), asyncHandler(livresController.creer));
router.put('/:id', validerCorps(miseAJourLivre), asyncHandler(livresController.modifier));
router.delete('/:id', asyncHandler(livresController.supprimer));

export default router;
