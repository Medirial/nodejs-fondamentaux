import bcrypt from 'bcryptjs';

import config from '../config/env.js';
import { HttpError } from '../lib/erreurs.js';
import * as utilisateursRepository from '../repositories/utilisateurs.repository.js';

// Le service ne renvoie jamais l'objet brut sorti de la base : il recompose une vue publique.
// C'est la seule maniere fiable d'etre sur que mot_de_passe_hash ne parte pas dans une reponse
// le jour ou quelqu'un ajoutera un res.json(utilisateur) un peu vite.
function vuePublique(utilisateur) {
  return { id: utilisateur.id, email: utilisateur.email, role: utilisateur.role };
}

export async function inscrire({ email, motDePasse }) {
  const existant = await utilisateursRepository.trouverParEmail(email);

  if (existant) {
    // 409 Conflict et non 400 : la requete est bien formee, c'est l'etat du serveur qui
    // s'y oppose. La nuance compte pour un client qui traite les codes de retour.
    throw new HttpError(409, 'Email deja utilise');
  }

  // bcrypt genere lui-meme un sel aleatoire et le range dans la chaine produite. Deux
  // utilisateurs avec le meme mot de passe auront donc deux hash differents, ce qui rend
  // inutilisables les tables precalculees. Le cout (rounds) est exponentiel : 10 -> 1024 tours.
  const motDePasseHash = await bcrypt.hash(motDePasse, config.bcryptRounds);

  const utilisateur = await utilisateursRepository.creer({ email, motDePasseHash });

  return vuePublique(utilisateur);
}
