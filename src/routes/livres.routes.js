import express from 'express';

import {
  ajouterLivre,
  listerLivres,
  modifierLivre,
  supprimerLivre,
  trouverLivreParId
} from '../lib/catalogue.js';
import { asyncHandler } from '../lib/async-handler.js';
import { HttpError } from '../lib/erreurs.js';

// Un routeur est une mini application Express que l'on branche ensuite ou l'on veut.
// Les chemins declares ici sont relatifs au point de montage, d'ou le '/' tout court.
const router = express.Router();

// Les handlers sont encore synchrones, mais on les enveloppe des maintenant : a l'etape 12
// ils deviendront async et le filet de securite sera deja en place.
router.get('/', asyncHandler((req, res) => {
  const livres = listerLivres();
  const filtre = req.query.disponible;

  // req.query ne contient que des chaines, jamais de booleens.
  // Comparer a true directement renverrait toujours faux, l'erreur est vite arrivee.
  if (filtre === 'true' || filtre === 'false') {
    const attendu = filtre === 'true';
    res.json(livres.filter((livre) => livre.disponible === attendu));
    return;
  }

  res.json(livres);
}));

// Le throw remplace le res.status(404).json(...) ecrit a la main : la route decrit le probleme,
// c'est le middleware d'erreur qui decide de la forme de la reponse.
router.get('/:id', asyncHandler((req, res) => {
  const id = Number(req.params.id);
  const livre = trouverLivreParId(id);

  if (!livre) {
    throw new HttpError(404, 'Livre introuvable');
  }

  res.json(livre);
}));

router.post('/', asyncHandler((req, res) => {
  const livre = ajouterLivre(req.body);
  res.status(201).json(livre);
}));

router.put('/:id', asyncHandler((req, res) => {
  const id = Number(req.params.id);
  const livre = modifierLivre(id, req.body);

  if (!livre) {
    throw new HttpError(404, 'Livre introuvable');
  }

  res.json(livre);
}));

router.delete('/:id', asyncHandler((req, res) => {
  const id = Number(req.params.id);

  if (!supprimerLivre(id)) {
    throw new HttpError(404, 'Livre introuvable');
  }

  res.status(204).end();
}));

export default router;
