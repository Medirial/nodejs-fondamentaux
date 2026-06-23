import { nonTrouve, requeteInvalide } from '../lib/erreurs.js';
import * as auteursRepository from '../repositories/auteurs.repository.js';
import * as livresRepository from '../repositories/livres.repository.js';

// Le filtre disponible ne se fait plus en JavaScript apres coup mais dans le WHERE de la
// requete. Sur trois livres cela ne change rien, sur cent mille c'est la difference entre
// tout charger en memoire et laisser la base faire son travail.
export async function lister({ disponible } = {}) {
  if (disponible === 'true' || disponible === 'false') {
    return livresRepository.lireTous({ disponible: disponible === 'true' });
  }

  return livresRepository.lireTous();
}

export async function obtenirParId(id) {
  const livre = await livresRepository.trouverParId(id);

  if (!livre) {
    throw nonTrouve('Livre introuvable');
  }

  return livre;
}

// La cle etrangere de SQLite refuserait deja l'insertion, mais elle remonterait sous forme
// d'exception technique donc d'une 500. On verifie ici pour repondre une 400 comprehensible :
// le client a envoye une donnee fausse, ce n'est pas une panne du serveur.
async function verifierAuteurExiste(auteurId) {
  const auteur = await auteursRepository.trouverParId(auteurId);

  if (!auteur) {
    throw requeteInvalide(`Aucun auteur avec l'identifiant ${auteurId}`);
  }
}

export async function creer(donnees) {
  await verifierAuteurExiste(donnees.auteur_id);
  return livresRepository.inserer(donnees);
}

export async function modifier(id, champs) {
  if (champs.auteur_id !== undefined) {
    await verifierAuteurExiste(champs.auteur_id);
  }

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
