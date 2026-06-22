import { nonTrouve } from '../lib/erreurs.js';
import * as livresRepository from '../repositories/livres.repository.js';

// Le service ne sait plus ou vivent les donnees, il parle a un repository. Toutes ses
// fonctions deviennent async : des qu'une couche basse attend le disque, l'attente remonte
// jusqu'au controleur. C'est ce qu'on appelle la contamination du async, elle est normale.

export async function lister({ disponible } = {}) {
  const livres = await livresRepository.lireTous();

  if (disponible === 'true' || disponible === 'false') {
    const attendu = disponible === 'true';
    return livres.filter((livre) => livre.disponible === attendu);
  }

  return livres;
}

export async function obtenirParId(id) {
  const livre = await livresRepository.trouverParId(id);

  if (!livre) {
    throw nonTrouve('Livre introuvable');
  }

  return livre;
}

export async function creer(donnees) {
  return livresRepository.inserer(donnees);
}

export async function modifier(id, champs) {
  const livre = await livresRepository.mettreAJour(id, champs);

  if (!livre) {
    throw nonTrouve('Livre introuvable');
  }

  return livre;
}

export async function supprimer(id) {
  const supprime = await livresRepository.supprimer(id);

  if (!supprime) {
    throw nonTrouve('Livre introuvable');
  }
}
