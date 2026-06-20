import express from 'express';

import { listerLivres, trouverLivreParId } from '../lib/catalogue.js';

// Un routeur est une mini application Express que l'on branche ensuite ou l'on veut.
// Les chemins declares ici sont relatifs au point de montage, d'ou le '/' tout court.
const router = express.Router();

router.get('/', (req, res) => {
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
});

router.get('/:id', (req, res) => {
  const id = Number(req.params.id);
  const livre = trouverLivreParId(id);

  if (!livre) {
    res.status(404).json({ erreur: 'Livre introuvable' });
    return;
  }

  res.json(livre);
});

export default router;
