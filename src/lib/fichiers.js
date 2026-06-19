import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dossierLib = path.dirname(fileURLToPath(import.meta.url));
const racineProjet = path.resolve(dossierLib, '..', '..');

// Construire un chemin depuis la racine du projet et non depuis process.cwd() :
// sinon le meme script donnerait un resultat different selon le dossier ou on le lance.
// Cette fonction reste synchrone, calculer un chemin ne touche pas au disque.
export function cheminProjet(...segments) {
  return path.resolve(racineProjet, ...segments);
}

export async function lireJson(chemin, valeurParDefaut = []) {
  try {
    const contenu = await readFile(chemin, 'utf-8');
    return JSON.parse(contenu);
  } catch (erreur) {
    // ENOENT veut dire "le fichier n'existe pas". Au premier lancement c'est normal,
    // on renvoie donc une valeur de depart. Toute autre erreur doit remonter telle quelle,
    // sinon on masquerait un JSON casse ou un probleme de droits.
    if (erreur.code === 'ENOENT') {
      return valeurParDefaut;
    }
    throw erreur;
  }
}

export async function ecrireJson(chemin, donnees) {
  await mkdir(path.dirname(chemin), { recursive: true });
  // L'indentation a 2 espaces ne sert a rien a la machine, mais le fichier reste lisible
  // et surtout comparable ligne a ligne dans un diff.
  await writeFile(chemin, JSON.stringify(donnees, null, 2), 'utf-8');
}
