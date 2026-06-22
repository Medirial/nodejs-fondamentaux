import express from 'express';

import * as livresController from '../controllers/livres.controller.js';
import { asyncHandler } from '../lib/async-handler.js';

const router = express.Router();

// Le routeur se lit maintenant comme une table des matieres de l'API : un chemin, un verbe,
// une fonction. Toute la logique est partie ailleurs, ce fichier ne changera presque plus.
router.get('/', asyncHandler(livresController.lister));
router.get('/:id', asyncHandler(livresController.obtenir));
router.post('/', asyncHandler(livresController.creer));
router.put('/:id', asyncHandler(livresController.modifier));
router.delete('/:id', asyncHandler(livresController.supprimer));

export default router;
