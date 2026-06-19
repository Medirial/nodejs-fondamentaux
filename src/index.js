import express from 'express';

import { listerLivres, trouverLivreParId } from './lib/catalogue.js';

const PORT = 3000;

const app = express();

// res.json fait a lui seul ce que le module http demandait en trois lignes :
// il serialise, pose le Content-Type application/json et termine la reponse.
app.get('/', (req, res) => {
  res.json({ message: 'API Bibliotheque', version: '1.0.0' });
});

app.get('/api/livres', (req, res) => {
  res.json(listerLivres());
});

// Le motif :id transforme le segment en req.params.id. Attention, les parametres
// d'URL arrivent toujours sous forme de chaine, d'ou le Number explicite.
app.get('/api/livres/:id', (req, res) => {
  const id = Number(req.params.id);
  const livre = trouverLivreParId(id);

  if (!livre) {
    res.status(404).json({ erreur: 'Livre introuvable' });
    return;
  }

  res.json(livre);
});

app.listen(PORT, () => {
  console.log(`Serveur a l'ecoute sur http://localhost:${PORT}`);
});
