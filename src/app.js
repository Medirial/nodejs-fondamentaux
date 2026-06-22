import express from 'express';
import morgan from 'morgan';

import { gestionErreurs, routeInconnue } from './middlewares/erreurs.js';
import { journal } from './middlewares/journal.js';
import livresRouter from './routes/livres.routes.js';

const app = express();

// L'ordre de declaration reste l'ordre d'execution : journalisation, puis lecture du corps,
// puis routes, puis erreurs. Deplacer une seule de ces lignes change le comportement.
app.use(morgan('dev'));
app.use(journal);
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'API Bibliotheque', version: '1.0.0' });
});

app.use('/api/livres', livresRouter);

app.use(routeInconnue);
app.use(gestionErreurs);

// Volontairement aucun app.listen ici. Une application qui ne reserve pas de port peut etre
// importee telle quelle par Supertest a l'etape 18, ou montee deux fois dans un meme processus.
export default app;
