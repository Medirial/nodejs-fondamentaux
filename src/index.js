import { fileURLToPath } from 'node:url';
import path from 'node:path';

// Deux styles d'import cohabitent : entre accolades pour les exports nommes,
// sans accolades pour l'export par defaut. Noter l'extension .js obligatoire en ESM.
import { listerLivres } from './lib/catalogue.js';
import formaterLivre from './lib/format.js';

const NOM_PROJET = 'bibliotheque-api';

console.log(`Projet : ${NOM_PROJET}`);
console.log(`Version de Node : ${process.version}`);
console.log(`Plateforme : ${process.platform}`);

// import.meta.url contient une URL du type file:///C:/... et non un chemin systeme.
// fileURLToPath la traduit, c'est le remplacant officiel de __dirname en ESM.
const cheminFichier = fileURLToPath(import.meta.url);
const dossierSrc = path.dirname(cheminFichier);
console.log(`Dossier src : ${dossierSrc}`);

console.log('\nCatalogue :');
for (const livre of listerLivres()) {
  console.log(formaterLivre(livre));
}
