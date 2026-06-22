import app from './app.js';

const PORT = 3000;

// Ce fichier est le seul point d'entree qui touche au reseau. C'est aussi le seul endroit
// a adapter le jour ou l'on veut ecouter sur un socket, gerer un arret propre ou du cluster.
app.listen(PORT, () => {
  console.log(`Serveur a l'ecoute sur http://localhost:${PORT}`);
});
