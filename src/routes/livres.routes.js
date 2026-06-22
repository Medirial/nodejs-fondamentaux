import express from 'express';

import {
  ajouterLivre,
  listerLivres,
  modifierLivre,
  supprimerLivre,
  trouverLivreParId
} from '../lib/catalogue.js';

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

// 201 Created et non 200 : la reponse annonce qu'une ressource a ete creee, et on renvoie
// la version enregistree par le serveur, avec son id, pas le corps envoye par le client.
router.post('/', (req, res) => {
  const livre = ajouterLivre(req.body);
  res.status(201).json(livre);
});

router.put('/:id', (req, res) => {
  const id = Number(req.params.id);
  const livre = modifierLivre(id, req.body);

  if (!livre) {
    res.status(404).json({ erreur: 'Livre introuvable' });
    return;
  }

  res.json(livre);
});

// 204 No Content veut dire "c'est fait, il n'y a rien a lire". res.end() et pas res.json(),
// car un corps sur un 204 est interdit par la specification HTTP.
router.delete('/:id', (req, res) => {
  const id = Number(req.params.id);

  if (!supprimerLivre(id)) {
    res.status(404).json({ erreur: 'Livre introuvable' });
    return;
  }

  res.status(204).end();
});

export default router;
