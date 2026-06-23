import { nonTrouve } from '../lib/erreurs.js';
import * as auteursRepository from '../repositories/auteurs.repository.js';

export async function lister() {
  return auteursRepository.lireTous();
}

export async function obtenirParId(id) {
  const auteur = await auteursRepository.trouverParId(id);

  if (!auteur) {
    throw nonTrouve('Auteur introuvable');
  }

  return auteur;
}

// On appelle obtenirParId avant de lister les livres : sans cela, un auteur inexistant
// renverrait un tableau vide, ce qui ferait croire au client que l'auteur existe sans livre.
export async function listerLivres(id) {
  await obtenirParId(id);
  return auteursRepository.livresDeLAuteur(id);
}

export async function creer(donnees) {
  return auteursRepository.inserer(donnees);
}
