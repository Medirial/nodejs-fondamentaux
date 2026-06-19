import { fileURLToPath } from 'node:url';
import path from 'node:path';

// Deux styles d'import cohabitent : entre accolades pour les exports nommes,
// sans accolades pour l'export par defaut. Noter l'extension .js obligatoire en ESM.
import { listerLivres } from './lib/catalogue.js';
import formaterLivre from './lib/format.js';
import { cheminProjet, lireJson } from './lib/fichiers.js';

const NOM_PROJET = 'bibliotheque-api';

console.log(`Projet : ${NOM_PROJET}`);
console.log(`Version de Node : ${process.version}`);
console.log(`Plateforme : ${process.platform}`);

// import.meta.url contient une URL du type file:///C:/... et non un chemin systeme.
// fileURLToPath la traduit, c'est le remplacant officiel de __dirname en ESM.
const cheminFichier = fileURLToPath(import.meta.url);
const dossierSrc = path.dirname(cheminFichier);
console.log(`Dossier src : ${dossierSrc}`);

console.log('\nCatalogue en memoire :');
for (const livre of listerLivres()) {
  console.log(formaterLivre(livre));
}

// await au premier niveau d'un module ESM est autorise, pas besoin d'envelopper
// tout le fichier dans une fonction async comme on devait le faire en CommonJS.
const livresDuFichier = await lireJson(cheminProjet('data', 'livres.json'));

console.log('\nCatalogue relu depuis data/livres.json :');
if (livresDuFichier.length === 0) {
  console.log("Aucun livre, le fichier n'existe pas encore. Lancer npm run export:catalogue.");
} else {
  console.log(`${livresDuFichier.length} livres relus depuis le fichier.`);
}
