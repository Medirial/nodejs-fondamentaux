import { livres } from '../src/lib/catalogue.js';
import { cheminProjet, ecrireJson } from '../src/lib/fichiers.js';

// Un script utilitaire vit hors de src/ : il n'est pas charge par l'application,
// on l'appelle a la main avec npm run export:catalogue.
const destination = cheminProjet('data', 'livres.json');

await ecrireJson(destination, livres);

console.log(`${livres.length} livres exportes vers ${destination}`);
