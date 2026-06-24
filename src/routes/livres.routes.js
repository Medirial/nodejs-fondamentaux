import express from 'express';

import * as livresController from '../controllers/livres.controller.js';
import { asyncHandler } from '../lib/async-handler.js';
import { authentifier, autoriser } from '../middlewares/auth.js';
import { validerCorps } from '../middlewares/validation.js';
import { creationLivre, miseAJourLivre } from '../schemas/livre.schema.js';

const router = express.Router();

// Le routeur se lit maintenant comme une table des matieres de l'API : un chemin, un verbe,
// une fonction. Toute la logique est partie ailleurs, il ne reste ici que des branchements.
router.get('/', asyncHandler(livresController.lister));
router.get('/:id', asyncHandler(livresController.obtenir));

// Lecture publique, ecriture reservee aux comptes connectes. L'ordre des middlewares compte :
// authentifier d'abord, sinon on validerait le corps d'une requete qu'on va rejeter en 401,
// puis validerCorps, qui n'appelle jamais next() sans erreur si le corps est invalide et
// laisse donc le controleur faire confiance a req.body. Il reste synchrone, pas d'asyncHandler.
// La suppression exige en plus le role admin, cree directement en base pour l'instant.
router.post('/', authentifier, validerCorps(creationLivre), asyncHandler(livresController.creer));
router.put('/:id', authentifier, validerCorps(miseAJourLivre), asyncHandler(livresController.modifier));
router.delete('/:id', authentifier, autoriser('admin'), asyncHandler(livresController.supprimer));

export default router;
