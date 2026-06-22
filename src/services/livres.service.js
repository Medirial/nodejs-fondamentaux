import {
  ajouterLivre,
  listerLivres,
  modifierLivre,
  supprimerLivre,
  trouverLivreParId
} from '../lib/catalogue.js';
import { nonTrouve } from '../lib/erreurs.js';

// Seule couche autorisee a parler au catalogue. Le jour ou le tableau en memoire sera
// remplace par un fichier puis par SQLite, c'est le seul fichier metier a rouvrir.
// Le service ne connait ni req ni res : on pourrait l'appeler depuis un script en ligne
// de commande ou un test unitaire sans monter le moindre serveur HTTP.

export function lister({ disponible } = {}) {
  const livres = listerLivres();

  if (disponible === 'true' || disponible === 'false') {
    const attendu = disponible === 'true';
    return livres.filter((livre) => livre.disponible === attendu);
  }

  return livres;
}

// Le 404 est une decision metier ("ce livre n'existe pas"), pas une decision de transport.
// C'est donc ici qu'il est leve, avec le raccourci nonTrouve plutot qu'un HttpError ecrit
// a la main, et le controleur n'a plus aucun if a ecrire.
export function obtenirParId(id) {
  const livre = trouverLivreParId(id);

  if (!livre) {
    throw nonTrouve('Livre introuvable');
  }

  return livre;
}

export function creer(donnees) {
  return ajouterLivre(donnees);
}

export function modifier(id, champs) {
  const livre = modifierLivre(id, champs);

  if (!livre) {
    throw nonTrouve('Livre introuvable');
  }

  return livre;
}

export function supprimer(id) {
  if (!supprimerLivre(id)) {
    throw nonTrouve('Livre introuvable');
  }
}
