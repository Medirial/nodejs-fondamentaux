import express from 'express';

import livresRouter from './routes/livres.routes.js';

const PORT = 3000;

const app = express();

app.get('/', (req, res) => {
  res.json({ message: 'API Bibliotheque', version: '1.0.0' });
});

// Le prefixe est defini une seule fois, ici. Si demain l'API passe en /api/v2/livres,
// il n'y a qu'une ligne a changer et aucun fichier de routes a toucher.
app.use('/api/livres', livresRouter);

app.listen(PORT, () => {
  console.log(`Serveur a l'ecoute sur http://localhost:${PORT}`);
});
