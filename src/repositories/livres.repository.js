import config from '../config/env.js';
import { cheminProjet, ecrireJson, lireJson } from '../lib/fichiers.js';

// Limites assumees de cette implementation, et raisons du passage a SQLite plus loin :
// - chaque appel relit et reecrit le fichier entier, donc le cout grandit avec le nombre de livres ;
// - il n'y a aucun langage de requete, tout filtre se fait a la main en JavaScript ;
// - deux requetes simultanees peuvent lire la meme version et l'une ecrasera l'autre ;
// - aucune relation entre entites, aucune contrainte d'integrite, aucun index.

// DATA_FILE est relatif a la racine du projet, cheminProjet le rend absolu. C'est ce qui
// permettra plus tard de pointer un fichier different pendant les tests sans toucher au code.
const FICHIER = cheminProjet(config.dataFile);

export async function lireTous() {
  return lireJson(FICHIER, []);
}

export async function trouverParId(id) {
  const livres = await lireTous();
  return livres.find((livre) => livre.id === id);
}

export async function inserer(livre) {
  const livres = await lireTous();

  // On repart du maximum present dans le fichier plutot que d'un compteur en memoire :
  // le compteur repartirait de zero au redemarrage et ecraserait des identifiants existants.
  const idMax = livres.reduce((max, courant) => Math.max(max, courant.id), 0);

  const nouveauLivre = {
    id: idMax + 1,
    titre: livre.titre,
    auteur: livre.auteur,
    annee: livre.annee,
    disponible: livre.disponible === undefined ? true : livre.disponible
  };

  livres.push(nouveauLivre);
  await ecrireJson(FICHIER, livres);

  return nouveauLivre;
}

export async function mettreAJour(id, champs) {
  const livres = await lireTous();
  const position = livres.findIndex((livre) => livre.id === id);

  if (position === -1) {
    return undefined;
  }

  // L'id est repose apres l'etalement des champs : meme si le client envoie un id dans
  // son corps de requete, il ne peut pas renumeroter la ressource au passage.
  const livreMisAJour = { ...livres[position], ...champs, id };
  livres[position] = livreMisAJour;

  await ecrireJson(FICHIER, livres);
  return livreMisAJour;
}

export async function supprimer(id) {
  const livres = await lireTous();
  const restants = livres.filter((livre) => livre.id !== id);

  if (restants.length === livres.length) {
    return false;
  }

  await ecrireJson(FICHIER, restants);
  return true;
}
