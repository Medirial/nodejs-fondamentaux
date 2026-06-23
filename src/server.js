import app from './app.js';
import config from './config/env.js';

// Ce fichier est le seul point d'entree qui touche au reseau. C'est aussi le seul endroit
// a adapter le jour ou l'on veut ecouter sur un socket, gerer un arret propre ou du cluster.
// Le port ne vit plus dans le code : PORT=4000 npm start suffit a changer d'ecoute.
app.listen(config.port, () => {
  console.log(`Serveur a l'ecoute sur http://localhost:${config.port} (${config.nodeEnv})`);
});
