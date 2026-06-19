import { createServer } from 'node:http';

import { listerLivres, trouverLivreParId } from './lib/catalogue.js';

const PORT = 3000;

function repondreJson(res, statut, donnees) {
  res.writeHead(statut, { 'Content-Type': 'application/json' });
  // Le module http ne connait que du texte, c'est a nous de serialiser l'objet
  // et d'annoncer le bon Content-Type. Express fera exactement cela pour nous a l'etape suivante.
  res.end(JSON.stringify(donnees));
}

const serveur = createServer((req, res) => {
  // req.url ne contient que le chemin et la query, jamais le domaine.
  // On donne donc une base bidon a new URL, uniquement pour pouvoir utiliser son parseur.
  const url = new URL(req.url, 'http://localhost');
  const chemin = url.pathname;

  if (req.method !== 'GET') {
    repondreJson(res, 405, { erreur: 'Methode non autorisee' });
    return;
  }

  if (chemin === '/') {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('API Bibliotheque');
    return;
  }

  if (chemin === '/api/livres') {
    repondreJson(res, 200, listerLivres());
    return;
  }

  // Un chemin comme /api/livres/2 se decoupe en ['', 'api', 'livres', '2'],
  // d'ou l'index 3 pour recuperer l'identifiant. Ce genre de bricolage manuel
  // est precisement ce que le routeur d'Express va supprimer.
  if (chemin.startsWith('/api/livres/')) {
    const id = Number(chemin.split('/')[3]);
    const livre = trouverLivreParId(id);

    if (livre) {
      repondreJson(res, 200, livre);
    } else {
      repondreJson(res, 404, { erreur: 'Livre introuvable' });
    }
    return;
  }

  repondreJson(res, 404, { erreur: 'Route introuvable' });
});

serveur.listen(PORT, () => {
  console.log(`Serveur a l'ecoute sur http://localhost:${PORT}`);
});
