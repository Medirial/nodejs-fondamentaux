import express from 'express';
import morgan from 'morgan';

import config from './config/env.js';
import { gestionErreurs, routeInconnue } from './middlewares/erreurs.js';
import { authentifier } from './middlewares/auth.js';
import { journal } from './middlewares/journal.js';
import auteursRouter from './routes/auteurs.routes.js';
import authRouter from './routes/auth.routes.js';
import empruntsRouter from './routes/emprunts.routes.js';
import livresRouter from './routes/livres.routes.js';

const app = express();

// L'ordre de declaration reste l'ordre d'execution : journalisation, puis lecture du corps,
// puis routes, puis erreurs. Deplacer une seule de ces lignes change le comportement.
// Cote format, dev est colore et compact pour le terminal, combined suit la convention
// Apache que savent lire les outils d'analyse de journaux en production.
// En test on coupe morgan : des centaines de lignes de requetes noieraient le rapport de Jest.
// Le middleware journal reste actif, mais LOG_LEVEL=error le rend muet de son cote.
if (config.nodeEnv !== 'test') {
  app.use(morgan(config.nodeEnv === 'development' ? 'dev' : 'combined'));
}
app.use(journal);
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'API Bibliotheque', version: '1.0.0' });
});

// Chaque ressource a son routeur et son prefixe. Ajouter une ressource se resume
// desormais a une ligne ici plus un dossier de fichiers, sans toucher au reste.
app.use('/api/auth', authRouter);
app.use('/api/auteurs', auteursRouter);
app.use('/api/livres', livresRouter);

// authentifier est passe en deuxieme argument de app.use : il s'applique a toutes les routes
// du routeur des emprunts sans exception. Pour les livres et les auteurs on protege au cas
// par cas, puisque la consultation doit rester ouverte a tout le monde.
app.use('/api/emprunts', authentifier, empruntsRouter);

app.use(routeInconnue);
app.use(gestionErreurs);

// Volontairement aucun app.listen ici. Une application qui ne reserve pas de port peut etre
// importee telle quelle par Supertest a l'etape 18, ou montee deux fois dans un meme processus.
export default app;
