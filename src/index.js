import express from 'express';
import morgan from 'morgan';

import { gestionErreurs, routeInconnue } from './middlewares/erreurs.js';
import { journal } from './middlewares/journal.js';
import livresRouter from './routes/livres.routes.js';

const PORT = 3000;

const app = express();

// L'ordre de declaration est l'ordre d'execution : ces deux middlewares sont enregistres
// avant les routes, donc ils voient passer toutes les requetes. Places apres app.use('/api/livres'),
// ils ne journaliseraient plus rien pour les livres. Et un middleware qui oublie next()
// interrompt la chaine : la requete n'atteindrait jamais le routeur.
app.use(morgan('dev'));
app.use(journal);

// Sans ce middleware, req.body vaut undefined : Express ne lit pas le corps de la requete
// tout seul. express.json() ne se declenche que si le Content-Type est application/json.
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'API Bibliotheque', version: '1.0.0' });
});

app.use('/api/livres', livresRouter);

// Ces deux lignes doivent rester les dernieres du fichier. routeInconnue placee avant
// app.use('/api/livres') intercepterait toutes les requetes avant meme le routeur.
app.use(routeInconnue);
app.use(gestionErreurs);

app.listen(PORT, () => {
  console.log(`Serveur a l'ecoute sur http://localhost:${PORT}`);
});
