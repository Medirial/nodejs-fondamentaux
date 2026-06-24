import { HttpError, nonTrouve } from '../lib/erreurs.js';
import * as empruntsRepository from '../repositories/emprunts.repository.js';
import * as livresService from './livres.service.js';

export async function emprunter(livreId, utilisateurId) {
  // obtenirParId leve deja une 404 si le livre n'existe pas : on reutilise la regle du
  // service des livres au lieu de la reecrire, et le message reste coherent partout.
  await livresService.obtenirParId(livreId);

  const dejaEmprunte = await empruntsRepository.empruntEnCours(livreId);

  if (dejaEmprunte) {
    throw new HttpError(409, 'Ce livre est deja emprunte');
  }

  return empruntsRepository.creer(livreId, utilisateurId);
}

export async function rendre(empruntId) {
  const emprunt = await empruntsRepository.rendre(empruntId);

  // Emprunt inconnu et emprunt deja rendu donnent la meme reponse. On aurait pu distinguer
  // les deux cas, mais cela revient a confirmer a un inconnu l'existence d'un emprunt.
  if (!emprunt) {
    throw nonTrouve('Emprunt introuvable ou deja rendu');
  }

  return emprunt;
}

export async function listerPourUtilisateur(utilisateurId) {
  return empruntsRepository.lireParUtilisateur(utilisateurId);
}
