import express from 'express';

import * as authController from '../controllers/auth.controller.js';
import { asyncHandler } from '../lib/async-handler.js';
import { validerCorps } from '../middlewares/validation.js';
import { connexion, inscription } from '../schemas/utilisateur.schema.js';

const router = express.Router();

// Seul routeur entierement ouvert, et il ne peut pas en etre autrement : l'inscription est
// justement la route qui cree le compte dont le jeton n'existe pas encore.
router.post('/inscription', validerCorps(inscription), asyncHandler(authController.inscription));

// Meme raison pour la connexion, c'est elle qui delivre le jeton. La placer derriere
// authentifier demanderait de presenter un jeton pour avoir le droit d'en obtenir un.
router.post('/connexion', validerCorps(connexion), asyncHandler(authController.connexion));

export default router;
